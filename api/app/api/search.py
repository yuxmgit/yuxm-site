"""站内搜索：在线文章关键词检索（MySQL LIKE）+ 搜索热词榜（Redis ZSET）。"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.redis_client import get_redis
from app.models.article import Article

router = APIRouter(prefix="/search", tags=["search"])

HOT_KEY = "stats:search:keywords"
HOT_TTL_SECONDS = 7 * 86400


@router.get("")
async def search_articles(
    q: str = Query(min_length=1, max_length=64),
    limit: int = Query(default=10, ge=1, le=30),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """关键词搜索已发布在线文章（标题/摘要/正文），并记录搜索热词。"""
    keyword = q.strip()
    items: list[dict] = []
    if keyword:
        like = f"%{keyword}%"
        rows = (
            await db.execute(
                select(Article)
                .where(
                    Article.status == "published",
                    or_(Article.title.like(like), Article.description.like(like), Article.content_md.like(like)),
                )
                .order_by(Article.pinned.desc(), Article.date.desc(), Article.id.desc())
                .limit(limit)
            )
        ).scalars().all()
        items = [
            {
                "slug": r.slug,
                "title": r.title,
                "description": r.description,
                "category": r.category,
                "tags": [t for t in r.tags.split(",") if t] if r.tags else [],
                "date": r.date.isoformat() if r.date else None,
                "series": r.series,
                "seriesOrder": r.series_order,
                "source": "online",
            }
            for r in rows
        ]
        # 热词统计：2~32 字才记，防止脏数据
        if 2 <= len(keyword) <= 32:
            redis = get_redis()
            await redis.zincrby(HOT_KEY, 1, keyword)
            await redis.expire(HOT_KEY, HOT_TTL_SECONDS)
    return {"code": 0, "message": "ok", "data": {"items": items}}


@router.get("/hot")
async def hot_keywords(limit: int = Query(default=8, ge=1, le=20)) -> dict:
    """搜索热词榜（近 7 天，Redis ZSET 按次数倒序）。"""
    rows = await get_redis().zrevrange(HOT_KEY, 0, limit - 1, withscores=True)
    data = []
    for member, score in rows:
        keyword = member.decode("utf-8") if isinstance(member, bytes) else str(member)
        data.append({"keyword": keyword, "count": int(score)})
    return {"code": 0, "message": "ok", "data": data}
