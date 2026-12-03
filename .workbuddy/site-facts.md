# yuxm.site 本站真实配置事实清单（2026-12-03 核实）

> 这是给文章优化用的内部事实依据。所有"本站对照"说明必须严格基于本清单，不得编造本站不存在的实现。

## 一、站点概况

- 域名 `yuxm.site`，个人技术博客 + 教程站，源码 `https://github.com/yuxmgit/yuxm-site`
- 部署：腾讯云 CVM 单机（2C4G，Ubuntu），Docker Compose 编排
- 技术栈：前端 Nuxt3 + @nuxt/content v3（文章即 `web/content/**/*.md`）；后端 FastAPI；MySQL 8 + Redis 7；Nginx 入口；Jenkins CI/CD
- 文章分类目录：`web/content/` 下有 docker / git / jenkins / jwt / mq / mysql / oauth2 / python-frameworks / redis-cluster / site

## 二、目录/项目映射（教程 → 本站，最重要）

- 独立教学项目 `fullstack-cluster-tutorial`、`sso-oauth-tutorial` 是**别的仓库**，本站并不包含它们的 demo 代码。
- 教程文章里的 `backend/` 目录 → 本站对应 `api/`；教程里的 `frontend/` → 本站对应 `web/`。
- 本站点的文章存放于 `web/content/<分类>/*.md`，frontmatter schema 见 `web/content.config.ts`（title / description / category / series / seriesOrder / tags / date / sourceRepo / demoLink）。

## 三、已核实的真实实现位置

| 技术点 | 本站真实文件 / 配置 | 关键事实 |
|---|---|---|
| 应用配置（环境变量） | `api/app/core/config.py` | pydantic-settings `Settings`，注释"全部敏感项来自环境变量/.env，禁止硬编码"；`settings.app_env` 默认 dev |
| JWT 签发/校验 | `api/app/core/security.py` | HS256，双 token（access 15min / refresh 7day），payload 含 `sub`/`jti`/`ver`/`type`；bcrypt 密码哈希；`new_oauth_state()` 用 `secrets.token_urlsafe(24)` |
| JWT 吊销/踢下线 | Redis `auth:bl:{jti}` 黑名单 + `auth:ver:{user_id}` 版本号；登出写黑名单（TTL=剩余有效期），踢下线 INCR 版本号 | 代码在 `api/app/core/security.py` 的 `VER_KEY`/`BL_KEY`/`blacklist_ttl` |
| 应用入口 | `api/app/main.py` | `docs_url=None if app_env=="prod" else "/api/docs"`，`redoc_url=None`；`openapi_url="/api/openapi.json"`；启动时预热 Redis ping；dev 自动 create_all，prod 走 alembic |
| 登录/OAuth 路由 | `api/app/api/auth.py` | 短信验证码登录；`app_env != "dev"` 时启用某项校验；state 防 CSRF |
| 管理端 | `web/pages/admin/`（如 articles.vue、posts-edit.vue） | Nuxt 后台管理文章 |
| 生产编排 | `deploy/docker-compose.yml` | 6 服务：nginx / web / api / mysql / redis / jenkins；mysql、redis 用 `expose:` 不映射宿主端口；healthcheck + depends_on 保证启动顺序；版本化镜像 `yuxm-web:<BUILD_NUMBER>` + `:latest` |
| 演示编排 | `deploy/docker-compose.demo.yml` | Redis Cluster 3主3从（7001-7006）+ MySQL 主从（3307/3308），用 profiles 分组，与生产隔离 |
| Nginx | `deploy/nginx/nginx.conf`、`proxy_common.conf` | 80/443、HTTPS、gzip、限流、反代 /api 到 api、/ 到 web |
| HTTPS 证书 | `deploy/nginx/certs/`（git 忽略） | 腾讯云免费 DV 证书，http 301→https |
| CI/CD | `deploy/jenkins/Jenkinsfile` | 6 阶段：检出代码 → 后端 compileall 语法检查 → 构建双标签镜像 → 部署（从 `/host-deploy/.env` 复制 .env，`docker compose up -d --no-build web api`）→ 健康检查（docker exec nginx 内 wget）→ 记录回滚点；`disableConcurrentBuilds` |
| Jenkins 凭据 | Jenkins Credentials 里的 `repo-credentials`（GitHub 用户名 + PAT） | 挂载 `/var/run/docker.sock`（DooD）、`/opt/yuxm-site/deploy:/host-deploy`；8080 安全组仅放行自己 IP |
| 回滚 | `deploy/scripts/rollback.sh` | 读 `.deployed_build`/`.rollback_build`，重新打 latest 标签 |
| 备份 | `deploy/scripts/backup-mysql.sh` | cron `30 3 * * *` |
| 环境变量模板 | 根目录 `.env.example` | 占位符 `change-me`；**注意：模板里没有 `MYSQL_ROOT_PASSWORD` 行，`REDIS_PASSWORD` 为空，compose 用 `${VAR:?}` 强校验要求手动补** |
| 真实密钥文件 | 服务器 `/opt/yuxm-site/deploy/.env`（git 忽略） | `chmod 600`；含 JWT_SECRET、数据库/Redis 密码、SMS/COS/OAuth/MQ 凭据 |
| .gitignore | 根目录 `.gitignore` | 忽略 `.env` / `.env.local` / `.env.*.local` / `deploy/*.env` / `deploy/nginx/certs/` |
| 种子管理员 | `ADMIN_INIT_USERNAME=ADMIN_INIT_PASSWORD=yuxiangming` | 上线后必须改密 |
| 第三方登录 | GitHub / Gitee OAuth | 回调 `https://yuxm.site/server/auth/{provider}/callback`；凭据在 .env |
| 短信登录 | 腾讯云 SMS | 验证码存 Redis，IP + 手机号限频 |
| 对象存储 | 腾讯云 COS | 私有读写，`uploads/` 前缀，SecretId/Key 在 .env；未配置回退本地磁盘 |
| 消息队列演示 | 三款腾讯云 MQ（TDMQ RabbitMQ Serverless / CKafka / TDMQ RocketMQ 5.x） | `MQ_MODE=auto`，有配置试云端失败降级内存模拟；演示表 `mq_demo_events`；代码在 `api/app/` 的 mq 相关模块 |

## 四、本站"用了/没用"的技术判定（写对照说明时的依据）

- **本站确实在用**：JWT（jti 黑名单+版本号踢下线，非 session）、OAuth2 第三方登录（GitHub/Gitee，**不是手写授权服务器**）、短信验证码、Redis 限频/验证码缓存、COS 对象存储、Docker Compose、Jenkins 流水线、Nginx 反代+HTTPS、MySQL 单节点（生产）、Redis 单节点（生产）、MySQL 主从与 Redis Cluster（**仅演示线**）、三款云 MQ 演示。
- **本站没有/不同实现**：
  - 本站**不用 Session**，用 JWT 双 token + Redis 黑名单（所以 session 类文章要说明本站选型及理由）。
  - 本站**不手写 OAuth2 授权服务器**，是 GitHub/Gitee OAuth 客户端（所以手写 OAuth server / CAS / SAML 文章要说明本站是客户端视角）。
  - 本站生产是**单机单节点**，不跑 K8s、不做水平扩容；集群只在演示编排。
  - 本站**没有**多主多从复制的生产实践、没有服务网格、没有 Prometheus/Grafana 完整可观测栈（Jenkins 有构建记录与回滚点）。
  - 本站前端是 Nuxt3，不是 Vue CLI / Vite 纯 SPA（涉及前端构建的文章要注明）。

## 五、写"本站对照"段落的规范

1. 位置：frontmatter 之后、正文第一段之前，用引用块 `> **本站对照**：……`。
2. 内容：2-5 句话，说清"本文讲的 X，在本站对应的是 `真实文件/配置`；本站的做法是 Y（与教程的差异）"。
3. 引用文件路径用反引号，必须是上表中真实存在的路径；不确定的不要写。
4. 外部教程类文章：明确告诉读者"本文 demo 属于独立教学项目，本站并未复刻"，再指出本站的对应实现或选型差异，保留教程独立性。
5. 不改动正文其它内容，不改动 frontmatter 除 description 外的字段。
