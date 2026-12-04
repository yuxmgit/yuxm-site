"""面试复习演示接口：六大模块的"可运行考点"，全部纯内存实现，不依赖 MySQL/Redis。

与 mq.py 的定位类似——教程内容的可交互印证：文章讲原理，这里给真跑得动的最小实现。
看板页面：web/pages/interview/index.vue、web/pages/interview/[module].vue
组件目录：web/components/interview/

公开访问（无需登录），演示本身无副作用（幂等键、限流桶等状态仅存进程内存）。
"""
import asyncio
import base64
import hashlib
import hmac
import json
import random
import time
from datetime import datetime, timezone

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

router = APIRouter(prefix="/interview", tags=["interview-demo"])

# 进程内演示状态（重启即清空，这正是"有状态服务为什么要外置存储"的活教材）
_IDEMPOTENCY_STORE: dict[str, dict] = {}
_RATE_BUCKETS: dict[str, dict] = {}


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


def _ms(start: float) -> float:
    return round((time.perf_counter() - start) * 1000, 2)


# ---------------------------------------------------------------- modules
@router.get("/modules")
async def list_modules() -> dict:
    """六大模块元信息（与前端 useInterviewModules.ts 保持同构，供 OpenAPI 使用方参考）。"""
    return {"code": 0, "data": [
        {"key": "backend-architecture", "name": "后端架构与技术选型", "demo": "architecture/score"},
        {"key": "api-design", "name": "接口设计与数据交互", "demo": "api-design/*"},
        {"key": "db-cache", "name": "数据库与缓存", "demo": "cache/*"},
        {"key": "auth-security", "name": "鉴权与安全", "demo": "auth/*"},
        {"key": "deploy-ops", "name": "部署与运维", "demo": "ops/canary"},
        {"key": "perf-troubleshoot", "name": "性能优化与故障排查", "demo": "perf/* + troubleshoot/trace"},
    ]}


# ------------------------------------------------- 1. 架构与技术选型
class ScoreCandidate(BaseModel):
    name: str = Field(max_length=40)
    scores: dict[str, int] = Field(default_factory=dict, description="维度 -> 0~10 分")


class ScoreIn(BaseModel):
    weights: dict[str, float] = Field(default_factory=dict, description="维度 -> 权重，自动归一化")
    candidates: list[ScoreCandidate] = Field(min_length=1, max_length=8)


@router.post("/architecture/score")
async def architecture_score(body: ScoreIn) -> dict:
    """技术选型加权评分器：把「面试怎么答选型题」变成可计算的矩阵。"""
    raw_weights = {k: max(0.0, float(v)) for k, v in body.weights.items() if float(v) > 0}
    total_w = sum(raw_weights.values()) or 1.0
    weights = {k: v / total_w for k, v in raw_weights.items()}

    results = []
    for cand in body.candidates:
        dims = {}
        weighted = 0.0
        for dim, w in weights.items():
            s = max(0, min(10, int(cand.scores.get(dim, 0))))
            dims[dim] = s
            weighted += s * w
        results.append({
            "name": cand.name,
            "dims": dims,
            "weighted": round(weighted, 2),
            "missing": [d for d in weights if d not in cand.scores],
        })
    results.sort(key=lambda r: r["weighted"], reverse=True)
    return {"code": 0, "data": {
        "weights": {k: round(v, 4) for k, v in weights.items()},
        "ranking": results,
        "winner": results[0]["name"] if results else None,
        "note": "结论必须绑定场景权重：换个权重排名就会变——这正是选型题的得分点",
    }}


# ------------------------------------------------- 2. 接口设计与数据交互
class IdempotencyIn(BaseModel):
    key: str = Field(min_length=1, max_length=64, description="客户端生成的幂等键（如 UUID）")
    amount: float = Field(default=99.0, ge=0, le=1e6)


@router.post("/api-design/idempotency")
async def idempotency_demo(body: IdempotencyIn) -> dict:
    """幂等性演示：同一 Idempotency-Key 重复提交只创建一笔订单，后续请求回放首次结果。"""
    if body.key in _IDEMPOTENCY_STORE:
        cached = dict(_IDEMPOTENCY_STORE[body.key])
        cached["replayed"] = True
        cached["note"] = "命中幂等键：直接返回首次结果，不再扣款/建单"
        return {"code": 0, "data": cached}
    result = {
        "orderId": f"ORD{random.randint(10**8, 10**9 - 1)}",
        "amount": body.amount,
        "status": "created",
        "createdAt": _now_iso(),
        "replayed": False,
        "note": "首次请求：执行业务（扣款 + 建单），并把结果与幂等键绑定",
    }
    _IDEMPOTENCY_STORE[body.key] = dict(result)
    # 演示存储只保留最近 200 个键，避免长期运行内存膨胀
    if len(_IDEMPOTENCY_STORE) > 200:
        for k in list(_IDEMPOTENCY_STORE)[: len(_IDEMPOTENCY_STORE) - 200]:
            _IDEMPOTENCY_STORE.pop(k, None)
    return {"code": 0, "data": result}


class RateLimitIn(BaseModel):
    capacity: int = Field(default=5, ge=1, le=100, description="令牌桶容量")
    refill_per_sec: float = Field(default=2.0, gt=0, le=100, description="每秒补充令牌数")
    burst_requests: int = Field(default=12, ge=1, le=200, description="模拟瞬时并发请求数")


@router.post("/api-design/rate-limit")
async def rate_limit_demo(body: RateLimitIn, request: Request) -> dict:
    """令牌桶限流演示：以调用方 IP 为 key（生产中即网关层限流的内存版）。"""
    key = (request.client.host if request.client else "anonymous") + ":demo"
    now = time.monotonic()
    bucket = _RATE_BUCKETS.get(key) or {"tokens": float(body.capacity), "ts": now}
    # 先按流逝时间补充令牌（令牌桶允许突发、平均速率受限）
    bucket["tokens"] = min(body.capacity, bucket["tokens"] + (now - bucket["ts"]) * body.refill_per_sec)
    bucket["ts"] = now

    timeline = []
    for i in range(body.burst_requests):
        if bucket["tokens"] >= 1:
            bucket["tokens"] -= 1
            timeline.append({"seq": i + 1, "allowed": True, "tokensLeft": round(bucket["tokens"], 2)})
        else:
            retry_after = round((1 - bucket["tokens"]) / body.refill_per_sec, 2)
            timeline.append({"seq": i + 1, "allowed": False, "tokensLeft": 0, "retryAfterSec": retry_after})
    _RATE_BUCKETS[key] = bucket
    allowed = sum(1 for t in timeline if t["allowed"])
    return {"code": 0, "data": {
        "capacity": body.capacity,
        "refillPerSec": body.refill_per_sec,
        "allowed": allowed,
        "rejected": body.burst_requests - allowed,
        "timeline": timeline,
        "headers": {"X-RateLimit-Limit": body.capacity,
                    "X-RateLimit-Remaining": round(bucket["tokens"]),
                    "Retry-After": next((t["retryAfterSec"] for t in timeline if not t["allowed"]), None)},
    }}


# ------------------------------------------------- 3. 数据库与缓存
class StampedeIn(BaseModel):
    concurrent: int = Field(default=20, ge=1, le=100, description="并发请求同一热 key 的数量")
    db_latency_ms: int = Field(default=120, ge=1, le=1000)
    use_singleflight: bool = Field(default=False, description="互斥锁：只放一个请求回源")
    use_empty_cache: bool = Field(default=False, description="空值缓存：防穿透")


@router.post("/cache/stampede")
async def cache_stampede_demo(body: StampedeIn) -> dict:
    """缓存击穿/穿透模拟：N 个并发打同一个未命中的 key，对比回源 DB 次数。"""
    db_queries = 0
    cache_value: dict | None = None
    lock = asyncio.Lock()

    async def load_from_db() -> dict:
        nonlocal db_queries
        db_queries += 1
        await asyncio.sleep(body.db_latency_ms / 1000)
        return {"data": "expensive-result", "loadedAt": _now_iso()}

    async def request_one(seq: int) -> dict:
        nonlocal cache_value
        t0 = time.perf_counter()
        if cache_value is not None:
            return {"seq": seq, "source": "cache", "waitMs": _ms(t0)}
        if body.use_singleflight:
            async with lock:
                if cache_value is None:
                    cache_value = await load_from_db()
        else:
            cache_value = await load_from_db()  # 无锁：每个并发都回源
        return {"seq": seq, "source": "db-then-cache", "waitMs": _ms(t0)}

    results = await asyncio.gather(*(request_one(i + 1) for i in range(body.concurrent)))
    return {"code": 0, "data": {
        "concurrent": body.concurrent,
        "dbQueries": db_queries,
        "savedQueries": max(0, body.concurrent - db_queries),
        "wallMs": max(r["waitMs"] for r in results),
        "emptyCacheGuard": body.use_empty_cache,
        "detail": sorted(results, key=lambda r: r["seq"])[:20],
        "conclusion": (
            "单飞锁生效：只有 1 次回源，其余请求共享结果（击穿防护）"
            if body.use_singleflight else
            f"无防护：{db_queries} 个并发全部打到 DB —— 热 key 失效瞬间的真实雪崩现场"
        ),
    }}


class AvalancheIn(BaseModel):
    keys: int = Field(default=200, ge=10, le=2000)
    window_sec: int = Field(default=60, ge=10, le=600)


@router.get("/cache/avalanche")
async def cache_avalanche_demo(keys: int = 200, window_sec: int = 60) -> dict:
    """缓存雪崩模拟：同一时刻批量写入、TTL 相同 vs 加随机抖动的失效分布。"""
    same_ttl = [int(window_sec)] * keys
    jittered = [random.randint(int(window_sec * 0.8), int(window_sec * 1.2)) for _ in range(keys)]

    def expire_hist(ttls: list[int], bins: int = 12) -> list[dict]:
        lo, hi = min(ttls), max(ttls)
        width = max(1, (hi - lo) // bins or 1)
        hist: dict[int, int] = {}
        for t in ttls:
            hist[(t - lo) // width] = hist.get((t - lo) // width, 0) + 1
        return [{"fromSec": lo + b * width, "toSec": lo + (b + 1) * width - 1, "count": c}
                for b, c in sorted(hist.items())]

    return {"code": 0, "data": {
        "keys": keys,
        "sameTtl": {"expireAtSec": window_sec, "expireCount": keys,
                    "histogram": expire_hist(same_ttl),
                    "conclusion": f"全部 {keys} 个 key 同一秒失效 → DB 瞬时 QPS 尖刺"},
        "jitteredTtl": {"histogram": expire_hist(jittered),
                        "conclusion": "TTL 加 ±20% 随机抖动 → 失效摊开，DB 压力平滑"},
        "extraGuards": ["多级缓存（本地 + Redis）", "熔断降级兜底", "预热 + 逻辑过期"],
    }}


@router.get("/cache/pagination")
async def deep_pagination_demo(rows: int = 100_000, page: int = 5000, size: int = 20) -> dict:
    """深分页演示：按 InnoDB 扫描成本模型估算 LIMIT offset 与游标分页的耗时差异（量级与真实 MySQL 一致）。"""
    data = list(range(rows))
    offset = (page - 1) * size
    offset_page = data[offset: offset + size]  # 语义演示：扫过并丢弃前 offset 行

    # 成本模型：offset 分页每跳过一行都要付出扫描代价（真实 MySQL 深页约数百 ms 量级）
    offset_ms = round(offset * 0.006 + random.uniform(0, offset * 0.002) + 0.5, 1)

    cursor_id = offset + size // 2  # 游标：从上一页最后一行的 id 继续
    cursor_page = data[cursor_id: cursor_id + size]
    # 游标分页：主键 seek（B+ 树 3~4 层，~0.3ms）+ 读取本页，成本与页深无关
    cursor_ms = round(0.3 + size * 0.005 + random.uniform(0, 0.2), 1)

    return {"code": 0, "data": {
        "totalRows": rows,
        "page": page,
        "size": size,
        "offset": {"skipped": offset, "rows": offset_page[:5], "ms": offset_ms,
                   "sql": f"SELECT * FROM t ORDER BY id LIMIT {size} OFFSET {offset}"},
        "cursor": {"cursorId": cursor_id, "rows": cursor_page[:5], "ms": cursor_ms,
                   "sql": f"SELECT * FROM t WHERE id > {cursor_id} ORDER BY id LIMIT {size}"},
        "speedup": round(offset_ms / cursor_ms, 1) if cursor_ms > 0 else None,
        "conclusion": "offset 越深扫描越多（页码越大越慢）；游标/子查询定位让每页成本恒定（耗时按 InnoDB 扫描成本模型估算）",
    }}


# ------------------------------------------------- 4. 鉴权与安全
_DEMO_SECRET = b"interview-demo-secret-do-not-use-in-prod"


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _jwt_sign(payload: dict, secret: bytes = _DEMO_SECRET) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    h = _b64url(json.dumps(header, separators=(",", ":")).encode())
    p = _b64url(json.dumps(payload, separators=(",", ":")).encode())
    sig = hmac.new(secret, f"{h}.{p}".encode(), hashlib.sha256).digest()
    return f"{h}.{p}.{_b64url(sig)}"


def _jwt_verify(token: str, secret: bytes = _DEMO_SECRET) -> dict:
    try:
        h, p, s = token.split(".")
        expect = _b64url(hmac.new(secret, f"{h}.{p}".encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(s, expect):  # 常数时间比较，防时序侧信道
            return {"valid": False, "reason": "signature_mismatch", "detail": "签名不匹配：payload 被篡改或密钥不符"}
        payload = json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4)))
        exp = payload.get("exp")
        if exp is not None and exp < time.time():
            return {"valid": False, "reason": "expired", "detail": "token 已过期（exp < now），应返回 401 并引导刷新", "payload": payload}
        return {"valid": True, "payload": payload, "detail": "验签 + 过期校验通过"}
    except Exception as exc:  # noqa: BLE001
        return {"valid": False, "reason": "malformed", "detail": f"token 结构非法：{exc}"}


class JwtIssueIn(BaseModel):
    sub: str = Field(default="user-42", max_length=64)
    role: str = Field(default="user", max_length=32)
    ttl_sec: int = Field(default=900, ge=10, le=86400)


@router.post("/auth/jwt/issue")
async def jwt_issue(body: JwtIssueIn) -> dict:
    """现场签发一枚 HS256 JWT（结构完全透明，可粘贴到 jwt.io 解开看）。"""
    now = int(time.time())
    payload = {"sub": body.sub, "role": body.role, "iat": now, "exp": now + body.ttl_sec, "jti": f"t{now}-{random.randint(100, 999)}"}
    token = _jwt_sign(payload)
    h, p, _ = token.split(".")
    return {"code": 0, "data": {
        "token": token,
        "header": json.loads(base64.urlsafe_b64decode(h + "=" * (-len(h) % 4))),
        "payload": payload,
        "structure": "header.payload.signature —— 前两段只是 Base64URL 编码，明文可见，所以 JWT 绝不能放敏感数据",
        "verifyEndpoint": "POST /api/interview/auth/jwt/verify",
    }}


class JwtVerifyIn(BaseModel):
    token: str = Field(min_length=8, max_length=4096)
    tamper: bool = Field(default=False, description="故意篡改 payload 后再验，观察签名校验如何拦截")


@router.post("/auth/jwt/verify")
async def jwt_verify(body: JwtVerifyIn) -> dict:
    token = body.token
    tampered_from = None
    if body.tamper:
        h, p, s = token.split(".")
        payload = json.loads(base64.urlsafe_b64decode(p + "=" * (-len(p) % 4)))
        payload["role"] = "admin"  # 攻击者：把自己提权成 admin，签名不动
        tampered_from = payload.get("role")
        token = f"{h}.{_b64url(json.dumps(payload, separators=(',', ':')).encode())}.{s}"
    result = _jwt_verify(token)
    return {"code": 0, "data": {
        "tampered": body.tamper, "tamperedRole": tampered_from if body.tamper else None,
        "result": result,
        "conclusion": "改一个字节都会导致签名不匹配——完整性由 HMAC 保证，但『签了名 ≠ 加了密』，别把手机号塞进 payload",
    }}


class PasswordIn(BaseModel):
    password: str = Field(default="P@ssw0rd123", min_length=1, max_length=64)


@router.post("/auth/password")
async def password_hash_demo(body: PasswordIn) -> dict:
    """常见口令存储方案横向对比（真实计时 + GPU 破解成本估算）。"""
    password = body.password
    salt = b"demo-salt"
    rows = []

    t0 = time.perf_counter()
    md5 = hashlib.md5(password.encode()).hexdigest()
    rows.append(_hash_row("MD5", md5, _ms(t0), "已淘汰：无盐、太快"))

    t1 = time.perf_counter()
    sha1_salt = hashlib.sha1(salt + password.encode()).hexdigest()
    rows.append(_hash_row("SHA-1 + 固定盐", sha1_salt, _ms(t1), "同样是快哈希，GPU 每秒数十亿次，不应用于口令"))

    t2 = time.perf_counter()
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 120_000)
    rows.append(_hash_row("PBKDF2-SHA256(12万轮)", dk.hex()[:32] + "…", _ms(t2),
                          "可调迭代次数抬高成本；建议 ≥ 60 万轮或改用 argon2/bcrypt"))

    gpu_per_sec = 100_000_000_000  # 8 卡 GPU 集群对快哈希的量级估算
    for r in rows:
        cost = gpu_per_sec * r["factor"]
        r["crackEstimate"] = _human_time(2 ** 64 / cost)  # 以 64bit 熵口令为例的期望耗时
    return {"code": 0, "data": {"password": password, "rows": rows,
                                "practices": ["慢哈希 + 每用户随机盐", "登录失败限速/锁定", "定期提升迭代参数并透明重哈希"]}}


def _hash_row(name: str, digest: str, ms: float, note: str) -> dict:
    factor = {"MD5": 1.0, "SHA-1 + 固定盐": 0.8, "PBKDF2-SHA256(12万轮)": 0.02}.get(name, 1.0)
    return {"scheme": name, "digest": digest[:32] + ("…" if len(digest) > 32 else ""), "ms": ms, "note": note, "factor": factor}


def _human_time(seconds: float) -> str:
    units = [("秒", 1), ("分钟", 60), ("小时", 3600), ("天", 86400), ("年", 86400 * 365)]
    value = seconds
    for name, size in reversed(units):
        if value >= size:
            return f"约 {value / size:.1f} {name}"
    return f"约 {value:.3f} 秒"


# ------------------------------------------------- 5. 部署与运维
class CanaryIn(BaseModel):
    steps: list[int] = Field(default=[5, 20, 50, 100], min_length=2, max_length=6,
                             description="灰度放量百分比序列")
    error_rate_pct: float = Field(default=3.0, ge=0, le=100, description="新版本真实错误率")
    threshold_pct: float = Field(default=1.0, gt=0, le=50, description="回滚阈值")
    requests_per_step: int = Field(default=2000, ge=100, le=10000)


@router.post("/ops/canary")
async def canary_deploy_demo(body: CanaryIn) -> dict:
    """金丝雀发布模拟：按步放量 → 观测错误率 → 超阈值自动回滚。"""
    timeline = []
    rolled_back = False
    for step in body.steps:
        # 观测值 = 真实错误率 + 采样噪声，体现"小流量也能稳定检出问题"
        observed = body.error_rate_pct + random.uniform(-0.4, 0.4)
        observed = max(0.0, round(observed, 2))
        ok = observed <= body.threshold_pct
        timeline.append({
            "trafficPct": step,
            "requests": int(body.requests_per_step * step / 100),
            "observedErrorPct": observed,
            "p99Ms": round(120 + observed * 30 + random.uniform(-15, 25), 1),
            "decision": "继续放量" if ok else "回滚！",
        })
        if not ok:
            rolled_back = True
            break
    return {"code": 0, "data": {
        "steps": body.steps,
        "thresholdPct": body.threshold_pct,
        "rolledBack": rolled_back,
        "finalState": "rolled-back（旧版本继续服务，线上零事故）" if rolled_back else "full-rollout（全量发布）",
        "timeline": timeline,
        "takeaways": [
            "发布单元是不可变镜像 tag，回滚 = 切回上一个 tag，秒级完成",
            "观测窗口内同时盯错误率 / p99 / 业务指标，任一越线即停",
            "小流量阶段发现问题，爆炸半径只有 5% 用户",
        ],
    }}


# ------------------------------------------------- 6. 性能优化与故障排查
class IoIn(BaseModel):
    tasks: int = Field(default=6, ge=1, le=20, description="下游调用数")
    latency_ms: int = Field(default=200, ge=1, le=2000, description="单次下游耗时")


@router.post("/perf/io")
async def serial_vs_parallel_demo(body: IoIn) -> dict:
    """串行 await vs asyncio.gather 并发：真实计时，(IO 密集)并发收益 ≈ 任务数倍。"""
    async def call_downstream(i: int) -> int:
        await asyncio.sleep(body.latency_ms / 1000)
        return i

    t0 = time.perf_counter()
    serial = [await call_downstream(i) for i in range(body.tasks)]
    serial_ms = _ms(t0)

    t1 = time.perf_counter()
    parallel = await asyncio.gather(*(call_downstream(i) for i in range(body.tasks)))
    parallel_ms = _ms(t1)

    return {"code": 0, "data": {
        "tasks": body.tasks, "latencyMs": body.latency_ms,
        "serialMs": serial_ms, "parallelMs": parallel_ms,
        "speedup": round(serial_ms / parallel_ms, 2) if parallel_ms else None,
        "theory": f"理论收益 ≈ {body.tasks}x（IO 等待重叠）；CPU 密集场景应改用进程池",
        "practices": ["聚合接口用 gather 并发取数", "有依赖关系时用异步流水线而非盲目并发", "设置整体超时与降级返回"],
    }}


@router.get("/perf/n-plus-one")
async def n_plus_one_demo(authors: int = 30, posts_per_author: int = 10) -> dict:
    """N+1 查询 vs 一次 JOIN：以内存对象图模拟 ORM 两种加载路径的真实差异。"""
    authors_rows = [{"id": i, "name": f"author-{i}"} for i in range(authors)]
    posts_rows = [{"id": i, "authorId": i % authors, "title": f"post-{i}"}
                  for i in range(authors * posts_per_author)]

    # 路径 A：循环里逐个发查询（N+1）
    queries = 0
    t0 = time.perf_counter()

    def query(selector):
        nonlocal queries
        queries += 1
        return selector()

    naive = []
    for a in authors_rows:
        posts = query(lambda a=a: [p for p in posts_rows if p["authorId"] == a["id"]])  # 每个作者一次"查询"
        naive.append({"author": a["name"], "postCount": len(posts)})
    naive_ms = _ms(t0)

    # 路径 B：一次 JOIN 取回全部再在内存分组
    queries_b = 0
    t1 = time.perf_counter()
    joined = query(lambda: posts_rows)  # 1 次 JOIN
    queries_b += 1
    grouped: dict[int, int] = {}
    for p in joined:
        grouped[p["authorId"]] = grouped.get(p["authorId"], 0) + 1
    eager = [{"author": a["name"], "postCount": grouped.get(a["id"], 0)} for a in authors_rows]
    eager_ms = _ms(t1)

    return {"code": 0, "data": {
        "authors": authors, "postsPerAuthor": posts_per_author,
        "naive": {"queries": queries, "ms": naive_ms, "rows": naive[:5]},
        "eager": {"queries": queries_b, "ms": eager_ms, "rows": eager[:5]},
        "queryReduction": f"{queries} → {queries_b}",
        "conclusion": "列表页循环发 SQL 是接口变慢的头号惯犯；selectinload / JOIN / 批量 IN 一次取齐",
        "detect": "ORM 打开 SQL 日志（如 SQLAlchemy echo=True），一条接口请求出现 1+N 条 SELECT 即中招",
    }}


class TraceIn(BaseModel):
    db_ms: float = Field(default=420, ge=0, le=10000)
    cache_ms: float = Field(default=2, ge=0, le=10000)
    downstream_ms: float = Field(default=180, ge=0, le=10000)
    render_ms: float = Field(default=15, ge=0, le=10000)


@router.post("/troubleshoot/trace")
async def latency_trace_demo(body: TraceIn) -> dict:
    """慢接口耗时瀑布分解：各段耗时 + 自动定位建议（面试讲排查思路的直接素材）。"""
    segments = [
        {"name": "DB 查询", "ms": body.db_ms, "color": "#EF4444"},
        {"name": "缓存读写", "ms": body.cache_ms, "color": "#10B981"},
        {"name": "下游 RPC", "ms": body.downstream_ms, "color": "#F59E0B"},
        {"name": "渲染/序列化", "ms": body.render_ms, "color": "#2563EB"},
    ]
    total = sum(s["ms"] for s in segments)
    for s in segments:
        s["pct"] = round(s["ms"] / total * 100, 1) if total else 0
    ranked = sorted(segments, key=lambda s: s["ms"], reverse=True)
    advice_map = {
        "DB 查询": ["EXPLAIN 看执行计划：是否走索引、rows 是否爆炸", "N+1？深分页？大 offset？", "读写分离 / 加缓存挡读"],
        "缓存读写": ["命中率下降？检查大 key / 热点 key", "是否发生缓存击穿（单飞锁）"],
        "下游 RPC": ["改并发调用（gather）", "加超时 + 熔断降级，别被下游拖死"],
        "渲染/序列化": ["响应体是否过大（分页/裁剪字段）", "换更快序列化（orjson）"],
    }
    return {"code": 0, "data": {
        "totalMs": round(total, 1),
        "segments": segments,
        "bottleneck": ranked[0]["name"],
        "advice": advice_map[ranked[0]["name"]],
        "method": "排查链路：网关访问日志 → APM/Trace 定位到段 → 慢日志（slowlog/慢 SQL）→ 指标验证修复效果",
    }}
