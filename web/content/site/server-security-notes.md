---
title: 服务器安全注意事项：别让你的 .env 把整个站 "送" 了
description: 以 yuxm.site 真实部署为例，讲清 .env 为什么绝不能进 GitHub、密钥如何用环境变量管理、什么时候该上 KMS，并附一套能对照本站配置逐条落实的标准部署流程与安全清单。
category: docker
tags:
  - Docker
  - 安全
  - Jenkins
  - Nginx
  - Linux
date: 2026-12-03
sourceRepo: https://github.com/yuxmgit/yuxm-site
---

> **本站对照**：本文即本站（yuxm.site）真实部署安全的完整记录——腾讯云 CVM + Docker Compose + Jenkins 流水线。文中每个例子都来自本站实际配置：密钥文件 `deploy/.env`（被 `.gitignore` 忽略）、读取逻辑 `api/app/core/config.py`、JWT 签发 `api/app/core/security.py`、流水线 `deploy/jenkins/Jenkinsfile`。你可以拿着服务器上的 `deploy/.env` 对照着读，文中提到的每个文件都在仓库里。

## 一、背景说明：一个 .env 文件，值多少钱？

先说个扎心的事实：**扫全网公开仓库找泄漏密钥的机器人，比你写完代码到 `git push` 的速度快得多。**

GitHub 自己就运营着一套 "secret scanning" 系统，实时扫描所有 push 的内容，匹配到 AWS Key、腾讯云 SecretId 这类已知密钥格式就会告警，甚至自动通知云厂商吊销。这说明什么？"不小心把密钥推上去" 不是偶发事故，而是**每天都在大规模发生的事故**。你可以把公开 Git 仓库想象成一面贴满寻物启事的公告栏，而机器人就是拿着放大镜逐条读的搬运工——你的钥匙串刚挂上去，就被人拍照带走了。

你可能会想："我 push 完马上删掉不就行了？" 晚了。GitHub 上被 fork、clone、爬虫抓走的副本是无法完全收回的，密钥一旦进了公开仓库的历史记录，就默认视为**永久泄漏**。正确姿势是**立刻去云控制台吊销、换一把新的**，而不是删掉文件然后假装无事发生。git 历史里那条 commit 会一直躺在 `git log` 里，哪怕你把文件删了十次，攻击者只要 `git log -p` 就能翻出来——这就是很多人踩过的坑："我明明删了啊"。

那 `.env` 里到底装了什么？翻开本站的 `.env.example` 就知道了，这一小块文件几乎等于站点的"全部身家"：

| 变量 | 泄漏后果 |
|---|---|
| `JWT_SECRET` | 伪造任意用户的登录 token，**直接冒充管理员** |
| `MYSQL_PASSWORD` / `MYSQL_ROOT_PASSWORD` | 拖库、改库、删库 |
| `REDIS_PASSWORD` | 清掉 JWT 黑名单和踢下线版本号，绕过 "踢人" 机制 |
| `SMS_SECRET_ID` / `SMS_SECRET_KEY` | 拿你的腾讯云账号疯狂发短信，**账单爆炸** |
| `COS_SECRET_ID` / `COS_SECRET_KEY` | 读写、删除你存储桶里的所有文件 |
| `GITHUB_CLIENT_SECRET` / `GITEE_CLIENT_SECRET` | 冒用你的 OAuth 应用身份 |
| `RABBITMQ_PASSWORD` / `ROCKETMQ_SECRET_KEY` 等 MQ 凭据 | 伪造/消费邮件，甚至借道打进 VPC |

拿 `JWT_SECRET` 举例，攻击者不需要知道任何人的密码：本站 `/admin` 后台的整个权限体系就架在这把密钥上（`api/app/core/security.py` 用它签发和校验 access/refresh 双 token）。只要拿到它，攻击者就能在本地给自己签一个 `"sub": "1", "type": "access"` 的合法 token——在服务端看来，这跟管理员本人登录没有任何区别。这是"知道一把钥匙 = 拥有整栋楼"的典型。

**一个真实的小坑，顺便说说：** 本站的 `.env.example` 里数据库段落**并没有** `MYSQL_ROOT_PASSWORD` 这一行，但 `deploy/docker-compose.yml` 里 mysql 服务写的是 `MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD:?请在 .env 中设置}`。也就是说，你如果老老实实 `cp .env.example deploy/.env` 就直接启动，Compose 会立刻报错拦住你——这个 `:?` 是 Compose 的"强校验"语法，变量缺失或为空就拒绝起容器。**这其实是一件好事**：它在第一时间逼你补上这行强随机值，而不是让数据库以弱密码甚至空密码悄悄跑起来。所以部署时记得手动加一行：

```bash
MYSQL_ROOT_PASSWORD=<另生成一个强随机值，别和 MYSQL_PASSWORD 相同>
# 顺便：模板里 REDIS_PASSWORD= 是空的，compose 同样会拦，务必填上
```

所以第一条铁律：**`.env` 绝不进 Git，绝不进 GitHub。** 本站的 `.gitignore` 做了三层拦截（`Env & secrets` 段）：

```gitignore
.env
.env.local
.env.*.local

# Deploy secrets (certs / prod env)
deploy/nginx/certs/
deploy/*.env
```

注意后两条——它们把 `deploy/` 下的真实环境文件和 HTTPS 私钥也挡在门外了。仓库里只有一份 `.env.example`，所有敏感值都是占位符（`change-me` 或留空），只保留"有哪些配置项、格式长什么样"的信息。真正的值，只存在于服务器的 `/opt/yuxm-site/deploy/.env` 里。

## 二、具体实例讲解：本站是怎么管密钥的

### 2.1 第一层：环境变量 + `.env` 文件（个人项目够用的起点）

本站后端是 FastAPI，所有敏感配置都通过 `pydantic-settings` 从环境变量读取，代码里一个密钥都不写。`api/app/core/config.py` 开头那行注释就是全站的密钥管理方针：

```python
"""应用配置：全部敏感项来自环境变量 / .env，禁止硬编码。"""
```

实际链路是这样的：

```text
deploy/.env（服务器上的真实密钥，git 忽略）
    │  docker compose 读取：变量插值 + env_file
    ▼
api 容器的环境变量（os.environ）
    │  pydantic-settings 的 Settings 类读取
    ▼
app.core.security / cos_storage / mq.clients 等业务模块
```

也就是说，密钥从磁盘文件到业务代码之间隔了三层，但**没有任何一层把它写死在源码里**。服务器上的操作就是一次复制加一次编辑：

```bash
cd /opt/yuxm-site
cp .env.example deploy/.env
vim deploy/.env
```

必改项（模板里标了 `change-me` 或留空，漏一个都是事故）：

```bash
# JWT 签名密钥：用 python 现生成，不要拍脑袋想一个
python -c "import secrets; print(secrets.token_hex(32))"
# 输出形如 3f9a...（64 个十六进制字符 = 32 字节），填入 JWT_SECRET

JWT_SECRET=<上面生成的强随机值>
MYSQL_PASSWORD=<强随机>
MYSQL_ROOT_PASSWORD=<强随机，且与 MYSQL_PASSWORD 不同>   # 模板里没有，手动加
REDIS_PASSWORD=<强随机>                                  # 模板里是空的，必须填
```

几个容易踩的坑，都是本站文档里反复强调的：

- **不要把本地开发的弱配置直接搬上生产。** 模板里 `ADMIN_INIT_PASSWORD=yuxiangming` 是种子账号的初始密码，上线后必须立刻登录 `/admin` 改掉——它写在仓库里，等于全世界都"知道"这个密码。
- **`APP_ENV=dev` 别带上生产。** 生产要设 `APP_ENV=prod`。`api/app/main.py` 里写着 `docs_url=None if settings.app_env == "prod" else "/api/docs"`（并且 `redoc_url=None` 始终关闭），生产设对了才会自动关掉接口文档页，不给攻击者送地图。
- **文件权限收紧。** `.env` 里有数据库 root 密码，顺手 `chmod 600 deploy/.env`，只让属主可读。这一步很多人会忘，但它成本几乎为零。
- **数据库和 Redis 不暴露公网。** 本站 compose 里 mysql/redis 用的是 `expose:` 而不是 `ports:`，端口只在容器网络内可达；腾讯云安全组也明确不放行 3306/6379。`.env` 里的密码是**第二道锁**，而不是唯一一道锁——纵深防御的意思就是：一道锁失效了，还有下一道。

**真实配置对照表**（把它打印出来对着服务器看，每一步都找得到出处）：

| 你关心的东西 | 本站的真实位置 | 它防的风险 |
|---|---|---|
| 密钥真实值 | `/opt/yuxm-site/deploy/.env`（不在 Git 里） | 密钥进仓库、被全网扫描 |
| 配置项清单（无真实值） | 根目录 `.env.example` | 让部署者知道"要填什么" |
| Git 拦截规则 | `.gitignore` 的 `Env & secrets` 段 | 误提交时兜底 |
| 密钥读取代码 | `api/app/core/config.py` | 杜绝硬编码 |
| JWT 签发/校验 | `api/app/core/security.py` | 防伪造 token（前提是密钥不泄漏） |
| 容器注入方式 | `deploy/docker-compose.yml` 的 `env_file` / `environment` | 密钥不进镜像层 |
| 数据库/Redis 隔离 | compose 的 `expose:` + 安全组 | 端口被公网直连 |
| HTTPS 证书私钥 | `deploy/nginx/certs/`（git 忽略） | 私钥泄漏导致中间人攻击 |

### 2.2 第二层：CI/CD 里的凭据怎么办？

本站用 Jenkins 自动构建部署，流水线（`deploy/jenkins/Jenkinsfile`）会拉取 GitHub 私有仓库、构建镜像、重新部署容器——这一整套也需要凭据（GitHub 私人令牌 PAT）。原则和上面一模一样：

- 拉码凭据存在 **Jenkins 的 Credentials 管理**里（本站配置的 `repo-credentials`，Username + PAT），绝不写进 Jenkinsfile 明文；Jenkins 在构建日志里会自动给这类值打码。
- 更妙的是密钥的流转方式：Jenkins 容器通过 `- /opt/yuxm-site/deploy:/host-deploy` 挂载宿主机部署目录，流水线在"部署"阶段先检查 `/host-deploy/.env` 是否存在，再 `cp` 到工作区的 `deploy/.env` 供 compose 使用。**真实的 `.env` 从头到尾没有进过 Git 工作区，也没进过镜像——它只在宿主机和容器之间流转。** 这就是"密钥跟着运行环境走，而不是跟着代码走"最直观的证据。
- Jenkins 的 8080 端口在腾讯云安全组里**只放行自己的 IP（/32）**，绝不对公网开放。原因很硬核：compose 里 Jenkins 挂了 `/var/run/docker.sock` 且 `user: root`，能直接操作宿主机 Docker——攻下 Jenkins 约等于拿到服务器的 root，这不是危言耸听。

同理，如果你用 GitHub Actions 部署，密钥放 Repository Secrets；本地调试放 `.env.local`（同样进 `.gitignore`）。**共同点只有一个：密钥永远跟着"运行环境"走，而不是跟着"代码"走。**

### 2.3 第三层：KMS / 密钥管理服务（什么时候该上？）

环境变量方案有个软肋：`.env` 归根结底还是一个**明文文件，躺在服务器磁盘上**。服务器一旦被打穿（比如你手滑开了 3306 公网、SSH 密钥泄漏、或者 Jenkins 暴露到公网），攻击者 `cat` 一下就全拿走了。另外三件事它天然管不了：

- **密钥轮换**：改一个 `JWT_SECRET` 要手动登录每台机器改文件、重启服务；
- **分发**：多台服务器时，"把新密码安全地发给每一台"本身就是个难题；
- **审计**：谁在什么时候读了哪个密钥？`.env` 文件不会告诉你。

这时候就该上云厂商的 **KMS（密钥管理服务）** 了。腾讯云叫 KMS，AWS 叫 Secrets Manager / KMS，思路一致：

```text
密钥存在 KMS（加密存储、访问审计、一键轮换）
    │  应用启动时用 CAM / IAM 身份向 KMS 请求密钥
    ▼
解密后的密钥只存在于内存，不落盘
```

**适用场景，对号入座：**

| 场景 | 建议 |
|---|---|
| 个人博客、单机小站（如本站） | `.env` + 服务器加固足够，KMS 属于"杀鸡用牛刀"，但值得了解 |
| 团队项目、多台服务器 | 上 Secrets Manager，解决"密钥怎么安全发给每台机器"的问题 |
| 密钥需要定期轮换、有合规审计要求 | 必上 KMS——自动轮换 + 全量调用审计是 `.env` 做不到的 |
| 容器化集群（K8s 等） | 用 Secret 挂载或外部 Secrets Operator，避免密钥明文进镜像/配置 |

再往上走一步，有两个进阶概念迟早会遇到：

- **最小权限 + 子账号 AK/SK**：本站 SMS、COS、RocketMQ 的凭据如果现在用的是主账号密钥，那风险相当于"为了开一扇门，把整栋楼的万能钥匙交出去"。正确做法是建 CAM 子账号，只授予对应产品的必要权限（比如 COS 只给指定 bucket 的对象读写），每个服务一把独立钥匙。泄漏时也只丢一个角落，不会波及整个云账号。
- **信封加密（Envelope Encryption）**：用一个受 KMS 保护的主密钥（CMK）去加密数据密钥，真正加密数据的是数据密钥，且用后即弃。好处是主密钥从不出 KMS、 Rotation 只换外层，海量数据不用重新加密。这是 KMS 的进阶玩法，等站点体量上来再研究不迟。

一个务实的中间态：**把数据库密码留在 KMS，用 KMS 加密后存进 `.env`，应用启动时调用 KMS 解密**。这样即使 `.env` 泄漏，没有 CAM 凭据也解不开。对本站而言，当前体量下把 CVM 访问权限、安全组和 `chmod 600` 做扎实性价比最高；如果哪天 AK/SK 数量继续增多、或者开始多人协作，那就是往 KMS 演进的信号。

### 2.4 实操命令速查：设 / 取 / 更新

光讲道理没用，直接给命令。以下全部可以在本站服务器（`/opt/yuxm-site`，Ubuntu + Docker Compose）上照抄执行。

#### 怎么“设”：把密钥放进去

**① 生成一个强随机值（设密钥的第一步，永远用工具生成，不要手想）：**

```bash
# 32 字节十六进制随机串（生成 JWT_SECRET 就用它）
python3 -c "import secrets; print(secrets.token_hex(32))"
# 或者用 openssl，效果一样
openssl rand -hex 32
# 生成随机密码（MySQL/Redis 用，含大小写数字符号）
openssl rand -base64 18
```

**② 设进 `.env` 文件（服务器的持久化配置，重启不丢）：**

```bash
cd /opt/yuxm-site
# 手动编辑（最常用，改完顺手 chmod 600）
vim deploy/.env && chmod 600 deploy/.env

# 或者一条命令追加/替换（避免手滑改错别的行）
grep -q '^JWT_SECRET=' deploy/.env \
  && sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$(openssl rand -hex 32)|" deploy/.env \
  || echo "JWT_SECRET=$(openssl rand -hex 32)" >> deploy/.env
```

**③ 设进 shell 会话（只对当前窗口生效，适合临时调试）：**

```bash
export MYSQL_PASSWORD='xxx'    # 当前终端有效，关掉窗口就没了
echo $MYSQL_PASSWORD           # 验证
# 想每次登录自动带上，就写进 ~/.bashrc——但注意：里面别放生产密钥！
```

**④ 设进容器（关键一步：改了 `.env` 必须 recreate 容器才生效）：**

```bash
cd /opt/yuxm-site/deploy
docker compose up -d        # compose 检测到 env 变化会自动重建对应容器
```

#### 怎么“取”：把密钥读出来

```bash
# 取 shell 环境变量
echo "$JWT_SECRET"
printenv MYSQL_PASSWORD

# 取 .env 里的某个值（不打开整个文件）
grep '^JWT_SECRET=' deploy/.env

# 取正在运行的容器里的真实生效值（验证 compose 是否注入成功）
cd /opt/yuxm-site/deploy
docker compose exec api printenv JWT_SECRET
docker compose exec api printenv MYSQL_PASSWORD

# 备份脚本就是这么读密码的（deploy/scripts/backup-mysql.sh 的原理）：
docker compose exec mysql sh -c 'echo $MYSQL_ROOT_PASSWORD'
```

两个安全提醒：

- **别把密钥 echo 到共享终端、日志或 CI 输出里**——取出来是给你人工核对的，不是让你截图发群的；
- `source deploy/.env` 虽然方便，但会把整个文件加载进 shell，更推荐上面 `grep` 精准取单个值。

#### 怎么“更新”：轮换密钥的正确姿势

密钥更新 = 改配置 + 让服务生效 + **通知所有依赖方**。不同密钥的姿势不一样：

```bash
# ① 轮换 JWT_SECRET（影响：全站所有登录态失效，用户需要重新登录——接受后再执行）
cd /opt/yuxm-site
sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$(openssl rand -hex 32)|" deploy/.env
cd deploy && docker compose up -d api

# ② 更新 Redis 密码（先改 Redis 再改 .env，否则 api 连不上）
docker compose exec redis redis-cli -a <旧密码> CONFIG SET requirepass "<新密码>"
# 验证新密码可用后，改 deploy/.env 的 REDIS_PASSWORD，再重建 api
sed -i "s|^REDIS_PASSWORD=.*|REDIS_PASSWORD=<新密码>|" deploy/.env
docker compose up -d api

# ③ 更新 MySQL 业务账号密码（先在数据库侧改，再同步 .env）
docker compose exec mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -e \
  "ALTER USER 'yuxm'@'%' IDENTIFIED BY '<新密码>'; FLUSH PRIVILEGES;"
sed -i "s|^MYSQL_PASSWORD=.*|MYSQL_PASSWORD=<新密码>|" deploy/.env
docker compose up -d api

# ④ 改完必须验证：容器真实生效值 == .env 值，且服务健康
docker compose exec api printenv MYSQL_PASSWORD
curl http://127.0.0.1/api/health
```

**更新时的三条铁律：**

1. **先改“被连接的一方”，再改 `.env`，最后重建容器**——顺序反了服务会断连；
2. **`.env` 属于运行时状态，改完不会进 Git，也永远不要进 Git**（这正是它存在服务器上的意义）；
3. **轮换 `JWT_SECRET` 前，想清楚代价**：本站的 JWT 双 token 全部用这个密钥签名，换了它 = 全站用户被“踢下线”一次。对个人博客是小事，对多用户产品要挑低峰期。

顺带一提：这就是 2.3 里 KMS 的价值所在——密钥多、机器多的时候，轮换靠 `sed` 手撸每一台服务器是不可维护的，KMS 的自动轮换 + API 分发才是正解。本站当前的密钥数量用上面的命令手动管完全够用。

## 三、流程总结：标准部署流程 + 配套安全清单

把上面这些串成一条主线（与 `docs/server-setup.md`、`docs/deployment-overview.md` 一致），每一步都标注"防的是什么"和"在本站对应哪个文件"，方便你边读边对照：

### 标准部署流程

```text
① 服务器初始化
   apt 更新、装 Docker、配镜像加速
   → 防的是：带已知漏洞的系统裸奔
   → 对照：docs/server-setup.md §1

② SSH 加固（最优先）
   密钥登录验证通过后：禁密码登录、禁 root 直登（可改端口 2222）
   → 防的是：全网爆破机器人猜密码
   → 对照：docs/server-setup.md §2

③ 双层防火墙
   腾讯云安全组 + ufw 只放行 22/2222、80/443、8080(仅自己 IP/32)
   → 防的是：3306/6379/8000/3000 这些"后门端口"被公网直连
   → 对照：docs/server-setup.md §3

④ fail2ban
   10 分钟内错 5 次密码就封 1 小时
   → 防的是：残余的慢速爆破
   → 对照：docs/server-setup.md §4

⑤ 拉代码、配密钥
   git clone → cp .env.example deploy/.env → 填强随机值
   → 手动补 MYSQL_ROOT_PASSWORD、填 REDIS_PASSWORD → chmod 600
   → 防的是：弱密钥/默认密钥/密钥进 Git
   → 对照：.env.example / deploy/docker-compose.yml

⑥ docker compose up -d 拉起全栈
   mysql/redis 健康检查通过 → api → web → nginx
   → 防的是：服务"半死不活"地上线（depends_on + healthcheck）
   → 对照：deploy/docker-compose.yml

⑦ 种子数据 + 改默认密码
   docker compose exec api python -m app.seed 后立即登录 /admin
   改掉 yuxiangming/yuxiangming
   → 防的是：全世界都知道的初始密码

⑧ HTTPS 上线
   腾讯云免费 DV 证书 → 443 段启用 → http 强制 301 到 https
   → 防的是：登录凭证、JWT 在公网明文传输
   → 对照：deploy/nginx/nginx.conf / deploy/nginx/certs/（git 忽略）

⑨ Jenkins CI/CD（可选）
   git push → 自动构建 → 从 /host-deploy/.env 取密钥 → 部署
   → 健康检查 → 记录回滚点（BUILD_NUMBER 版本化镜像）
   → 防的是：手动部署手抖、密钥进代码仓库、上线失败无法快速回退
   → 对照：deploy/jenkins/Jenkinsfile / deploy/scripts/rollback.sh

⑩ 备份
   backup-mysql.sh + cron 30 3 * * *
   → 防的是：被删库/被勒索后连"从头再来"的机会都没有
   → 对照：deploy/scripts/backup-mysql.sh
```

### 对照自查清单（上线前逐条打勾）

- [ ] `.env` 中没有残留任何 `change-me`，`JWT_SECRET` 为 ≥32 字节强随机值
- [ ] 模板里缺失的 `MYSQL_ROOT_PASSWORD` 已手动补上，空的 `REDIS_PASSWORD` 已填
- [ ] `.gitignore` 已忽略 `.env` 与 `deploy/*.env`，`git log` 历史里从未出现真实密钥
- [ ] `deploy/.env` 权限为 600，数据库 root/普通用户/Redis 密码彼此不同
- [ ] `APP_ENV=prod`，`/api/docs` 在生产不可访问
- [ ] 管理员默认密码（yuxiangming）已修改
- [ ] SSH 已禁密码登录，fail2ban 运行中
- [ ] 安全组未放行 3306/6379/8000/3000；8080 仅限自己 IP（/32）
- [ ] Jenkins 凭据存在 Credentials 管理，Jenkinsfile 中无明文密钥
- [ ] HTTPS 生效，http 自动跳转 https；证书私钥在 git 忽略目录内
- [ ] 备份 cron 运行中，且**实际演练过一次恢复**（不是"配了就算"）
- [ ] 已验证一次回滚：`rollback.sh status` → 回滚 → 服务恢复
- [ ] （体量增长后）评估用 CAM 子账号最小权限替代主账号 AK/SK，并引入 KMS

### 一句话收尾

安全不是某个"开关"，而是把上面这些普通的小事做齐：**密钥只出现在该出现的地方，端口只开给该开的人，默认值全部换掉，出事时有备份能回滚。** 本站每一项都能在 `deploy/` 目录、`docs/` 文档和 `api/app/core/` 源码里找到对应实现——文章、代码、配置互相印证，这正是这个站点最有意思的地方。
