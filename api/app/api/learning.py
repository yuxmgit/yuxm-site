"""学习进度与徽章：按 slug 记录完成状态与续读位置，学完系列自动发徽章。

信任边界：series/series_total 由前端传入（静态文章的系列结构在前端内容索引中），
服务端做了上限校验；个人站点场景可接受，如对外开放需改为服务端解析内容索引。
"""
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.extend import LearningProgress, UserBadge
from app.models.user import User

router = APIRouter(prefix="/learning", tags=["learning"])


class ProgressIn(BaseModel):
    slug: str = Field(min_length=1, max_length=256)
    completed: bool = False
    position: int = Field(default=0, ge=0, le=10_000_000)
    series: str | None = Field(default=None, max_length=64)
    series_total: int | None = Field(default=None, ge=1, le=100)


def _serialize(row: LearningProgress) -> dict:
    return {
        "slug": row.slug,
        "series": row.series,
        "completed": row.completed,
        "position": row.position,
        "updatedAt": row.updated_at.isoformat(),
    }


@router.post("/progress")
async def save_progress(
    body: ProgressIn,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """标记/取消完成、记录续读位置；完成整个系列时授予徽章（幂等）。"""
    row = await db.scalar(
        select(LearningProgress).where(LearningProgress.user_id == user.id, LearningProgress.slug == body.slug)
    )
    if row is None:
        row = LearningProgress(user_id=user.id, slug=body.slug)
        db.add(row)
    row.completed = body.completed
    row.position = body.position
    if body.series:
        row.series = body.series
    await db.commit()
    await db.refresh(row)

    badge_granted: str | None = None
    if body.completed and body.series and body.series_total:
        done = await db.scalar(
            select(func.count(LearningProgress.id)).where(
                LearningProgress.user_id == user.id,
                LearningProgress.series == body.series,
                LearningProgress.completed.is_(True),
            )
        ) or 0
        if done >= (body.series_total or 0):
            code = f"series:{body.series}"
            exists = await db.scalar(
                select(UserBadge).where(UserBadge.user_id == user.id, UserBadge.code == code)
            )
            if exists is None:
                db.add(UserBadge(user_id=user.id, code=code))
                await db.commit()
                badge_granted = code
    return {"code": 0, "message": "ok", "data": {"progress": _serialize(row), "badgeGranted": badge_granted}}


@router.get("/progress")
async def my_progress(
    slug: str | None = Query(default=None, max_length=256),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """我的学习进度列表（可按 slug 过滤单篇）。"""
    q = select(LearningProgress).where(LearningProgress.user_id == user.id).order_by(
        LearningProgress.updated_at.desc()
    ).limit(500)
    if slug:
        q = q.where(LearningProgress.slug == slug)
    rows = (await db.execute(q)).scalars().all()
    return {"code": 0, "message": "ok", "data": [_serialize(r) for r in rows]}


@router.get("/badges")
async def my_badges(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """我的徽章列表（code 形如 series:<key>，前端负责展示文案）。"""
    rows = (
        await db.execute(
            select(UserBadge).where(UserBadge.user_id == user.id).order_by(UserBadge.granted_at.desc())
        )
    ).scalars().all()
    return {
        "code": 0,
        "message": "ok",
        "data": [{"code": r.code, "grantedAt": r.granted_at.isoformat()} for r in rows],
    }
