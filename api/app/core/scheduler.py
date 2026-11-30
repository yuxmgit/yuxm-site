"""轻量异步调度器（无第三方依赖）：

- 每分钟：处理到点的定时发布任务（article_schedules）
- 每日一次：输出数据快照日志（可扩展为 webhook 推送）
- 每次循环：预热站点设置缓存

由 main.py 的 lifespan 启动/停止。
"""
import asyncio
import logging
from datetime import datetime

from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.article import Article
from app.models.extend import ArticleSchedule

logger = logging.getLogger("scheduler")

# 运行状态（管理端系统监控页读取）
STATE: dict = {"last_run": None, "published_total": 0, "last_report": "", "errors": 0}

TICK_SECONDS = 60


async def _publish_due(db) -> int:
    """把到点的定时发布任务执行掉，返回本次发布数量。"""
    now = datetime.now()
    result = await db.execute(
        select(ArticleSchedule).where(
            ArticleSchedule.done.is_(False),
            ArticleSchedule.publish_at <= now,
        )
    )
    tasks = result.scalars().all()
    published = 0
    for task in tasks:
        article = await db.get(Article, task.article_id)
        if article is not None and article.status != "published":
            article.status = "published"
            published += 1
        task.done = True
    await db.commit()
    return published


async def _tick() -> None:
    from app.api.site import get_site_settings

    async with SessionLocal() as db:
        published = await _publish_due(db)
        # 预热站点设置缓存（后台改设置时会刷新，这里兜底）
        await get_site_settings(db)
    STATE["last_run"] = datetime.now().isoformat(timespec="seconds")
    if published:
        STATE["published_total"] += published
        logger.info("定时发布完成：%s 篇", published)

    today = datetime.now().strftime("%Y-%m-%d")
    if STATE["last_report"] != today:
        STATE["last_report"] = today
        logger.info("每日调度器快照: %s", STATE)


async def run_scheduler() -> None:
    logger.info("调度器已启动（每 %s 秒一轮）", TICK_SECONDS)
    while True:
        try:
            await _tick()
        except asyncio.CancelledError:
            logger.info("调度器已停止")
            raise
        except Exception:  # noqa: BLE001 单轮失败不影响下一轮
            STATE["errors"] += 1
            logger.exception("调度任务执行失败")
        await asyncio.sleep(TICK_SECONDS)
