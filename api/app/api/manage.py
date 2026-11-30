"""管理端扩展路由：数据分析、评论管理、系统监控、友链、订阅者、上传、版本、定时发布、审计。

与 admin.py 同为 /admin 前缀 + get_admin_user 鉴权，按域拆文件避免单文件过大。
"""
import time
import uuid
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import desc, func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import write_audit
from app.core.config import settings
from app.core.constants import is_upload_allowed
from app.core.database import get_db
from app.core.deps import get_admin_user
from app.core.redis_client import get_redis
from app.core.scheduler import STATE as SCHEDULER_STATE
from app.models.article import Article
from app.models.community import Comment, Favorite, Like, Note
from app.models.extend import (
    ArticleSchedule,
    ArticleVersion,
    AuditLog,
    EmailSubscriber,
    FriendlyLink,
)
from app.models.user import User, ViewLog
from app.api.search import HOT_KEY

router = APIRouter(prefix="/admin", tags=["admin-manage"], dependencies=[Depends(get_admin_user)])

START_TIME = time.time()

UPLOAD_MAX_MB = 10


# ---------------- 数据分析 ----------------


@router.get("/analytics/overview")
async def analytics_overview(db: AsyncSession = Depends(get_db)) -> dict:
    """总览卡片：阅读/用户/互动/内容/订阅各项总量。"""
    async def count(stmt) -> int:
        return await db.scalar(stmt) or 0

    total_views = await count(select(func.count(ViewLog.id)))
    total_users = await count(select(func.count(User.id)))
    total_comments = await count(select(func.count(Comment.id)).where(Comment.is_deleted.is_(False)))
    total_likes = await count(select(func.count(Like.id)))
    total_favorites = await count(select(func.count(Favorite.id)))
    total_notes = await count(select(func.count(Note.id)))
    total_articles = await count(select(func.count(Article.id)).where(Article.status == "published"))
    total_drafts = await count(select(func.count(Article.id)).where(Article.status == "draft"))
    subscribers = await count(select(func.count(EmailSubscriber.id)).where(EmailSubscriber.confirmed.is_(True)))
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "total_views": total_views,
            "total_users": total_users,
            "total_comments": total_comments,
            "total_likes": total_likes,
            "total_favorites": total_favorites,
            "total_notes": total_notes,
            "total_articles": total_articles,
            "total_drafts": total_drafts,
            "subscribers": subscribers,
        },
    }


@router.get("/analytics/daily")
async def analytics_daily(days: int = Query(default=14, ge=1, le=90), db: AsyncSession = Depends(get_db)) -> dict:
    """近 N 天 PV / UV（UV 按 IP 去重）。"""
    since = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    from datetime import timedelta

    since -= timedelta(days=days - 1)
    rows = (
        await db.execute(
            select(
                func.date(ViewLog.created_at).label("day"),
                func.count(ViewLog.id).label("pv"),
                func.count(func.distinct(ViewLog.ip)).label("uv"),
            )
            .where(ViewLog.created_at >= since)
            .group_by("day")
            .order_by("day")
        )
    ).all()
    return {
        "code": 0,
        "message": "ok",
        "data": [{"date": str(day), "pv": int(pv), "uv": int(uv)} for day, pv, uv in rows],
    }


@router.get("/analytics/top")
async def analytics_top(limit: int = Query(default=10, ge=1, le=50), db: AsyncSession = Depends(get_db)) -> dict:
    """阅读量 Top 文章。"""
    rows = (
        await db.execute(
            select(ViewLog.slug, func.count(ViewLog.id).label("views"))
            .group_by(ViewLog.slug)
            .order_by(desc("views"))
            .limit(limit)
        )
    ).all()
    return {"code": 0, "message": "ok", "data": [{"slug": slug, "views": int(views)} for slug, views in rows]}


@router.get("/analytics/hot-search")
async def analytics_hot_search(limit: int = Query(default=20, ge=1, le=50)) -> dict:
    """搜索热词榜（与公开接口同源，管理端看更长榜单）。"""
    rows = await get_redis().zrevrange(HOT_KEY, 0, limit - 1, withscores=True)
    return {
        "code": 0,
        "message": "ok",
        "data": [
            {"keyword": m.decode("utf-8") if isinstance(m, bytes) else str(m), "count": int(s)}
            for m, s in rows
        ],
    }


@router.get("/content-health")
async def content_health(db: AsyncSession = Depends(get_db)) -> dict:
    """内容健康度：长期未更新的在线文章、阅读高但无点赞的文章、草稿堆积。"""
    from datetime import timedelta

    cutoff = datetime.now().replace(tzinfo=None) - timedelta(days=90)
    stale_rows = (
        await db.execute(
            select(Article.slug, Article.title, Article.updated_at)
            .where(Article.status == "published", Article.updated_at != None, Article.updated_at < cutoff)  # noqa: E711
            .order_by(Article.updated_at.asc())
            .limit(20)
        )
    ).all()

    top = (
        await db.execute(
            select(ViewLog.slug, func.count(ViewLog.id).label("views"))
            .group_by(ViewLog.slug)
            .order_by(desc("views"))
            .limit(20)
        )
    ).all()
    liked_slugs = (await db.execute(select(Like.slug).distinct())).scalars().all()
    liked_set = set(liked_slugs)
    zero_like = [{"slug": slug, "views": int(views)} for slug, views in top if slug not in liked_set][:10]

    drafts = await db.scalar(select(func.count(Article.id)).where(Article.status == "draft")) or 0
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "stale_articles": [
                {"slug": slug, "title": title, "updatedAt": updated.isoformat() if updated else None}
                for slug, title, updated in stale_rows
            ],
            "zero_like_top": zero_like,
            "drafts": int(drafts),
        },
    }


# ---------------- 评论管理 ----------------


@router.get("/comments")
async def admin_comments(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    q: str = Query("", description="搜索评论内容"),
    slug: str = Query("", description="按文章过滤"),
    db: AsyncSession = Depends(get_db),
) -> dict:
    conds = []
    if q:
        conds.append(Comment.content.like(f"%{q}%"))
    if slug:
        conds.append(Comment.slug == slug)
    total_q = select(func.count(Comment.id))
    list_q = (
        select(Comment, User.nickname)
        .join(User, User.id == Comment.user_id)
        .order_by(Comment.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
    )
    for cond in conds:
        total_q = total_q.where(cond)
        list_q = list_q.where(cond)
    total = await db.scalar(total_q) or 0
    rows = (await db.execute(list_q)).all()
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "total": int(total),
            "page": page,
            "size": size,
            "items": [
                {
                    "id": c.id,
                    "slug": c.slug,
                    "parentId": c.parent_id,
                    "content": c.content,
                    "isDeleted": c.is_deleted,
                    "createdAt": c.created_at.isoformat(),
                    "user": {"id": c.user_id, "nickname": nickname or f"用户{c.user_id}"},
                }
                for c, nickname in rows
            ],
        },
    }


@router.delete("/comments/{comment_id}")
async def admin_comment_delete(
    comment_id: int,
    request: Request,
    admin: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    comment = await db.get(Comment, comment_id)
    if comment is None or comment.is_deleted:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "评论不存在")
    comment.is_deleted = True
    await db.commit()
    await write_audit(db, admin, "comment_delete", target=f"comment:{comment_id}",
                      detail=comment.content[:200], ip=request.client.host if request.client else "")
    return {"code": 0, "message": "已删除", "data": None}


# ---------------- 系统监控 ----------------


@router.get("/system/health")
async def system_health(db: AsyncSession = Depends(get_db)) -> dict:
    """MySQL/Redis 连接、运行时长、调度器状态、关键表计数。"""
    mysql_ok = True
    mysql_error = ""
    try:
        await db.execute(text("SELECT 1"))
    except Exception as e:  # noqa: BLE001
        mysql_ok = False
        mysql_error = str(e)[:200]
    redis_ok = True
    redis_error = ""
    try:
        await get_redis().ping()
    except Exception as e:  # noqa: BLE001
        redis_ok = False
        redis_error = str(e)[:200]

    async def count(stmt) -> int:
        try:
            return await db.scalar(stmt) or 0
        except Exception:  # noqa: BLE001
            return -1

    counts = {
        "users": await count(select(func.count(User.id))),
        "articles": await count(select(func.count(Article.id))),
        "comments": await count(select(func.count(Comment.id))),
        "views": await count(select(func.count(ViewLog.id))),
        "subscribers": await count(select(func.count(EmailSubscriber.id))),
    }
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "mysql": {"ok": mysql_ok, "error": mysql_error},
            "redis": {"ok": redis_ok, "error": redis_error},
            "env": settings.app_env,
            "uptimeSeconds": int(time.time() - START_TIME),
            "scheduler": {
                "lastRun": SCHEDULER_STATE.get("last_run"),
                "publishedTotal": SCHEDULER_STATE.get("published_total", 0),
                "lastReport": SCHEDULER_STATE.get("last_report", ""),
                "errors": SCHEDULER_STATE.get("errors", 0),
            },
            "counts": counts,
        },
    }


@router.get("/audit-logs")
async def audit_logs(
    page: int = Query(1, ge=1),
    size: int = Query(default=30, ge=1, le=100),
    action: str = Query(""),
    db: AsyncSession = Depends(get_db),
) -> dict:
    total_q = select(func.count(AuditLog.id))
    list_q = select(AuditLog).order_by(AuditLog.created_at.desc()).offset((page - 1) * size).limit(size)
    if action:
        total_q = total_q.where(AuditLog.action == action)
        list_q = list_q.where(AuditLog.action == action)
    total = await db.scalar(total_q) or 0
    rows = (await db.execute(list_q)).scalars().all()
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "total": int(total),
            "page": page,
            "size": size,
            "items": [
                {
                    "id": r.id,
                    "username": r.username,
                    "action": r.action,
                    "target": r.target,
                    "detail": r.detail,
                    "ip": r.ip,
                    "createdAt": r.created_at.isoformat(),
                }
                for r in rows
            ],
        },
    }


# ---------------- 友情链接 ----------------


class LinkIn(BaseModel):
    name: str = Field(min_length=1, max_length=64)
    url: str = Field(min_length=1, max_length=256)
    logo: str = Field(default="", max_length=512)
    sort: int = Field(default=0, ge=0, le=999)
    enabled: bool = True


def _serialize_link(r: FriendlyLink) -> dict:
    return {"id": r.id, "name": r.name, "url": r.url, "logo": r.logo, "sort": r.sort, "enabled": r.enabled}


@router.get("/links")
async def links_list(db: AsyncSession = Depends(get_db)) -> dict:
    rows = (await db.execute(select(FriendlyLink).order_by(FriendlyLink.sort.asc(), FriendlyLink.id.asc()))).scalars().all()
    return {"code": 0, "message": "ok", "data": [_serialize_link(r) for r in rows]}


@router.post("/links")
async def links_create(body: LinkIn, request: Request, admin: User = Depends(get_admin_user),
                       db: AsyncSession = Depends(get_db)) -> dict:
    row = FriendlyLink(**body.model_dump())
    db.add(row)
    await db.commit()
    await db.refresh(row)
    await write_audit(db, admin, "link_create", target=row.name, ip=request.client.host if request.client else "")
    return {"code": 0, "message": "已添加", "data": _serialize_link(row)}


@router.put("/links/{link_id}")
async def links_update(link_id: int, body: LinkIn, request: Request, admin: User = Depends(get_admin_user),
                       db: AsyncSession = Depends(get_db)) -> dict:
    row = await db.get(FriendlyLink, link_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "友链不存在")
    for k, v in body.model_dump().items():
        setattr(row, k, v)
    await db.commit()
    await write_audit(db, admin, "link_update", target=row.name, ip=request.client.host if request.client else "")
    return {"code": 0, "message": "已保存", "data": _serialize_link(row)}


@router.delete("/links/{link_id}")
async def links_delete(link_id: int, request: Request, admin: User = Depends(get_admin_user),
                       db: AsyncSession = Depends(get_db)) -> dict:
    row = await db.get(FriendlyLink, link_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "友链不存在")
    await db.delete(row)
    await db.commit()
    await write_audit(db, admin, "link_delete", target=row.name, ip=request.client.host if request.client else "")
    return {"code": 0, "message": "已删除", "data": None}


# ---------------- 订阅者管理 ----------------


@router.get("/subscribers")
async def subscribers_list(
    page: int = Query(1, ge=1),
    size: int = Query(default=30, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> dict:
    total = await db.scalar(select(func.count(EmailSubscriber.id))) or 0
    rows = (
        await db.execute(
            select(EmailSubscriber).order_by(EmailSubscriber.created_at.desc()).offset((page - 1) * size).limit(size)
        )
    ).scalars().all()
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "total": int(total),
            "page": page,
            "size": size,
            "items": [
                {"id": r.id, "email": r.email, "confirmed": r.confirmed, "createdAt": r.created_at.isoformat()}
                for r in rows
            ],
        },
    }


@router.delete("/subscribers/{sub_id}")
async def subscribers_delete(sub_id: int, request: Request, admin: User = Depends(get_admin_user),
                             db: AsyncSession = Depends(get_db)) -> dict:
    row = await db.get(EmailSubscriber, sub_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "订阅记录不存在")
    await db.delete(row)
    await db.commit()
    await write_audit(db, admin, "subscriber_delete", target=row.email, ip=request.client.host if request.client else "")
    return {"code": 0, "message": "已删除", "data": None}


# ---------------- 图片/附件上传 ----------------


@router.post("/upload")
async def upload_file(
    request: Request,
    filename: str = Query(..., description="原始文件名（用于取扩展名）"),
    admin: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """原始字节流上传（前端直接把文件作为 body 发送，无需 multipart 依赖）。"""
    if not is_upload_allowed(filename):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "不支持的文件类型")
    data = await request.body()
    if not data:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "文件内容为空")
    if len(data) > UPLOAD_MAX_MB * 1024 * 1024:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, f"文件超过 {UPLOAD_MAX_MB}MB 限制")
    dot = filename.rfind(".")
    ext = filename[dot:].lower()
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    name = f"{datetime.now().strftime('%Y%m%d')}_{uuid.uuid4().hex[:8]}{ext}"
    (upload_dir / name).write_bytes(data)
    await write_audit(db, admin, "upload", target=name, detail=f"{len(data)} bytes",
                      ip=request.client.host if request.client else "")
    return {"code": 0, "message": "上传成功", "data": {"url": f"/uploads/{name}"}}


# ---------------- 文章版本历史 ----------------


@router.get("/articles/{slug:path}/versions")
async def article_versions(
    slug: str,
    limit: int = Query(default=30, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> dict:
    rows = (
        await db.execute(
            select(ArticleVersion, User.nickname)
            .join(User, User.id == ArticleVersion.editor_id, isouter=True)
            .where(ArticleVersion.slug == slug)
            .order_by(ArticleVersion.created_at.desc())
            .limit(limit)
        )
    ).all()
    return {
        "code": 0,
        "message": "ok",
        "data": [
            {
                "id": v.id,
                "title": v.title,
                "editor": nickname or f"用户{v.editor_id}",
                "createdAt": v.created_at.isoformat(),
                "size": len(v.content_md),
            }
            for v, nickname in rows
        ],
    }


@router.get("/articles/{slug:path}/versions/{version_id}")
async def article_version_detail(version_id: int, db: AsyncSession = Depends(get_db)) -> dict:
    row = await db.get(ArticleVersion, version_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "版本不存在")
    return {"code": 0, "message": "ok", "data": {"id": row.id, "slug": row.slug, "title": row.title, "contentMd": row.content_md}}


class RestoreIn(BaseModel):
    version_id: int


@router.post("/articles/{slug:path}/restore")
async def article_restore(
    slug: str,
    body: RestoreIn,
    request: Request,
    admin: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """回滚到指定版本：先快照当前内容为新版本，再覆盖正文。"""
    article = await db.scalar(select(Article).where(Article.slug == slug))
    if article is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "在线文章不存在")
    version = await db.get(ArticleVersion, body.version_id)
    if version is None or version.slug != slug:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "版本不存在")
    db.add(ArticleVersion(slug=slug, title=article.title, content_md=article.content_md, editor_id=admin.id))
    article.content_md = version.content_md
    await db.commit()
    await write_audit(db, admin, "article_restore", target=slug, detail=f"version={body.version_id}",
                      ip=request.client.host if request.client else "")
    return {"code": 0, "message": "已回滚", "data": None}


# ---------------- 定时发布 ----------------


class ScheduleIn(BaseModel):
    article_id: int
    publish_at: str = Field(min_length=16, max_length=32, description="YYYY-MM-DDTHH:mm（datetime-local）")


def _serialize_schedule(r: ArticleSchedule, title: str = "") -> dict:
    return {
        "id": r.id,
        "articleId": r.article_id,
        "articleTitle": title,
        "publishAt": r.publish_at.isoformat(timespec="seconds"),
        "done": r.done,
        "createdAt": r.created_at.isoformat(),
    }


@router.get("/schedules")
async def schedules_list(article_id: int | None = Query(default=None), db: AsyncSession = Depends(get_db)) -> dict:
    q = (
        select(ArticleSchedule, Article.title)
        .join(Article, Article.id == ArticleSchedule.article_id, isouter=True)
        .order_by(ArticleSchedule.done.asc(), ArticleSchedule.publish_at.asc())
        .limit(100)
    )
    if article_id is not None:
        q = q.where(ArticleSchedule.article_id == article_id)
    rows = (await db.execute(q)).all()
    return {"code": 0, "message": "ok", "data": [_serialize_schedule(r, title or "") for r, title in rows]}


@router.post("/schedules")
async def schedules_create(body: ScheduleIn, request: Request, admin: User = Depends(get_admin_user),
                           db: AsyncSession = Depends(get_db)) -> dict:
    article = await db.get(Article, body.article_id)
    if article is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "文章不存在")
    try:
        publish_at = datetime.fromisoformat(body.publish_at)
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "时间格式应为 YYYY-MM-DDTHH:mm") from e
    if publish_at <= datetime.now():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "发布时间必须晚于当前时间")
    # 一篇文章同时只有一个待执行任务
    existing = (
        await db.execute(
            select(ArticleSchedule).where(ArticleSchedule.article_id == body.article_id, ArticleSchedule.done.is_(False))
        )
    ).scalars().all()
    for row in existing:
        await db.delete(row)
    row = ArticleSchedule(article_id=body.article_id, publish_at=publish_at)
    db.add(row)
    await db.commit()
    await db.refresh(row)
    await write_audit(db, admin, "schedule_create", target=article.slug, detail=str(publish_at),
                      ip=request.client.host if request.client else "")
    return {"code": 0, "message": "定时发布已设置", "data": _serialize_schedule(row, article.title)}


@router.delete("/schedules/{schedule_id}")
async def schedules_delete(schedule_id: int, request: Request, admin: User = Depends(get_admin_user),
                           db: AsyncSession = Depends(get_db)) -> dict:
    row = await db.get(ArticleSchedule, schedule_id)
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "任务不存在")
    await db.delete(row)
    await db.commit()
    await write_audit(db, admin, "schedule_delete", target=f"schedule:{schedule_id}",
                      ip=request.client.host if request.client else "")
    return {"code": 0, "message": "已取消", "data": None}
