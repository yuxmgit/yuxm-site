"""FastAPI 应用入口。

职责：装配路由、CORS、统一响应格式、异常处理、生命周期（Redis 连接、调度器、上传目录）。
"""
import asyncio
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import Base, engine
from app.core.redis_client import close_redis, get_redis
from app.core.scheduler import run_scheduler
from app.mq.service import run_mq_manager

API_PREFIX = "/api"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动时预热 Redis 连接，失败立即暴露配置问题
    await get_redis().ping()
    # 开发环境自动建全表；生产使用 alembic 迁移
    from app import models  # noqa: F401  确保模型已注册（含 mq_demo_events）

    if settings.app_env == "dev":
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    # MQ 演示表是新表：prod 下 alembic 迁移未跟进时也能自动补齐（checkfirst 幂等）。
    # 建表失败（如无 DDL 权限）只告警，不影响主站启动；看板接口会返回数据库错误提示。
    try:
        async with engine.begin() as conn:
            await conn.run_sync(
                lambda c: Base.metadata.tables["mq_demo_events"].create(c, checkfirst=True)
            )
    except Exception:  # noqa: BLE001
        logging.getLogger("mq-demo").exception("mq_demo_events 建表失败，请补 alembic 迁移")
    # 上传目录（COS 未配置时的本地回退存储，历史本地文件仍由此提供访问）
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    # 轻量调度器：定时发布 / 每日快照 / 缓存预热
    scheduler_task = asyncio.create_task(run_scheduler())
    # 消息队列演示流水线：3 个消费者线程 + 消费结果统一落库
    mq_task = asyncio.create_task(run_mq_manager())
    yield
    mq_task.cancel()
    scheduler_task.cancel()
    await asyncio.gather(mq_task, scheduler_task, return_exceptions=True)
    await close_redis()


def create_app() -> FastAPI:
    app = FastAPI(
        title="yuxm-site API",
        version="0.1.0",
        lifespan=lifespan,
        # nginx 只把 /api/ 反代到后端：规范也必须挂在该前缀下，否则生产环境
        # 浏览器请求 /openapi.json 会落到前端 Nuxt 而 404（API 文档页空白）。
        openapi_url="/api/openapi.json",
        docs_url=None if settings.app_env == "prod" else "/api/docs",
        redoc_url=None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_origin],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.exception_handler(HTTPException)
    async def http_exception_handler(request, exc):  # noqa: ANN001
        # 统一 HTTPException 响应格式为 {code, message}，前端直接读 message 展示
        # （含登录锁定的"请 X 分钟后再试"等业务提示）
        return JSONResponse(
            status_code=exc.status_code,
            content={"code": exc.status_code, "message": str(exc.detail)},
            headers=getattr(exc, "headers", None),
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request, exc):  # noqa: ANN001
        # 统一兜底：任何未处理异常返回 500，不向客户端泄漏堆栈；
        # 堆栈只写服务端日志（OAuth 换 token 超时等问题靠这里定位）
        logging.getLogger("unhandled").exception("未处理异常 %s %s", request.method, request.url.path)
        return JSONResponse(status_code=500, content={"code": 500, "message": "服务器内部错误"})

    @app.get("/api/health")
    async def health() -> dict:
        return {"code": 0, "message": "ok", "data": {"env": settings.app_env}}

    from app.api.admin import router as admin_router
    from app.api.auth import router as auth_router
    from app.api.interview import router as interview_router
    from app.api.interactive import router as interactive_router
    from app.api.learning import router as learning_router
    from app.api.manage import router as manage_router
    from app.api.mq import router as mq_router
    from app.api.posts import admin_router as posts_admin_router
    from app.api.posts import public_router as posts_public_router
    from app.api.search import router as search_router
    from app.api.site import router as site_router
    from app.api.stats import router as stats_router
    from app.api.subscribe import router as subscribe_router

    app.include_router(auth_router, prefix=API_PREFIX)
    app.include_router(interview_router, prefix=API_PREFIX)  # 面试复习演示（纯内存，无 DB 依赖）
    app.include_router(stats_router, prefix=API_PREFIX)
    app.include_router(site_router, prefix=API_PREFIX)
    app.include_router(interactive_router, prefix=API_PREFIX)
    app.include_router(learning_router, prefix=API_PREFIX)
    app.include_router(search_router, prefix=API_PREFIX)
    app.include_router(subscribe_router, prefix=API_PREFIX)
    app.include_router(admin_router, prefix=API_PREFIX)
    app.include_router(manage_router, prefix=API_PREFIX)
    app.include_router(mq_router, prefix=API_PREFIX)
    app.include_router(posts_public_router, prefix=API_PREFIX)
    app.include_router(posts_admin_router, prefix=API_PREFIX)

    # 历史本地上传文件的静态服务（COS 已配置时新上传返回 COS 绝对 URL，不再落到这里）
    Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

    return app


app = create_app()
