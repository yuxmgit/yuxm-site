"""管理端：消息队列演示流水线（三款云 MQ 接入状态、消费统计、事件流水、一键发送）。

与 manage.py 同为 /admin 前缀 + get_admin_user 鉴权，按域拆文件。
看板页面：web/pages/admin/mq.vue
"""
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import delete, desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import write_audit
from app.core.database import get_db
from app.core.deps import get_admin_user
from app.models.mq import MQDemoEvent
from app.models.user import User
from app.mq import service

router = APIRouter(prefix="/admin/mq", tags=["admin-mq"], dependencies=[Depends(get_admin_user)])

EVENT_TYPES = ("order.created", "order.paid", "order.timeout")


class PublishIn(BaseModel):
    event_type: str = Field(default="order.created", max_length=32)
    count: int = Field(default=1, ge=1, le=50)
    order_id: str = Field(default="", max_length=64)
    amount: float = Field(default=99.0, ge=0)


class ModeIn(BaseModel):
    mode: str = Field(default="auto", max_length=16)


def _iso(dt: datetime | str | None) -> str | None:
    if dt is None:
        return None
    return dt.isoformat(timespec="seconds") if isinstance(dt, datetime) else str(dt)[:19]


def _serialize(row: MQDemoEvent) -> dict:
    return {
        "id": row.id,
        "traceId": row.trace_id,
        "queue": row.mq_queue,
        "eventType": row.event_type,
        "orderId": row.order_id,
        "status": row.status,
        "mode": row.mode,
        "routing": row.routing,
        "consumer": row.consumer,
        "latencyMs": row.latency_ms,
        "error": row.error,
        "publishedAt": _iso(row.published_at),
        "consumedAt": _iso(row.consumed_at),
    }


@router.get("/overview")
async def mq_overview(db: AsyncSession = Depends(get_db)) -> dict:
    """三队列消费总览 + 近 30 分钟趋势 + 运行时状态 + 脱敏接入配置。"""
    grouped = (await db.execute(
        select(MQDemoEvent.mq_queue, MQDemoEvent.status, func.count(MQDemoEvent.id))
        .group_by(MQDemoEvent.mq_queue, MQDemoEvent.status)
    )).all()
    avgs = (await db.execute(
        select(MQDemoEvent.mq_queue, func.avg(MQDemoEvent.latency_ms))
        .where(MQDemoEvent.status == "consumed", MQDemoEvent.latency_ms.is_not(None))
        .group_by(MQDemoEvent.mq_queue)
    )).all()
    lasts = (await db.execute(
        select(MQDemoEvent.mq_queue, func.max(MQDemoEvent.consumed_at))
        .group_by(MQDemoEvent.mq_queue)
    )).all()
    total_messages = await db.scalar(select(func.count(MQDemoEvent.id))) or 0
    total_events = await db.scalar(select(func.count(func.distinct(MQDemoEvent.trace_id)))) or 0
    cloud_messages = await db.scalar(
        select(func.count(MQDemoEvent.id)).where(MQDemoEvent.mode == "cloud")) or 0

    queues: dict[str, dict] = {
        q: {"total": 0, "consumed": 0, "pending": 0, "failed": 0,
            "avgLatencyMs": 0, "lastConsumedAt": None, "successRate": 0}
        for q in service.QUEUES
    }
    for q, st, cnt in grouped:
        if q in queues and st in ("consumed", "pending", "failed"):
            queues[q][st] = int(cnt)
    # 总数按状态累加
    for q in service.QUEUES:
        queues[q]["total"] = sum(queues[q][k] for k in ("consumed", "pending", "failed"))
        if queues[q]["total"]:
            queues[q]["successRate"] = round(queues[q]["consumed"] / queues[q]["total"] * 100)
    for q, avg in avgs:
        if q in queues and avg is not None:
            queues[q]["avgLatencyMs"] = int(float(avg))
    for q, last in lasts:
        if q in queues:
            queues[q]["lastConsumedAt"] = _iso(last)

    # 近 30 分钟消费趋势（按分钟分桶，纯 Python 聚合，兼容 MySQL/SQLite）
    # 存储与比较统一用 naive UTC（MySQL DATETIME 无时区，与 utcnow() 落库值一致）
    now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
    since = now_utc - timedelta(minutes=30)
    recent = (await db.execute(
        select(MQDemoEvent.mq_queue, MQDemoEvent.status, MQDemoEvent.consumed_at)
        .where(MQDemoEvent.published_at >= since)
        .order_by(desc(MQDemoEvent.published_at))
        .limit(3000)
    )).all()
    buckets = [(now_utc - timedelta(minutes=29 - i)).strftime("%H:%M") for i in range(30)]
    trend_map = {b: {"time": b, "rabbitmq": 0, "kafka": 0, "rocketmq": 0} for b in buckets}
    for q, st, consumed_at in recent:
        if st != "consumed" or consumed_at is None or q not in service.QUEUES:
            continue
        key = consumed_at.strftime("%H:%M")
        if key in trend_map:
            trend_map[key][q] += 1

    total_messages = int(total_messages)
    total_consumed = sum(v["consumed"] for v in queues.values())
    total_pending = sum(v["pending"] for v in queues.values())
    total_failed = sum(v["failed"] for v in queues.values())
    return {
        "code": 0,
        "message": "ok",
        "data": {
            "queues": queues,
            "summary": {
                "events": int(total_events),
                "messages": total_messages,
                "consumed": total_consumed,
                "pending": total_pending,
                "failed": total_failed,
                "cloud": int(cloud_messages),
                "simulation": total_messages - int(cloud_messages),
            },
            "trend": [trend_map[b] for b in buckets],
            "runtime": service.runtime_state(),
            "config": service.safe_config(),
        },
    }


@router.get("/events")
async def mq_events(
    page: int = Query(1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    queue: str = Query(""),
    status_filter: str = Query("", alias="status"),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """演示事件流水（按队列/状态过滤）。"""
    total_q = select(func.count(MQDemoEvent.id))
    list_q = select(MQDemoEvent)
    if queue in service.QUEUES:
        total_q = total_q.where(MQDemoEvent.mq_queue == queue)
        list_q = list_q.where(MQDemoEvent.mq_queue == queue)
    if status_filter in ("pending", "consumed", "failed"):
        total_q = total_q.where(MQDemoEvent.status == status_filter)
        list_q = list_q.where(MQDemoEvent.status == status_filter)
    total = await db.scalar(total_q) or 0
    rows = (await db.execute(
        list_q.order_by(desc(MQDemoEvent.published_at), desc(MQDemoEvent.id))
        .offset((page - 1) * size).limit(size)
    )).scalars().all()
    return {
        "code": 0,
        "message": "ok",
        "data": {"total": int(total), "page": page, "size": size,
                 "items": [_serialize(r) for r in rows]},
    }


@router.post("/publish")
async def mq_publish(
    body: PublishIn,
    request: Request,
    admin: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """一键发送演示订单事件（同时投递三条链路）。"""
    if body.event_type not in EVENT_TYPES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"事件类型仅支持 {', '.join(EVENT_TYPES)}")
    result = await service.publish_events(
        db, body.event_type, body.count, body.order_id.strip(), body.amount)
    await write_audit(
        db, admin, "mq_demo_publish",
        target=f"{body.event_type} x{body.count}",
        detail=f"traces={','.join(result['traces'][:5])}; modes={result['modes']}",
        ip=request.client.host if request.client else "",
    )
    return {"code": 0, "message": f"已投递 {result['count']} 条链路消息", "data": result}


@router.post("/mode")
async def mq_mode(
    body: ModeIn,
    request: Request,
    admin: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """切换运行模式：auto（有配置试云端）/ cloud（强制云端）/ simulation（纯模拟演示）。"""
    mode = service.set_mode(body.mode)
    await write_audit(db, admin, "mq_demo_mode", target=mode,
                      ip=request.client.host if request.client else "")
    return {"code": 0, "message": f"模式已切换为 {mode}",
            "data": {"mode": mode, "runtime": service.runtime_state()}}


@router.post("/reset")
async def mq_reset(
    request: Request,
    admin: User = Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """清空演示事件数据（仅删 mq_demo_events，不影响任何业务表）。"""
    await db.execute(delete(MQDemoEvent))
    await db.commit()
    service.reset_runtime()
    await write_audit(db, admin, "mq_demo_reset", target="mq_demo_events",
                      ip=request.client.host if request.client else "")
    return {"code": 0, "message": "演示数据已清空", "data": None}


@router.get("/config")
async def mq_config() -> dict:
    """接入配置自检（脱敏）：看板「接入提示」与 API 文档页可用。"""
    return {"code": 0, "message": "ok",
            "data": {"config": service.safe_config(), "runtime": service.runtime_state()}}
