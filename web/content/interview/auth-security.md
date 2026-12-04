---
title: "模块四：鉴权与安全"
description: "Session 与 JWT 之争、双 token 与踢下线、OAuth2 流程、口令存储方案对比、SQL 注入/XSS/CSRF 防御，配 JWT 签发验签与口令哈希在线演示。"
category: interview
series: interview-review
seriesOrder: 4
tags: ["面试", "JWT", "OAuth2", "安全"]
date: 2026-12-03
---

> 复习方式：打开 [在线演示](/interview/auth-security)，签一枚 JWT 改掉 payload 里的 role 再验签，看签名校验如何拦截提权攻击——比背八股记得牢。

## 高频考点地图

| 考点 | 出题频率 | 一句话核心 |
|---|---|---|
| Session vs JWT | ★★★★★ | 无状态扩展 vs 可控可撤销的权衡 |
| JWT 结构与校验 | ★★★★★ | header.payload.signature；签名保证完整性不保密 |
| 双 token + 踢下线 | ★★★★ | 短期 access + 长期 refresh；jti 黑名单可精确踢人 |
| OAuth2 授权码模式 | ★★★★ | 授权码换 token，code 短时效一次性 |
| 口令存储 | ★★★★★ | 慢哈希 + 随机盐；MD5/SHA-1 全部淘汰 |
| 常见攻击防御 | ★★★★★ | 注入用参数化，XSS 转义+ CSP，CSRF 用 SameSite+token |

## 高频题与答题要点

**1. Session 和 JWT 怎么选？**
两边都讲公平：Session 有状态——服务端可随时失效（踢下线天然支持），但分布式需要集中存储（Redis）且有粘滞问题。JWT 无状态——水平扩容无需共享存储，但**签发后无法主动作废**。折中即本站方案：**JWT 双 token（含 jti）+ Redis 黑名单/版本号**——平时验签零存储访问，踢下线时写黑名单精准作废。能讲出「JWT 的不可撤销是选型核心矛盾」就是高分。

**2. 讲讲 JWT 的结构。各部分加密吗？**
`header.payload.signature` 三段 Base64URL，前两段**只是编码、完全明文**（可粘贴到 jwt.io 解开）——所以 JWT 不放敏感数据、靠 HTTPS 保传输。第三段 signature = HMAC(header+payload, 密钥)，**改 payload 任一字节签名即失配**。追问点：HS256（对称，双方共钥）vs RS256（非对称，签发方私钥、校验方公钥，适合多方校验）。

**3. 双 token 机制怎么设计的？为什么两个？**
access token 短时效（15 分钟）泄露损失小、每次请求携带；refresh token 长时效（7~30 天）、仅用于换新 access、单独存储路径（httpOnly cookie）。access 过期静默用 refresh 续期，用户无感。踢下线：refresh 时校验 jti 黑名单/用户 token 版本号，版本号 +1 全端下线，黑名单精确踢单端——**本站两种都实现了**，可现场讲代码。

**4. OAuth2 授权码模式完整流程？为什么需要 code 这一步？**
浏览器 → 授权服务器（带 client_id + redirect_uri + scope + state）→ 用户登录授权 → 带 code 重定向回来 → 后端拿 code + client_secret 换 token。code 存在的意义：**敏感的 client_secret 与 token 交换发生在服务器之间**，前端只接触一次性短时效 code；state 防 CSRF。本站 GitHub/Gitee 登录即手写该流程（`oauth2/handwritten-oauth2-server`）。

**5. 密码怎么存？为什么 MD5 不行？**
MD5/SHA-256 是快哈希，GPU 每秒可算百亿次，撞库成本低；且无盐时相同密码哈希相同，可用彩虹表。正确做法：**慢哈希 + 每用户随机盐**——bcrypt/argon2/scrypt/PBKDF2，参数（轮数）可随硬件升级调高。补充纵深：登录失败限速锁定、异地登录提醒、MFA。本站演示可对比三种方案的真实耗时与破解成本估算。

**6. SQL 注入、XSS、CSRF 的原理与防御各是什么？**
- **SQL 注入**：用户输入拼进 SQL 改变语义 → 防御：**参数化查询**（ORM 全部走绑定参数）、最小权限账号、输入校验辅助；
- **XSS**：脚本注入他人浏览器执行 → 防御：输出转义（框架默认）、httpOnly cookie 防 token 被偷、CSP 限制脚本来源（本站 markdown 渲染用 sanitize-html 白名单）；
- **CSRF**：借用户已登录身份发伪造跨站请求 → 防御：Cookie `SameSite=Lax/Strict`、CSRF token、关键操作二次验证；JWT 放 Authorization 头天然免疫 CSRF 但需防 XSS 偷 token——**能讲清这对攻防交换关系是加分项**。

## 本模块在线演示

- **JWT 实验室**：签发 → 查看 header/payload 明文 → 篡改 role 提权 → 验签拦截，完整攻防闭环。
- **口令哈希对比**：MD5 / SHA-1+盐 / PBKDF2-12万轮的真实耗时与 GPU 破解成本估算。
- 演示接口：`POST /api/interview/auth/jwt/issue`、`POST /api/interview/auth/jwt/verify`、`POST /api/interview/auth/password`。

## 延伸阅读（站内）

- `jwt/redis-blacklist-kick-offline`：本站踢下线的真实实现
- `jwt/sso-summary-interview`、`oauth2/security-attack-defense`：SSO 面试题与安全攻防
