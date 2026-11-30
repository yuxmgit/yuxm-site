# Docker 详细使用教程（0 基础版）

> 难度：★☆☆　预计耗时：2~3 小时（含动手）
> 学完目标：你会明白 Docker 到底是什么、为什么人人都用它，能独立完成「装 Docker → 跑容器 → 写 Dockerfile → 打镜像 → 推仓库」的全流程，最后再用 Docker Compose 一键拉起一套完整应用。

---

## 一、Docker 到底是什么：一个集装箱的故事

先讲一个每个程序员都经历过的场景。

小张在自己的 Windows 电脑上开发了一个网站，跑得好好的。他把代码发给同事小王，小王跑不起来——"你这是 Node 16 写的，我装的是 Node 14"。小王装好 Node 16，又报错了——"你本地有个 Redis，我没有"。小王装好 Redis，还是报错——"你代码里写死了数据库地址"。

**代码还是那份代码，环境一变，全崩。**

更惨的是部署上线：开发机是 Windows，服务器是 Linux；开发机装了 20 个软件，服务器一个都没有。运维同学对着报错截图叹气："这东西在我电脑上是能跑的呀"——这句话后来成了程序员界的经典笑话。

### 集装箱救了全世界的航运，Docker 救了全世界的程序员

在 Docker 出现之前，海运有个一模一样的难题：货物五花八门——有的怕潮、有的怕震、有的是活物。装卸工人得针对每种货物用不同方法搬运，效率极低，还经常损坏。

后来有人发明了**集装箱**：不管里面装的是香蕉、电视机还是汽车零件，统统装进一个标准尺寸的铁箱子里。码头吊车只管吊箱子，不关心里面是什么。**"装什么"和"怎么运"彻底解耦了。**

Docker 干的就是这件事：

```
你的应用 + 它需要的所有环境（语言运行时、依赖库、配置）
        ↓
   打包进一个"集装箱" —— 容器（Container）
        ↓
   在任何装了 Docker 的机器上，都能原样跑起来
```

一句话总结：

> **Docker 把你的应用和它的全部生存环境打包成一个标准化"集装箱"，让我电脑上能跑 = 你电脑上能跑 = 服务器上能跑。**

### 三个核心概念，用买房装修来理解

| 概念 | 英文 | 类比 | 说明 |
| --- | --- | --- | --- |
| 镜像 | Image | **装修设计图纸** | 只读的模板，包含运行应用需要的一切。图纸本身不会"动" |
| 容器 | Container | **按图纸装修好的房子** | 镜像运行起来的实例。同一张图纸可以装 100 套房子，同一个镜像可以跑 100 个容器 |
| 仓库 | Registry | **图纸商店** | 存放镜像的地方，最出名的是 Docker Hub |

它们的关系：

```mermaid
flowchart LR
    A["镜像 Image<br/>（图纸）"] -->|docker run| B["容器 Container<br/>（装修好的房子）"]
    C["仓库 Registry<br/>（图纸商店）"] -->|docker pull 下载| A
    B -->|docker build 重新打包| A
```

- 一个镜像可以创建无数个容器，就像一张图纸可以装修无数套房子。
- 容器里做的修改（往房子里搬家具）默认**不会**影响镜像本身。
- 想分享给别人？把镜像推到仓库，对方 `docker pull` 一下就到手。

---

## 二、安装 Docker：给电脑装一个"码头"

### 2.1 Windows / macOS（最简单）

去官网下载 **Docker Desktop**：https://www.docker.com/products/docker-desktop/

安装后启动，任务栏/菜单栏出现一个小鲸鱼图标，就是它在工作。

> **Windows 用户注意**：Docker Desktop 依赖 WSL2。安装程序一般会自动装好；如果报错，用管理员身份打开 PowerShell 执行 `wsl --install`，重启电脑再试。

### 2.2 Linux 服务器（以 Ubuntu 为例）

```bash
# 官方脚本一条命令搞定
curl -fsSL https://get.docker.com | sh

# 把当前用户加入 docker 组，以后不用每次都输 sudo
sudo usermod -aG docker $USER

# 重新登录（或重启终端）让配置生效
```

### 2.3 验证安装：跟 Docker 打个招呼

```bash
docker --version        # 看版本号
docker run hello-world  # 跑官方测试镜像
```

看到一大段 "Hello from Docker!" 就说明你的码头开张了。

如果拉镜像慢到怀疑人生，配置国内镜像加速器（Docker Desktop 在 Settings → Docker Engine 里改，Linux 改 `/etc/docker/daemon.json`）：

```json
{
  "registry-mirrors": [
    "https://docker.m.daocloud.io",
    "https://dockerproxy.com"
  ]
}
```

改完执行 `sudo systemctl restart docker`（Linux）或重启 Docker Desktop。

---

## 三、第一个容器：亲手"装"一套房子

### 3.1 跑一个 Nginx 网页服务器

```bash
docker run -d -p 8080:80 --name my-nginx nginx
```

打开浏览器访问 `http://localhost:8080`，你会看到 Nginx 欢迎页。**你没装 Nginx、没改任何配置，一个网页服务器就这么起来了**——这就是 Docker 的魔力。

拆解这条命令，每个字母都有含义：

| 部分 | 含义 | 记忆口诀 |
| --- | --- | --- |
| `docker run` | 创建并启动一个容器 | "开工装修" |
| `-d` | detached，后台运行，不霸占终端 | "在后台默默干活" |
| `-p 8080:80` | 端口映射：主机 8080 → 容器 80 | "敲门牌 8080，屋里接的是 80" |
| `--name my-nginx` | 给容器起名，方便以后找它 | "门牌上写个名字" |
| `nginx` | 用哪个镜像 | "用哪张图纸" |

> **端口映射是新手最容易懵的点**。容器像一栋独立公寓楼，外面的世界进不来；`-p 8080:80` 相当于在物业（宿主机）开了一个 8080 号传达室，凡是寄到 8080 的快递都转交给楼里的 80 号房间。**冒号左边是主机的门牌，右边是容器里的房间。**

### 3.2 看看现在有什么在跑

```bash
docker ps          # 正在运行的容器
docker ps -a       # 所有容器（包括已停止的）
```

输出大概长这样：

```
CONTAINER ID   IMAGE   COMMAND                  ...   PORTS                  NAMES
a1b2c3d4e5f6   nginx   "/docker-entrypoint.…"   ...   0.0.0.0:8080->80/tcp   my-nginx
```

### 3.3 进到容器里面看看

```bash
docker exec -it my-nginx bash
```

`-it` 表示"让我以交互模式进去操作"。执行后命令提示符变了——你现在在容器内部：

```bash
ls /                  # 看看容器里的文件系统，这是一个精简的 Linux
cat /etc/os-release   # 看看它是什么系统（Nginx 镜像基于 Debian）
exit                  # 逛完退出。注意：退出不会关掉容器
```

### 3.4 关掉、删掉，来去自由

```bash
docker stop my-nginx    # 关灯锁门（容器停止，房子还在）
docker start my-nginx   # 重新开灯
docker rm my-nginx      # 拆掉房子（先 stop 才能 rm，或 rm -f 强拆）
```

容器相比传统部署最大的爽点：**用完即弃，随起随删，绝不留垃圾。**

---

## 四、日常高频命令：Docker 生存必备 12 式

### 4.1 容器相关

| 命令 | 作用 | 生动解释 |
| --- | --- | --- |
| `docker run 镜像名` | 创建并启动容器 | 装一栋新房子 |
| `docker ps` | 查看运行中的容器 | 查哪些房子开着灯 |
| `docker ps -a` | 查看所有容器 | 连黑灯的房子也查 |
| `docker stop 容器` | 停止容器 | 关灯 |
| `docker start 容器` | 启动已有容器 | 重新开灯 |
| `docker restart 容器` | 重启容器 | 关了再开 |
| `docker rm 容器` | 删除容器 | 拆房 |
| `docker logs 容器` | 查看容器日志 | 偷看住户的日记（排错神器） |
| `docker logs -f 容器` | 实时滚动看日志 | tail -f 的容器版 |
| `docker exec -it 容器 bash` | 进入容器内部 | 进屋参观 |
| `docker inspect 容器` | 查看容器全部详细信息 | 查户口 |
| `docker stats` | 实时查看资源占用 | 看每户的水电表 |

### 4.2 镜像相关

| 命令 | 作用 |
| --- | --- |
| `docker pull 镜像名` | 从仓库下载镜像（买图纸） |
| `docker images` | 列出本地所有镜像 |
| `docker rmi 镜像名` | 删除镜像（撕图纸） |
| `docker build -t 名字 .` | 按 Dockerfile 构建镜像（自己画图纸） |
| `docker push 镜像名` | 推镜像到仓库（卖图纸） |
| `docker tag 旧名 新名` | 给镜像打标签/重命名 |

### 4.3 清理命令：给硬盘减负

```bash
docker system df          # 看 Docker 一共占了多少磁盘
docker system prune       # 清理停止的容器、无用网络、悬空镜像
docker system prune -a    # 更狠：连没被使用的镜像也删（慎用）
```

> **新手常见报错**：`port is already allocated`——端口被占了。用 `docker ps` 找到占端口的容器，换个端口（如 `-p 8081:80`）或先停掉它。

---

## 五、数据卷：让数据活过容器的"生死"

### 5.1 一个必须知道的事实

**容器被删除时，它内部的所有数据都会消失。**

```bash
docker run -d --name my-mysql -e MYSQL_ROOT_PASSWORD=123456 mysql
# 往里面写了一堆数据……
docker rm -f my-mysql     # 手滑删了容器
# 数据没了。尸骨无存。
```

容器的设计哲学是"用完就扔"——扔的应该是容器，不该是你的数据。解决办法就是**数据卷（Volume）**：把容器里的目录挂到宿主机磁盘上。相当于**在公寓外面租了个仓库，家具都放仓库里；房子拆了，仓库还在。**

### 5.2 两种挂载方式

```bash
# 方式一：命名卷（Docker 统一管理，推荐存数据库数据）
docker run -d --name my-mysql \
  -e MYSQL_ROOT_PASSWORD=123456 \
  -v mysql-data:/var/lib/mysql \
  mysql

# 方式二：目录挂载（主机目录直接映射进去，推荐存配置文件、网页静态资源）
docker run -d --name my-nginx \
  -p 8080:80 \
  -v I:/work-body-dir/yuxm-site/web/dist:/usr/share/nginx/html \
  nginx
```

两条 `-v` 的格式都是 `左边:右边`：

- 命名卷：`卷名:容器内路径`（卷名不存在时 Docker 自动创建）
- 目录挂载：`主机目录:容器内路径`（注意用绝对路径）

现在就算 `docker rm -f my-mysql`，下次用同一个卷名再起一个 MySQL，数据原封不动。

> **Windows 用户注意**：目录挂载时路径要写完整盘符（如 `I:/xxx` 或 `/i/xxx`），Docker Desktop 会自动处理盘符转换；如果挂载后容器里目录是空的，九成是路径写错了。

---

## 六、Dockerfile：自己画一张图纸

别人的镜像是"毛坯房"，你的应用要住进去总得"装修"——把代码复制进去、装好依赖、写好启动命令。**Dockerfile 就是一份装修施工单**：每行一条指令，Docker 按顺序执行，最后生成你的专属镜像。

### 6.1 一个最小但完整的例子

假设有一个 Node.js 网站项目（比如本仓库的 `yuxm-site/web`），在项目根目录建一个名为 `Dockerfile` 的文件（**没有扩展名，D 开头大写**）：

```dockerfile
# 1. 选一张现成的图纸当地基：官方 Node 18 镜像
FROM node:18-alpine

# 2. 在容器里建一个工作目录，后续操作都在这里进行
WORKDIR /app

# 3. 先复制依赖清单并安装依赖（利用缓存的关键一步）
COPY package.json package-lock.json ./
RUN npm ci

# 4. 再复制全部代码
COPY . .

# 5. 构建
RUN npm run build

# 6. 告诉 Docker：这个容器对外用 3000 端口（声明性质，起提醒作用）
EXPOSE 3000

# 7. 容器启动时执行的命令
CMD ["npm", "start"]
```

然后在同目录下执行：

```bash
docker build -t my-web-app:1.0 .
```

- `-t my-web-app:1.0`：给镜像起名打标签，格式是 `名字:版本`
- 结尾的 `.`：构建上下文是**当前目录**（别漏了这个点，它是新手第二大坑）

构建完 `docker images` 就能看到你的镜像，接着跑起来：

```bash
docker run -d -p 3000:3000 --name my-web my-web-app:1.0
```

### 6.2 每条指令的通俗解释

| 指令 | 白话解释 |
| --- | --- |
| `FROM` | 用谁的图纸当地基（几乎所有 Dockerfile 的第一行） |
| `WORKDIR` | 进屋先走到哪个房间，后续命令都在这里干 |
| `COPY` | 把主机文件搬进容器 |
| `RUN` | 构建镜像时执行的命令（装修期间干活） |
| `EXPOSE` | 声明容器用哪个端口（声明，不是映射） |
| `CMD` | 容器启动时执行的命令（入住后天天干的活） |
| `ENV` | 设置环境变量，如 `ENV NODE_ENV=production` |
| `ENTRYPOINT` | 类似 CMD 但更固定的启动入口，一般用 CMD 就够 |

### 6.3 为什么先 COPY package.json 再 COPY 全部？

这是 Docker 最精髓的技巧——**图层缓存**。

Docker 构建是一层层叠上去的，每一层都会缓存。只要某一层没变，后面没变的层也不用重做。依赖清单（package.json）很少改，源代码天天改。所以：

```
第一次构建：COPY package.json → npm ci（下载依赖，很慢）→ COPY 全部代码
第二次构建（只改了代码）：COPY package.json 没变 → 缓存直接用！
                          → npm ci 不用重跑 → 只有 COPY 代码这一层重新做
```

顺序放反了，改一行代码就要重新下载全部依赖，构建从 10 秒变成 5 分钟。

### 6.4 顺手配一个 .dockerignore

`COPY . .` 会把目录里所有东西都搬进去——包括 node_modules（几百 MB）、日志、临时文件。在项目根目录建一个 `.dockerignore`：

```
node_modules
dist
.git
*.log
.env
```

相当于"搬家清单上的黑名单"，又快又干净。

---

## 七、镜像仓库：把图纸卖给全世界

### 7.1 注册 Docker Hub

去 https://hub.docker.com 注册一个账号（免费）。这就是镜像界的 GitHub。

### 7.2 推送你自己的镜像

镜像要推送到仓库，名字必须符合 `用户名/镜像名:标签` 的格式：

```bash
# 1. 重新打标签（假设用户名是 zhangsan）
docker tag my-web-app:1.0 zhangsan/my-web-app:1.0

# 2. 登录
docker login

# 3. 推送
docker push zhangsan/my-web-app:1.0
```

之后在任何一台机器上，任何人都可以：

```bash
docker run -d -p 3000:3000 zhangsan/my-web-app:1.0
```

本地没有这个镜像？Docker 会自动去仓库下载，然后跑起来。**这就是"一次构建，处处运行"的完整闭环。**

### 7.3 私有仓库怎么办

公司项目不想公开？Docker Hub 支持一个免费私有仓库；也可以用阿里云容器镜像服务（ACR）、腾讯云 TCR 或 GitHub GHCR，用法大同小异——`docker login` 换成对应地址、镜像名前缀换成对应域名即可。

---

## 八、容器网络：让几栋楼之间能互相串门

跑多个容器时它们常要互相访问（网页容器连数据库容器），但**容器之间默认不通过 localhost 互通**——别忘了，每个容器都是一栋独立公寓楼。

正确姿势是创建一个自定义网络，把相关容器都接进去：

```bash
# 1. 建一个网络
docker network create my-net

# 2. 跑数据库，接入网络
docker run -d --name my-db --network my-net -e MYSQL_ROOT_PASSWORD=123456 mysql

# 3. 跑应用，接入同一网络
docker run -d --name my-web --network my-net -p 3000:3000 my-web-app:1.0
```

关键规则：**同一个自定义网络里，容器可以直接用容器名当域名互访。** 应用代码里连数据库直接写：

```
mysql://root:123456@my-db:3306/myapp
```

`my-db` 会被 Docker 自动解析成那台数据库容器的地址。就像同一小区里住户之间串门，报门牌名就行，不用管对方家的 GPS 坐标。

---

## 九、常见翻车现场与急救手册

| 翻车现场 | 报错/现象 | 急救方案 |
| --- | --- | --- |
| 端口被占 | `Bind for 0.0.0.0:8080 failed: port is already allocated` | `docker ps` 找到占用容器；或换端口；Linux 上用 `ss -tlnp \| grep 8080` 找占用进程 |
| 容器秒退 | `docker ps` 里根本看不到它 | `docker ps -a` + `docker logs 容器名` 看它死前说了什么。九成是配置错误（如数据库密码没传） |
| 拉镜像超时 | `timeout` / `TLS handshake timeout` | 配置镜像加速器（见第二章） |
| 容器里看不到挂载的文件 | 目录为空 | 检查 `-v` 的主机路径是否为绝对路径、是否写对 |
| 权限拒绝 | `permission denied` | Linux 上执行 `sudo usermod -aG docker $USER` 后重新登录 |
| 磁盘爆炸 | 服务器磁盘满了 | `docker system prune -a`；顺手清理 `docker volume prune` |
| 改了代码不生效 | 页面还是旧的 | 镜像是"死"的快照！改了代码要重新 `docker build`，再用新镜像重建容器 |

> **最后一行特别重要**：容器是 immutable（不可变）的。想改容器里的代码，正确姿势永远是：改代码 → 重新构建镜像 → 删旧容器 → 用新镜像起新容器。直接 `docker exec` 进去改文件，重启后就没了。

---

## 十、安全与最佳实践清单

1. **用小体积基础镜像**：`node:18-alpine` 比 `node:18` 小一个数量级，下载快、攻击面小。
2. **不要把密码写进 Dockerfile**：用 `-e` 环境变量或 secrets 传入。
3. **镜像打版本标签**：别只用 `latest`，出了问题才知道"上一个版本是多少"有多重要。
4. **一个容器只干一件事**：别把 Web + 数据库塞一个容器里，那是"合租房"，出了事说不清谁的责任。
5. **数据必须挂卷**：数据库容器不挂卷等于裸奔。
6. **日志打向 stdout**：容器日志靠 `docker logs` 看，别往容器内部文件里写。

---

# 附章：Docker Compose 教程——一键拉起整套应用

> 上一章你已经会跑单个容器了。但真实项目从来不止一个容器：网站要连 MySQL、MySQL 旁边要有 Redis、前面还得挡一层 Nginx。难道每次都手敲四五条 `docker run`？**Docker Compose 就是"把整套装修方案写成一张总图纸，一条命令全部盖好"。**

## C1. 为什么需要 Compose

回忆一下手动跑一套「网页 + 数据库 + 缓存」要几步：

```bash
docker network create my-net
docker run -d --name my-db --network my-net -v mysql-data:/var/lib/mysql -e MYSQL_ROOT_PASSWORD=123456 mysql
docker run -d --name my-redis --network my-net redis
docker run -d --name my-web --network my-net -p 3000:3000 my-web-app:1.0
```

四条命令，顺序不能错，参数不能漏，换台服务器还得重敲一遍。更痛的是删除和重建。

**Compose 的工作方式**：把上面这些全部写进一个 `docker-compose.yml` 文件，然后：

```bash
docker compose up -d     # 一条命令，全部启动，网络自动建好
docker compose down      # 一条命令，全部拆掉
```

**一个文件描述整个应用的全貌，一条命令启动，一条命令销毁。** 这就是"基础设施即代码"在个人电脑上的第一次落地。

## C2. 你的第一个 docker-compose.yml

在项目根目录创建 `docker-compose.yml`，把上面的四条命令翻译过去：

```yaml
services:
  web:
    image: my-web-app:1.0        # 用哪个镜像
    ports:
      - "3000:3000"              # 端口映射，等价于 -p
    environment:
      - DATABASE_URL=mysql://root:123456@db:3306/myapp
      - REDIS_URL=redis://cache:6379
    depends_on:                  # 声明启动顺序：先等 db 和 cache 就绪
      - db
      - cache

  db:
    image: mysql:8
    environment:
      - MYSQL_ROOT_PASSWORD=123456
      - MYSQL_DATABASE=myapp
    volumes:
      - mysql-data:/var/lib/mysql   # 数据挂卷，删容器不丢数据
    restart: unless-stopped         # 意外挂掉自动重启（除非你手动停它）

  cache:
    image: redis:7-alpine

# 卷要在顶层单独声明，才归 Compose 统一管理
volumes:
  mysql-data:
```

逐行拆解，你会发现全是老朋友：

| Compose 字段 | 等价的 docker run 参数 | 说明 |
| --- | --- | --- |
| `image:` | 镜像名 | 用现成镜像 |
| `build:` | `docker build` | 也可以现场构建，见下节 |
| `ports:` | `-p` | `"主机端口:容器端口"` |
| `environment:` | `-e` | 环境变量 |
| `volumes:` | `-v` | 挂载卷或目录 |
| `depends_on:` | 无（手动按顺序执行） | 控制启动顺序 |
| `restart:` | `--restart` | 挂了自动拉起 |
| `container_name:` | `--name` | 一般不写，让 Compose 自动命名 |

> **一个巨大的福利**：Compose 会自动创建一个专属网络，把文件里所有服务都接进去，并且**服务名直接当域名用**。看上面 `DATABASE_URL` 里的 `@db:3306`——不用 `docker network create`，不用记 IP，服务名就是域名。上一章手动建网络的活儿，Compose 全包了。

## C3. 让 Compose 现场构建镜像

上面用的是现成镜像。也可以让 Compose 直接读 Dockerfile 构建：

```yaml
services:
  web:
    build: .            # 用当前目录的 Dockerfile 构建
    # build:
    #   context: ./web  # 或者指定子目录
    #   dockerfile: Dockerfile
    ports:
      - "3000:3000"
```

用法上 `image` 和 `build` 二选一，也可以都写（build 构建后打上 image 里的名字，方便推送）。

## C4. Compose 常用命令：六招走天下

```bash
docker compose up -d          # 启动所有服务（-d 后台运行）
docker compose up -d --build  # 启动前先重新构建镜像
docker compose down           # 停止并删除所有容器和网络
docker compose down -v        # 连卷（数据库数据）一起删，慎用！
docker compose ps             # 查看服务状态
docker compose logs -f web    # 只看某个服务的实时日志
docker compose restart web    # 重启某个服务
docker compose stop           # 只停止，不删除
docker compose start          # 重新启动
```

> **注意**：所有命令都要在 `docker-compose.yml` 所在目录执行（或用 `-f` 指定文件路径）。另外老教程里的 `docker-compose`（带横杠）是旧版独立工具，新版 Docker 自带 `docker compose`（不带横杠），两者用法基本一致。

## C5. 实战：用 Compose 一键部署一个完整站点

来做一个看得见的例子——Nginx 托管静态网站 + 一个计数器 API（用 Redis 存访问次数），体会"多服务协作"：

目录结构：

```
my-site/
├── docker-compose.yml
├── nginx/
│   └── nginx.conf
├── api/
│   └── app.py
└── html/
    └── index.html
```

`docker-compose.yml`：

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - ./html:/usr/share/nginx/html:ro
    depends_on:
      - api
    restart: unless-stopped

  api:
    build: ./api
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis-data:/data

volumes:
  redis-data:
```

`nginx/nginx.conf`（把 `/api` 转发给 api 服务——注意服务名直接当域名）：

```nginx
server {
    listen 80;

    location / {
        root /usr/share/nginx/html;
        index index.html;
    }

    location /api/ {
        proxy_pass http://api:5000/;
    }
}
```

`api/app.py`（一个小计数器 API）：

```python
import os
import redis
from flask import Flask, jsonify

app = Flask(__name__)
r = redis.Redis(host=os.environ.get("REDIS_HOST", "redis"))

@app.route("/visits")
def visits():
    count = r.incr("visits")
    return jsonify({"visits": count})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
```

`api/` 里还需要 `requirements.txt` 和一个小 Dockerfile：

```text
flask
redis
```

```dockerfile
FROM python:3.12-alpine
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
```

`html/index.html`：

```html
<!DOCTYPE html>
<html>
<body>
  <h1>你好，Docker Compose！</h1>
  <p>本页已被访问 <span id="n">...</span> 次</p>
  <script>
    fetch("/api/visits").then(r => r.json())
      .then(d => document.getElementById("n").textContent = d.visits);
  </script>
</body>
</html>
```

现在只需要：

```bash
docker compose up -d --build
```

浏览器打开 `http://localhost:8080`——网页能看，每刷新一次，`/api/visits` 经 Nginx 转发给 Python API，API 再找 Redis 累加计数，页面上数字 +1。**三个容器、三个技术栈（Nginx / Python / Redis），你只敲了一条命令。**

验证一下 Compose 都干了什么：

```bash
docker compose ps        # 三个服务都在跑
docker compose logs api  # 看 Python API 的日志
docker network ls        # 能看到 Compose 自动创建的网络（如 my-site_default）
```

收工清理：

```bash
docker compose down      # 容器、网络全拆，redis-data 卷保留
```

## C6. 进阶小贴士

**1. 环境变量别硬编码。** 密码写死在 yml 里不安全，也不方便换环境。同目录放一个 `.env` 文件：

```text
MYSQL_ROOT_PASSWORD=123456
```

yml 里用变量引用：

```yaml
environment:
  - MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
```

Compose 会自动读取 `.env`。

**2. 开发与生产共用一套 yml。** 写一个主文件 `docker-compose.yml`（通用配置），再写一个 `docker-compose.override.yml`（开发时的特殊配置，Compose 会自动叠加）；生产环境用 `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d`。

**3. `depends_on` 只管"启动顺序"，不管"就绪"。** 数据库进程起来了不代表能接受连接，应用最好自带重试逻辑，或用 healthcheck：

```yaml
db:
  image: mysql:8
  healthcheck:
    test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-p123456"]
    interval: 5s
    retries: 10

web:
  depends_on:
    db:
      condition: service_healthy   # 等 db 真正健康了才启动 web
```

**4. 数据库数据要挂卷，代码调试可挂目录。** 开发时把代码目录挂进容器（`- ./:/app`），改代码重启容器就能生效，不用重新 build。

## C7. Compose 常见翻车现场

| 现象 | 原因 | 解决 |
| --- | --- | --- |
| `up` 报 YAML 解析错误 | 缩进错了（YAML 对缩进极其敏感，只能用空格不能用 Tab） | 检查缩进，每级固定 2 空格 |
| web 连不上 db | 连接串里写成了 `localhost:3306` | 同一 Compose 网络里要用**服务名**：`db:3306` |
| 端口冲突 `already allocated` | 主机端口被占 | 换 `ports` 左边的端口 |
| `down` 后数据没了 | 卷没在顶层 `volumes:` 声明，或用了 `down -v` | 顶层声明卷；`down` 别随手加 `-v` |
| 改了代码不生效 | 镜像还是旧的 | `docker compose up -d --build` |
| 服务起不来反复重启 | 看日志 | `docker compose logs 服务名` |

---

## 结语：你已经通关了

回顾一下这段旅程：

1. **概念**：镜像（图纸）→ 容器（房子）→ 仓库（商店）
2. **单容器**：`docker run` 跑 Nginx，懂了端口映射、exec、logs
3. **数据**：卷让数据活过容器的生死
4. **制造**：Dockerfile 是施工单，图层缓存是提速法宝
5. **分发**：build → tag → push → pull，一次构建处处运行
6. **协作**：自定义网络让容器用名字互访
7. **编排**：Compose 一个 yml 描述整套应用，`up -d` 一键拉起

下一步想继续进阶？可以看看：

- `docker compose` 配合 Jenkins/GitHub Actions 实现 CI/CD（本仓库 `cicd-tutorial` 系列就是干这个的）
- 多机编排：Docker Swarm、Kubernetes
- 镜像瘦身：多阶段构建（multi-stage build）

**记住那句行话：把应用装进集装箱，然后去哪儿都不慌。**
