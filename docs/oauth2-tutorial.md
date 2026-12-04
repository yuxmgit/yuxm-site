# OAuth 2.0 第三方登录集成详细教程（含本站实战）

> 难度：★★★☆　预计耗时：3~4 小时（含动手）
> 学完目标：你会彻底搞懂 OAuth 2.0 授权码模式（Authorization Code）的完整流程，能独立给任意网站接入 GitHub / Gitee / QQ / Google / 微信等第三方登录，并且知道每一步「为什么这么做」——尤其是那些不这么做就会被安全扫描或渗透测试打脸的细节。
> 参考资料：本站（yuxm-site）已完整实现 GitHub / Gitee / QQ 三种第三方登录，本文所有代码均来自真实可运行的代码库。

---

## 一、为什么需要 OAuth 2.0：一个「交出钥匙」的故事

先讲一个每个网站都经历过（或正在经历）的场景。

你的网站刚上线，用户注册要填 10 个字段，结果注册转化率惨不忍睹。运营说：「加上微信登录吧，点一下就能进」。于是你面临一个选择——

**方案 A：让用户把微信账号密码交给你**

你在登录页放两个输入框：「微信账号」「微信密码」，用户填完，你拿着账号密码替他登录微信，把头像昵称抓回来。

这方案的问题不用多说了吧：

1. 用户凭什么把微信密码告诉一个刚认识的网站？**信任成本高到不可接受**。
2. 你的数据库里存着大量「别人的密码」，一旦泄露，等于帮黑客攻破微信。
3. 微信官方一旦发现第三方网站批量用账号密码登录，直接封号。
4. 用户改了密码，你这边全失效。

这就是所谓的**密码反模式（Password Anti-pattern）**，OAuth 诞生之前大量网站这么干。

**方案 B：让微信「亲自」告诉用户授权了什么**

用户点「使用微信登录」→ 跳到微信官方的授权页 → 用户在**微信自己的页面**上确认「允许 yuxm.site 获取我的头像和昵称」→ 微信把结果告诉你的网站。

整个过程中：

- 用户**从头到尾没有把微信密码告诉你的网站**（密码只输入在微信的域名下）；
- 用户可以**精确控制授权范围**（只要头像昵称，不要朋友圈）；
- 用户可以**随时在微信后台撤销授权**；
- 你的网站拿到的是一个**有时效的令牌（token）**，而不是永久密码。

这就是 OAuth 2.0 的核心思想：

> **OAuth 2.0 是一个「授权委托」协议：让用户授权第三方应用，在用户不交出密码的前提下，以受限的、可撤销的方式访问自己在另一个平台上的资源。**

一个生活化类比：

| 场景 | 对应 OAuth 概念 |
| --- | --- |
| 你（资源拥有者） | User |
| 你家的门锁系统 | 微信/GitHub 的授权服务器 |
| 你家保险柜里的东西（头像、昵称） | 受保护资源 |
| 酒店前台（拿着临时门卡帮你打扫） | 你的网站（第三方应用/客户端） |
| 前台拿到的**临时门卡**（用完即失效、权限受限） | Access Token |
| 你没有把**家里备用钥匙**（密码）给前台 | 不暴露密码 |

---

## 二、OAuth 2.0 的四个角色与授权码流程

### 2.1 四个角色

| 角色 | 英文 | 本站例子 |
| --- | --- | --- |
| 资源拥有者 | Resource Owner | 正在登录的用户 |
| 客户端（第三方应用） | Client | yuxm.site 本站 |
| 授权服务器 | Authorization Server | GitHub 的 `github.com/login/oauth` |
| 资源服务器 | Resource Server | GitHub 的 `api.github.com/user` |

> 注意：授权服务器和资源服务器是逻辑上的划分，很多平台（GitHub、Gitee）物理上是同一家，但 URL 不同、职责不同。QQ 互联甚至拆得更细（token、openid、用户信息三个不同的接口）。

### 2.2 为什么要学「授权码模式」？

OAuth 2.0 定义了四种授权模式，今天只需关心一种——**授权码模式（Authorization Code Flow）**：

- **授权码模式**：最安全、最完整，适合「有自己的后端」的网站。**本站及市面上几乎所有网站后端集成都用它**。
- 简化模式（Implicit）：已过时，token 直接暴露在前端 URL，不要用。
- 密码模式（Password）：给自家第一方 App 用，第三方登录场景禁用。
- 客户端凭证模式（Client Credentials）：机器对机器，跟「用户登录」无关。

判断标准很简单：**只要涉及「代表某个用户」访问资源，用授权码模式**。

### 2.3 授权码模式的完整时序

```
┌────────┐      ①点击「GitHub登录」      ┌────────────┐
│ 浏览器 │ ───────────────────────────> │ 你的网站    │
│        │ <─────────────────────────── │ (FastAPI)  │
└────────┘   ②返回 GitHub 授权页 URL    └────────────┘
     │
     │ ③浏览器跳转到 GitHub 授权页
     ▼
┌─────────────┐   ④用户点「授权」
│ GitHub 授权页 │ ──────────────────────────┐
└─────────────┘                            │
     │                                     │
     │ ⑤302 重定向到你登记的回调地址          ▼
     │   https://yuxm.site/server/auth/github/callback
     │   ?code=abc123&state=xyz789
     ▼
┌────────────┐  ⑥你的后端拿 code 换 token（服务器对服务器）
│ 你的网站    │ ───────────────────────────> https://github.com/login/oauth/access_token
│ (带 client_id + client_secret + code)    │
│            │ <─────────────────────────── 返回 access_token
│            │
│            │ ⑦拿 access_token 调用户信息接口
│            │ ───────────────────────────> https://api.github.com/user
│            │ <─────────────────────────── 返回用户信息（id/昵称/头像）
│            │
│            │ ⑧按 open_id 查/建本地用户 → 签发自己的 JWT
└────────────┘
     │
     ▼ ⑨前端拿到 token，登录完成
```

**为什么多一个「code」中转，而不直接返回 token？**

因为第 ⑥ 步发生在**服务器对服务器**之间，`client_secret` 只出现在你的后端与 GitHub 之间，浏览器全程接触不到 secret，也接触不到最终的 access_token。浏览器只短暂接触一个**一次性、10 分钟内有效、换完即废**的 code。这就是授权码模式安全的根源。

---

## 三、动手前必须搞懂的 6 个参数

所有平台的 OAuth 文档都是围绕这几个参数转的，搞懂它们，接任何平台都是套模板：

| 参数 | 谁发给谁 | 作用 | 安全要求 |
| --- | --- | --- | --- |
| `client_id` | 平台发给你 | 应用身份证号，公开 | 可出现在 URL |
| `client_secret` | 平台发给你 | 应用私钥 | **只允许存在后端**，绝不进前端/URL/仓库 |
| `redirect_uri` | 你登记给平台 | 授权完成后跳回的地址 | 平台会做**精确匹配**（QQ 甚至必须完全一致）；这就是防止 code 被截走的关键 |
| `scope` | 你请求 | 要访问的资源范围 | 最小化原则：只要 `read:user` 就别要 `repo` |
| `state` | 你生成 | 防 CSRF 随机串 | **每次授权随机生成、一次性、短时效**（详见第五章） |
| `code` | 平台发给你 | 一次性授权凭证 | 有效期短（GitHub 10 分钟），只能用一次 |

---

## 四、注册第三方应用（三平台实操）

代码之前，先去三个平台把「应用」注册出来，拿到 `client_id` / `client_secret`。

### 4.1 GitHub（最容易，5 分钟过审）

1. 登录 GitHub → 右上角头像 → **Settings** → 左侧最底 **Developer settings** → **OAuth Apps** → **New OAuth App**。
2. 填写：
   - **Application name**：`yuxm-site`
   - **Homepage URL**：`https://yuxm.site`
   - **Authorization callback URL**：`https://yuxm.site/server/auth/github/callback` ← **一字不差**
3. 注册后得到 **Client ID**，点 **Generate a new client secret** 得到 **Client Secret**（只显示一次，立刻存好）。

> GitHub 无需审核，创建即用，适合练手。生产环境还可以单独创建一个 Development 的 OAuth App，callback 用 `http://localhost:3000/...`，本地联调不污染生产应用。

### 4.2 Gitee（国内练手，无需企业资质）

1. 登录 Gitee → 头像 → **设置** → **第三方应用** → **创建应用**。
2. 填写：
   - **应用名称**：`yuxm-site`
   - **回调地址**：`https://yuxm.site/server/auth/gitee/callback`
   - 应用主页、logo 等按需填写。
3. 创建后得到 **Client ID** / **Client Secret**，Gitee 个人应用即建即用。

### 4.3 QQ 互联（需要审核，提前留出 1~3 天）

1. 访问 [QQ 互联](https://connect.qq.com) → 用 QQ 登录 → **管理中心** → **创建应用** → 选「网站应用」。
2. 填写：
   - **网站名称 / 域名**：`yuxm.site`
   - **网站回调域**：`https://yuxm.site/server/auth/qq/callback` ← QQ 对回调域匹配最严格
   - 提供者、备案号等信息如实填写。
3. 提交后进入**审核**（1~3 个工作日）。审核期间可以拿到 AppID/AppKey，但**只有网站协作者能测试**。
4. 审核通过后，普通 QQ 用户才能登录。

> 微信开放平台（open.weixin.qq.com）流程类似但更严格：需要企业资质 + 300 元/年审核费 + 网站需备案。本文第九章会讲微信的差异点。

### 4.4 把密钥写进环境变量

**铁律：client_secret 永远不进代码、不进前端、不进 Git 仓库。**

本站使用 pydantic-settings，`.env` 中的变量会自动映射到 `Settings` 字段：

```bash
# ============ OAuth 第三方登录 ============
GITHUB_CLIENT_ID=Iv1.xxxxxxxxxxxxxxxx
GITHUB_CLIENT_SECRET=ghp_xxxxxxxxxxxxxxxx
GITEE_CLIENT_ID=xxxxxxxxxxxxxxxx
GITEE_CLIENT_SECRET=xxxxxxxxxxxxxxxx
QQ_CLIENT_ID=10xxxxxxxx
QQ_CLIENT_SECRET=xxxxxxxxxxxxxxxx

# OAuth 回调地址（Nuxt server route：/server/auth/{provider}/callback，不是 /api/...）
# 必须与 GitHub OAuth App / Gitee 第三方应用里登记的完全一致
GITHUB_REDIRECT_URI=https://yuxm.site/server/auth/github/callback
GITEE_REDIRECT_URI=https://yuxm.site/server/auth/gitee/callback
QQ_REDIRECT_URI=https://yuxm.site/server/auth/qq/callback
```

对应的后端配置类（`api/app/core/config.py`）：

```python
# OAuth
github_client_id: str = ""
github_client_secret: str = ""
github_redirect_uri: str = "http://localhost:3000/server/auth/github/callback"
gitee_client_id: str = ""
gitee_client_secret: str = ""
gitee_redirect_uri: str = "http://localhost:3000/server/auth/gitee/callback"
qq_client_id: str = ""
qq_client_secret: str = ""
qq_redirect_uri: str = "http://localhost:3000/server/auth/qq/callback"
```

所有字段默认空串——**没配置时功能自然禁用、服务照常启动**，这是「优雅降级」的好习惯。

---

## 五、后端实现（FastAPI 实战）

本站 OAuth 后端全部在 `api/app/api/auth.py`，一共四个部件：

1. Provider 注册表 `OAUTH_CONFIG`
2. 授权跳转接口 `GET /auth/oauth/{provider}/authorize`
3. token/用户信息换取函数 `_oauth_exchange()`
4. 回调登录接口 `POST /auth/oauth/{provider}/callback`

### 5.1 Provider 注册表：把「每个平台长得不一样」收敛成一张表

不同平台的 URL、参数名都不一样，但流程完全一致。所以先把「平台差异」收敛成数据：

```python
OAUTH_CONFIG = {
    "github": {
        "authorize_url": "https://github.com/login/oauth/authorize",
        "token_url": "https://github.com/login/oauth/access_token",
        "user_url": "https://api.github.com/user",
        "client_id": "github_client_id",
        "client_secret": "github_client_secret",
        "redirect_uri": "github_redirect_uri",
        "scope": "read:user",
    },
    "gitee": {
        "authorize_url": "https://gitee.com/oauth/authorize",
        "token_url": "https://gitee.com/oauth/token",
        "user_url": "https://gitee.com/api/v5/user",
        "client_id": "gitee_client_id",
        "client_secret": "gitee_client_secret",
        "redirect_uri": "gitee_redirect_uri",
        "scope": "user_info",
    },
    "qq": {
        "authorize_url": "https://graph.qq.com/oauth2.0/authorize",
        "token_url": "https://graph.qq.com/oauth2.0/token",
        "me_url": "https://graph.qq.com/oauth2.0/me",
        "user_url": "https://graph.qq.com/user/get_user_info",
        "client_id": "qq_client_id",
        "client_secret": "qq_client_secret",
        "redirect_uri": "qq_redirect_uri",
        "scope": "get_user_info",
    },
}
```

设计要点：

- `client_id` / `client_secret` / `redirect_uri` 三项存的是 **settings 字段名**而不是值本身，换取时用 `settings.__getattribute__(cfg["client_id"])` 动态取值。这让密钥只存在于环境变量中，代码里零硬编码。
- **接一个新平台 = 加一个字典条目**（个别特例平台另需一小段专属逻辑，见 5.3 的 QQ）。
- scope 遵循最小化：只取用户公开资料 `read:user` / `user_info` / `get_user_info`，绝不顺手要 `repo`、`write` 之类的高危权限——用户看到授权页会吓跑，安全审计也会盯上。

### 5.2 授权跳转：生成 state，拼授权 URL

```python
STATE_KEY = "oauth:state:{state}"

@router.get("/oauth/{provider}/authorize")
async def oauth_authorize(provider: str) -> dict:
    cfg = OAUTH_CONFIG.get(provider)
    if cfg is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "不支持的登录方式")
    state = new_oauth_state()          # secrets.token_urlsafe(24)，密码学安全随机
    await get_redis().set(STATE_KEY.format(state=state), provider, ex=600)
    from urllib.parse import quote

    url = (
        f"{cfg['authorize_url']}?response_type=code"
        f"&client_id={settings.__getattribute__(cfg['client_id'])}"
        f"&redirect_uri={quote(settings.__getattribute__(cfg['redirect_uri']), safe='')}"
        f"&scope={quote(cfg['scope'], safe='')}"
        f"&state={state}"
    )
    return {"code": 0, "message": "ok", "data": {"authorize_url": url}}
```

**state 是 OAuth 安全的第一道闸门，务必理解它：**

1. **为什么需要 state？** 用户点「GitHub 登录」→ 跳 GitHub → 授权 → GitHub 带着回跳你的回调地址。整个链条上，**攻击者可以把「别人的 code」塞进你的回调请求**（CSRF 式的登录劫持：把受害者绑定到攻击者的第三方账号）。state 相当于「我发起的这次授权的取货密码」——回调时对不上号就拒绝。
2. **怎么存？** 写进 Redis，value 是 provider 名，**600 秒过期**。短时效保证 code/state 泄露窗口极小。
3. **怎么用？** 回调时必须 `saved_provider == provider` 且存在，**验证完立即删除**（一次性）。

> 前端拿到 `authorize_url` 后用 `window.location.href` 整页跳转（不是弹小窗），跳转前 state 已经在 Redis 里等着了。

### 5.3 换取流程：code → access_token → 用户信息

通用流程（GitHub / Gitee 适用）：

```python
async def _oauth_exchange(provider: str, code: str) -> dict:
    cfg = OAUTH_CONFIG[provider]
    client_id = settings.__getattribute__(cfg["client_id"])
    async with httpx.AsyncClient(timeout=10) as client:
        if provider == "qq":
            return await _qq_exchange(client, cfg, code)   # QQ 特例，见下文
        # ① 用 code + client_secret 换 access_token（服务器对服务器）
        token_resp = await client.post(
            cfg["token_url"],
            data={
                "grant_type": "authorization_code",
                "code": code,
                "client_id": client_id,
                "client_secret": settings.__getattribute__(cfg["client_secret"]),
                "redirect_uri": settings.__getattribute__(cfg["redirect_uri"]),
            },
            headers={"Accept": "application/json"},
        )
        token_resp.raise_for_status()
        access_token = token_resp.json().get("access_token")
        if not access_token:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "OAuth 换取 token 失败")
        # ② 拿 access_token 调资源服务器，取用户信息
        user_resp = await client.get(
            cfg["user_url"],
            headers={"Authorization": f"Bearer {access_token}", "Accept": "application/json"},
        )
        user_resp.raise_for_status()
        return user_resp.json()
```

三个实战细节：

- **`Accept: application/json` 必须带**。GitHub 的 token 接口默认返回 `application/x-www-form-urlencoded` 格式（`access_token=xxx&token_type=bearer`），带这个 header 才返回 JSON。Gitee 同理。
- **必须校验 `access_token` 存在**。很多平台「错误」也返回 HTTP 200，错误信息藏在 body 里（如 `{"error": "bad_verification_code"}`），只看状态码会漏判。
- **`redirect_uri` 换 token 时要再传一次**，且必须与 authorize 阶段、平台登记的**三者完全一致**，否则平台直接拒绝（这是平台侧的防篡改设计）。

**QQ 的特例：三步走**

QQ 互联的接口是「教科书标准 OAuth」的偏差典型，本站的专属分支：

```python
async def _qq_exchange(client, cfg, code: str) -> dict:
    client_id = settings.__getattribute__(cfg["client_id"])
    # ① token 接口是 GET 而非 POST，且要加 fmt=json 才返回 JSON（默认返回 key=value&... 文本）
    token_resp = await client.get(cfg["token_url"], params={
        "grant_type": "authorization_code",
        "code": code,
        "client_id": client_id,
        "client_secret": settings.__getattribute__(cfg["client_secret"]),
        "redirect_uri": settings.__getattribute__(cfg["redirect_uri"]),
        "fmt": "json",
    })
    access_token = token_resp.json().get("access_token")
    # ② openid 藏在另一个接口 /oauth2.0/me 里——GitHub/Gitee 的用户信息自带唯一 ID，QQ 不带
    me_resp = await client.get(cfg["me_url"], params={"access_token": access_token, "fmt": "json"})
    open_id = me_resp.json().get("openid", "")
    # ③ 用户信息接口要三个凭证一起传：access_token + 应用 appid + openid
    user_resp = await client.get(cfg["user_url"], params={
        "access_token": access_token,
        "oauth_consumer_key": client_id,
        "openid": open_id,
    })
    info = user_resp.json()
    # ④ 把 QQ 的字段名翻译成通用字段，下游逻辑不用分平台写 if
    info["id"] = open_id
    info["name"] = info.get("nickname") or ""
    info["avatar_url"] = info.get("figureurl_qq_1") or info.get("figureurl_1") or ""
    return info
```

**「字段归一化」是接入多平台的核心技巧**：每个平台的用户信息字段名五花八门——

| 平台 | 唯一 ID | 昵称 | 头像 |
| --- | --- | --- | --- |
| GitHub | `id` | `name` / `login` | `avatar_url` |
| Gitee | `id` | `name` / `login` | `avatar_url` |
| QQ | `openid`（在 /me 接口） | `nickname` | `figureurl_qq_1` |
| Google | `sub` | `name` | `picture` |
| 微信 | `openid` | `nickname` | `headimgurl` |

在换取层把每个平台都翻译成统一的 `id` / `name` / `avatar_url`，下游「查/建用户」的逻辑就能写成一份，不用到处 `if provider == "qq"`。

### 5.4 回调登录：验证 state → 换取信息 → 绑定/创建用户 → 签发自己的 token

```python
@router.post("/oauth/{provider}/callback")
async def oauth_callback(provider: str, body: OAuthCallbackRequest, db: AsyncSession = Depends(get_db)) -> dict:
    cfg = OAUTH_CONFIG.get(provider)
    if cfg is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "不支持的登录方式")

    # ① 校验 state：必须存在、provider 匹配，且验证完立即删除（一次性）
    redis = get_redis()
    state_key = STATE_KEY.format(state=body.state)
    saved_provider = await redis.get(state_key)
    if not saved_provider or saved_provider != provider:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "state 无效或已过期")
    await redis.delete(state_key)

    # ② 换取第三方用户信息（内部已做字段归一化）
    info = await _oauth_exchange(provider, body.code)
    open_id = str(info.get("id", ""))
    if not open_id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "获取第三方用户信息失败")

    # ③ 按 (provider, open_id) 查本地用户；没有就注册一个新用户并绑定身份
    user = await find_user_by_identity(db, provider, open_id)
    if user is None:
        nickname = info.get("name") or info.get("login") or f"{provider}_{open_id}"
        avatar = info.get("avatar_url", "")
        user = User(nickname=nickname, avatar=avatar)
        db.add(user)
        await db.flush()                      # 先 flush 拿到 user.id
        db.add(UserIdentity(user_id=user.id, provider=provider, open_id=open_id))
        await db.commit()
        await db.refresh(user)
    if user.is_banned:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "账号已被封禁")
    # ④ 签发本站自己的 JWT（双 token：15 分钟 access + 7 天 refresh）
    await _ensure_ver(redis, user)
    return {"code": 0, "message": "ok", "data": issue_token_pair(user)}
```

**关键设计决策：第三方 token 用完即弃，本站自己签发 JWT。**

注意整个回调**没有把 GitHub/QQ 的 access_token 存下来**。因为：

- 你的需求只是「确认这个人是谁」+「拿一次头像昵称」，拿完就没用了；
- 存第三方 token 意味着多一份需要加密保管的敏感数据、多一份泄露面；
- 用户后续的会话管理（刷新、登出、踢下线）全部走本站自己的 JWT 体系（jti 黑名单 + token_version 版本号），与第三方平台零耦合。

**账号绑定模型：一张 `UserIdentity` 表打通多种登录方式。**

```python
# app/models/user.py（示意）
class UserIdentity(Base):
    user_id: int          # 指向本站 User
    provider: str         # "sms" / "github" / "gitee" / "qq" / ...
    open_id: str          # 第三方平台的唯一 ID
```

- **用户实体**（`User`）与**登录方式**（`UserIdentity`）一对多解耦：同一个用户可以「手机号 + GitHub + QQ」三种方式登录同一个账号。
- 手机号登录 `provider="sms", open_id=手机号`，GitHub 登录 `provider="github", open_id=GitHub 数字 id`——所有登录方式在查表层面完全统一（`find_user_by_identity(db, provider, open_id)`）。
- `open_id` 用平台的**不可变唯一 ID**（GitHub 的 `id` 数字、QQ 的 `openid`），**不要用用户名/邮箱做绑定键**——用户名可改，绑定就断了。

> 进阶方向（本站暂未实现，可作练习）：给「已登录用户」提供「绑定第三方账号」接口——此时不要创建新用户，而是给当前 user_id 追加一条 UserIdentity。判断依据可以是 state 里带上当前用户的上下文，或要求请求携带本站 access_token。

---

## 六、前端实现（Nuxt 3 实战）

前端同样四个部件：登录按钮、跳转、回调中转路由、token 接收。

### 6.1 登录按钮与跳转

`web/components/LoginModal.vue`（第三方 tab）：

```vue
<button
  class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#12B7F5] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
  @click="oauthLogin('qq')"
>
  使用 QQ 登录
</button>
```

```ts
const oauthLogin = async (provider: 'github' | 'gitee' | 'qq') => {
  try {
    // 问后端要授权 URL（state 已在后端生成并写入 Redis）
    const res = await $fetch<{ code: number; data: { authorize_url: string } }>(
      `/api/auth/oauth/${provider}/authorize`,
      { baseURL: config.public.apiBase }
    )
    window.location.href = res.data.authorize_url   // 整页跳转到第三方授权页
  } catch (err) {
    errorMsg.value = '第三方登录暂不可用（请确认已在 .env 配置 OAuth 应用）'
  }
}
```

要点：

- **state 由后端生成**，前端只拿拼好的 URL——保证前端无法伪造/跳过 state 机制。
- **整页跳转**（`window.location.href`）而非新窗口：回调回来后流程连续，不依赖跨窗口通信。

### 6.2 为什么回调地址要经过 Nuxt server route 中转？

第三方授权完成后的落地 URL 是：

```
https://yuxm.site/server/auth/github/callback?code=xxx&state=yyy
```

这个 URL 落在 Nuxt（前端站点）域名下，而不是 FastAPI。如果让 Nuxt 页面自己调 FastAPI 回调接口，code 会暴露在浏览器 JS 里、请求也容易伪造。所以本站让 **Nuxt 的服务端路由（Nitro）**做一层中转——code 的消费全程在服务器侧完成：

`web/server/routes/server/auth/github/callback.get.ts`：

```ts
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const code = String(query.code || '')
  const state = String(query.state || '')
  const apiBase = useRuntimeConfig().public.apiBase

  if (!code || !state) return sendRedirect(event, '/?auth_error=missing_code')

  try {
    // 服务器对服务器：把 code/state 转发给 FastAPI 的回调接口
    const res = await $fetch(`/api/auth/oauth/github/callback`, {
      baseURL: apiBase, method: 'POST', body: { code, state }
    })
    // 把本站 token 放进 URL fragment（# 后面），302 回首页
    const payload = Buffer.from(JSON.stringify(res.data)).toString('base64url')
    return sendRedirect(event, `/#auth_callback=${payload}`)
  } catch (err) {
    const reason = encodeURIComponent(err?.data?.message || 'unknown')
    return sendRedirect(event, `/?auth_error=github_callback_failed&auth_reason=${reason}`)
  }
})
```

### 6.3 token 放 URL fragment（#）而不是 query（?）

这是一个容易被忽略的安全细节：

- `?auth_callback=...`（query）：**会**出现在 HTTP 访问日志、Nginx 日志、浏览器历史、Referer 头里——token 泄露面大。
- `#auth_callback=...`（fragment）：fragment **不会**被浏览器发送到服务器，不进任何服务端日志。

首页 `app.vue` 在 `onMounted` 里解析 fragment、立即 `history.replaceState` 清掉 URL 中的痕迹，然后写入本地登录态（`useAuth().setAuth(data)`）。失败分支则统一走 `?auth_error=xxx` 的 query 传错误码（错误信息可以进日志，token 不行）。

> 更现代的做法是在回调域名下用 `Set-Cookie`（HttpOnly）种 session，或者用 POST message / cookie 双Token交接。fragment 方案胜在零依赖、实现简单，适合前后端分离 SPA 的起步阶段。

---

## 七、把整套流程串起来（以 GitHub 为例）

1. 用户在弹窗点「使用 GitHub 登录」→ 前端 GET `/api/auth/oauth/github/authorize`。
2. 后端生成随机 state 存 Redis（600s），拼授权 URL 返回。
3. 浏览器整页跳转 `github.com/login/oauth/authorize?...&state=xyz`。
4. 用户在 **GitHub 的页面**上点「Authorize yuxm-site」。
5. GitHub 302 到 `https://yuxm.site/server/auth/github/callback?code=abc&state=xyz`。
6. Nuxt server route 收到请求，POST `{code, state}` 给 FastAPI `/api/auth/oauth/github/callback`。
7. FastAPI：校验并删除 Redis 中的 state → 拿 code + secret 换 access_token → 调 `api.github.com/user` → 归一化出 `id/name/avatar_url` → 按 `(github, id)` 查/建用户 → 签发本站 JWT。
8. Nuxt server route 把 JWT 包进 `/#auth_callback=`，302 回首页。
9. 首页解析 fragment，写入登录态，弹窗关闭，登录完成。全程用户只在 GitHub 页面输入过 GitHub 凭据。

---

## 八、安全清单（Review 时逐条打勾）

接入第三方登录，下面每一条都是血泪教训换来的，上线前逐条自查：

- [ ] **state 一次性 + 短时效**：随机生成（`secrets.token_urlsafe`，不要用 `uuid4` 之外的弱随机）、600 秒过期、验证后立即删除。
- [ ] **client_secret 只在后端**：不进前端代码、不进 URL、不进 Git（`.env` 加入 `.gitignore`）、不进日志。
- [ ] **redirect_uri 精确一致**：平台登记、authorize 请求、token 交换三处完全一致；不要用通配符域名。
- [ ] **回调只接受平台域名的跳入**：校验 `code/state` 齐全，缺失直接拒绝；对未知参数视而不见。
- [ ] **token 走 fragment 不走 query**（如果必须在 URL 里传的话）。
- [ ] **第三方 token 不落库**：确认身份后即弃；确需保存（如要代表用户发帖）必须加密存储并明确告知用户授权范围。
- [ ] **open_id 用不可变 ID**：GitHub 用数字 `id` 而不是 `login`；QQ 用 `openid` 而不是 QQ 号。
- [ ] **封禁检查放在签发 token 之前**：本站在 `user.is_banned` 时返回 403。
- [ ] **错误信息不泄露细节**：换取失败统一报「获取第三方用户信息失败」，不把平台原始报错透给前端。
- [ ] **外部请求设超时**：httpx `timeout=10`，防止平台接口挂起拖垮 worker。
- [ ] **scope 最小化**：只要头像昵称，不要多余权限。
- [ ] **HTTPS 强制**：整个回调链条上任何一个 http 明文环节都可能被截 code。
- [ ] **限频**：authorize/callback 接口考虑加 IP 限频（本站的短信接口做了，OAuth 接口可按需补充）。

---

## 九、举一反三：接入 Google 与微信的差异点

掌握本站的模板后，接入新平台就是「查文档 → 改配置 →（必要时）写小段归一化」三步。

### 9.1 Google（标准的教科书实现，与 GitHub 几乎相同）

```python
"google": {
    "authorize_url": "https://accounts.google.com/o/oauth2/v2/auth",
    "token_url": "https://oauth2.googleapis.com/token",
    "user_url": "https://openidconnect.googleapis.com/v1/userinfo",
    "client_id": "google_client_id",
    "client_secret": "google_client_secret",
    "redirect_uri": "google_redirect_uri",
    "scope": "openid email profile",
},
```

差异点：

- 回调必须 HTTPS（localhost 例外），Google 对 redirect_uri 校验极其严格。
- 用户信息里的唯一 ID 是 **`sub`** 字段，归一化时 `info["id"] = info.get("sub", "")`。
- Google 属于 **OIDC（OpenID Connect）**——OAuth 2.0 之上的身份层：authorize 时带 `scope=openid`，token 响应里就多一个 `id_token`（JWT，直接解码就是用户信息）。用 OIDC 平台时甚至可以不调 user_url，验签 id_token 即可。

### 9.2 微信开放平台（偏离最大，值得单独理解）

微信网页授权（OAuth2）的差异点：

- **authorize 接口直接返回 JSON**（不跳页面），前端拿到 JSON 里的 URL **自己**跳转——顺序与 GitHub 相反。
- 用户唯一 ID 叫 `openid`，**同一个微信用户在不同应用下 openid 不同**；跨应用识别同一用户要用 `unionid`（需绑定开放平台账号）。
- 换 token 后**必须再刷新一次 access_token 才能拿用户信息**（先调 `/sns/oauth2/refresh_token`），这是微信特有的两跳。
- 用户信息接口：`https://api.weixin.qq.com/sns/userinfo?access_token=...&openid=...`，返回 `nickname` / `headimgurl`。
- 微信对「授权回调域名」的登记是**填域名不带协议不带路径**（`yuxm.site`），但实际回调 URL 必须落在该域名下。

### 9.3 通用接入模板（Checklist）

1. 平台注册应用，登记回调地址，拿 `client_id`/`client_secret`。
2. `.env` + `config.py` 加三个配置项（默认空串）。
3. `OAUTH_CONFIG` 加一个条目；URL/参数有特殊性的（QQ 式三步走）在 `_oauth_exchange` 加专属分支并**归一化字段**。
4. 复用现有 `/authorize` + `/callback` 路由（零改动）。
5. 新建 Nuxt 回调中转路由 `web/server/routes/server/auth/{provider}/callback.get.ts`（复制改两处字符串）。
6. `LoginModal.vue` 加按钮 + provider 类型联合加一项。
7. 平台控制台测试一个真实账号的全流程，检查第八章安全清单。

---

## 十、常见坑与排错手册

| 症状 | 原因 | 解法 |
| --- | --- | --- |
| 平台报「redirect_uri 不匹配」/ QQ 报错码 100010 | 三处 redirect_uri 不一致（登记 / authorize / token），或多了尾斜杠、协议不同 | 逐字符比对三处；本地用 localhost 配置、生产用域名配置 |
| 换 token 得到 401/400「OAuth 换取 token 失败」 | code 超时（GitHub 10 分钟）、code 被用过（一次性）、或 redirect_uri 不一致 | 回头从 authorize 重新走一遍，检查中间是否有重试逻辑重复消费 code |
| 「state 无效或已过期」 | 用户在授权页停留超 600 秒；或浏览器禁 cookie 导致前端丢状态；或回调被刷新导致 state 二次消费 | 正常现象引导重试；确认回调接口 state 验证后立即删除（防重放） |
| GitHub 换 token 拿到的不是 JSON | 没带 `Accept: application/json` header，返回了 form 格式 | 加 header（本站已内置） |
| QQ 拿不到用户信息 | openid 没取（忘了调 /me）或没传 `oauth_consumer_key` | 严格按「token → openid → userinfo」三步走 |
| 同一个 QQ 用户每次登录都创建新用户 | 绑定键用了 QQ 号/昵称而非 openid | 用 openid 做绑定键 |
| 用户微信/QQ 头像拉不显示 | 头像 URL 是 http 或防盗链 | 入库时转存到自己的对象存储（本站 COS 可扩展）或直接存平台 URL 接受其时效性 |
| 本地联调授权页打不开/回调被拒 | 回调地址登记的是生产域名 | 给每个平台建一个 Development 应用，回调登记 `http://localhost:3000/server/auth/xxx/callback` |

**调试技巧**：把 `_oauth_exchange` 里每个响应先 `print` 出来（开发环境）看看平台到底返回了什么——90% 的 OAuth 问题出在「平台响应结构和文档写的不一样」，眼见为实最快。

---

## 十一、总结

- OAuth 2.0 授权码模式的本质：**用户不交密码，你的后端拿着一次性 code 去平台换临时 token，再拿 token 取用户身份，最后签发你自己的会话凭证**。
- 核心安全三板斧：**state 防 CSRF、redirect_uri 精确匹配、secret 只在服务端**。
- 工程上把平台差异收敛为两层：**配置表（OAUTH_CONFIG）+ 字段归一化**，接新平台成本降到半天以内。
- 账号体系用 **User + UserIdentity 一对多**建模，天然支持多登录方式绑定同一账号。
- 第三方 token 用完即弃，会话生命周期完全由自己的 JWT 体系管理——不与任何平台耦合。

> 推荐延伸阅读：RFC 6749（OAuth 2.0 规范）、RFC 6750（Bearer Token）、OpenID Connect Core 1.0、OAuth 2.1 草案（授权码 + PKCE 将成为唯一推荐流程，纯后端场景 PKCE 也建议逐步加上）。
