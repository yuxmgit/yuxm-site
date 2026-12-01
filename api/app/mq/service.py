"""消息队列演示流水线服务：订单事件 → 三款 MQ → 消费落库 → 后台可视化。

场景（与 web/content/mq/ 三套教程一一呼应）：
  RabbitMQ（腾讯云 TDMQ RabbitMQ Serverless）：order.# 路由的即时通知（邮件/站内信），手动 Ack
  Kafka（CKafka）                          ：按 order_id 分区的行为审计流，手动提交 offset
  RocketMQ（TDMQ RocketMQ 5.x）            ：8 秒定时消息模拟「订单超时自动关单」

架构要点：
- 三个客户端都是同步阻塞 API：生产走 asyncio.to_thread，消费跑 3 个 daemon 线程；
- 消费结果经线程安全 Queue 回传主事件循环统一写 MySQL（避免跨 event loop 使用 async engine）；
- 云参数未配置 / 连不上 / 客户端缺失时自动降级为内存模拟队列，页面明确标注模式与原因，
  保证任何时候点「发送演示事件」都能看到完整流程与消费统计；
- 云连接失败进入 30 秒冷却，之后自动重试，不拖慢演示。
"""
from __future__ import annotations

import asyncio
import json
import logging
import queue
import threading
import time
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import SessionLocal
from app.models.extend import utcnow
from app.models.mq import MQDemoEvent
from app.mq import clients

logger = logging.getLogger("mq-demo")

QUEUES = ("rabbitmq", "kafka", "rocketmq")

QUEUE_META = {
    "rabbitmq": {
        "label": "TDMQ RabbitMQ",
        "scene": "即时通知 · Topic 路由 + 手动 Ack",
        "consumer": "notify-service",
        "color": "#F97316",
    },
    "kafka": {
        "label": "CKafka",
        "scene": "行为审计 · 分区有序 + offset 提交",
        "consumer": "audit-service",
        "color": "#2563EB",
    },
    "rocketmq": {
        "label": "TDMQ RocketMQ 5.x",
        "scene": "订单超时关单 · 定时消息",
        "consumer": "order-close-service",
        "color": "#10B981",
    },
}

STOP = threading.Event()
SIM_QUEUES: dict[str, queue.Queue] = {q: queue.Queue() for q in QUEUES}
RESULTS: queue.Queue = queue.Queue()
CLIENTS: dict[str, object] = {}
COOLDOWN: dict[str, float] = {q: 0.0 for q in QUEUES}
MODE_OVERRIDE: str | None = None

# 运行时状态（重启归零；累计统计以 MySQL 为准）
STATE: dict[str, dict] = {
    q: {
        "mode": "simulation",
        "ready": False,
        "consumerAlive": False,
        "lastError": "",
        "lastEventAt": None,
        "lastLatencyMs": None,
        "published": 0,
        "consumed": 0,
    }
    for q in QUEUES
}


def effective_mode() -> str:
    return MODE_OVERRIDE or settings.mq_mode or "auto"


def set_mode(mode: str) -> str:
    """后台切换模式：auto / cloud / simulation（运行时生效，无需重启）。"""
    global MODE_OVERRIDE
    if mode not in ("auto", "cloud", "simulation"):
        mode = "auto"
    MODE_OVERRIDE = mode
    for q in QUEUES:
        COOLDOWN[q] = 0.0
        if mode == "simulation":
            _close_client(q)
            STATE[q]["ready"] = False
            STATE[q]["mode"] = "simulation"
    return mode


def _cloud_enabled(q: str) -> bool:
    if effective_mode() == "simulation":
        return False
    if time.time() < COOLDOWN[q]:
        return False
    return clients.config_complete(q)


def _cooldown(q: str, err: Exception | str) -> None:
    COOLDOWN[q] = time.time() + 30
    STATE[q]["lastError"] = str(err)[:300]
    STATE[q]["ready"] = False
    STATE[q]["mode"] = "simulation"
    _close_client(q)


def _close_client(q: str) -> None:
    clients.close_client(q, CLIENTS.pop(q, None))


def runtime_state() -> dict:
    """看板显示的运行时信息（接入点脱敏，不含密钥）。"""
    return {
        "mode": effective_mode(),
        "queues": {
            q: {
                **{k: v for k, v in STATE[q].items()},
                "cooldownLeft": max(0, int(COOLDOWN[q] - time.time())),
                "endpoint": clients.endpoint_of(q),
                "configured": clients.config_complete(q),
                "meta": QUEUE_META[q],
            }
            for q in QUEUES
        },
    }


def safe_config() -> dict:
    """给看板「接入提示」用的脱敏配置清单。"""
    return {
        "mode": effective_mode(),
        "demoDelaySeconds": settings.mq_demo_delay_seconds,
        "rabbitmq": {
            "vhost": settings.rabbitmq_vhost,
            "exchange": settings.rabbitmq_exchange,
            "queue": settings.rabbitmq_queue,
            "configured": clients.config_complete("rabbitmq"),
        },
        "kafka": {
            "topic": settings.kafka_topic,
            "group": settings.kafka_group,
            "securityProtocol": settings.kafka_security_protocol,
            "configured": clients.config_complete("kafka"),
        },
        "rocketmq": {
            "topic": settings.rocketmq_topic,
            "group": settings.rocketmq_group,
            "configured": clients.config_complete("rocketmq"),
        },
    }


# ---------------- 生产 ----------------

def _make_payload(trace: str, q: str, event_type: str, order_id: str, amount: float) -> dict:
    now = time.time()
    return {
        "trace_id": trace,
        "queue": q,
        "event_type": event_type,
        "order_id": order_id,
        "amount": amount,
        "published_at_ms": int(now * 1000),
        # RocketMQ 链路统一演示定时消息（订单超时关单）
        "visible_at": now + settings.mq_demo_delay_seconds if q == "rocketmq" else now,
    }


def _deliver(q: str, payload: dict, use_cloud: bool) -> tuple[str, str, str]:
    """返回 (实际模式, 降级原因, 路由信息)。云端失败自动转内存模拟。"""
    # 批量发送时若前一条刚失败进入冷却，后续不再重复发起必失败的云连接
    if use_cloud and time.time() < COOLDOWN[q]:
        use_cloud = False
    if use_cloud:
        try:
            routing = clients.send_cloud(q, payload)
            STATE[q]["ready"] = True
            STATE[q]["mode"] = "cloud"
            STATE[q]["lastError"] = ""
            return "cloud", "", routing
        except Exception as e:  # noqa: BLE001 网络/权限/缺依赖一律降级
            logger.warning("%s 云端发送失败，降级模拟：%s", q, e)
            _cooldown(q, e)
            SIM_QUEUES[q].put(payload)
            return "simulation", f"云端发送失败，已降级模拟：{str(e)[:200]}", "memory"
    SIM_QUEUES[q].put(payload)
    return "simulation", "", "memory"


async def publish_events(
    db: AsyncSession,
    event_type: str,
    count: int = 1,
    order_id: str = "",
    amount: float = 99.0,
) -> dict:
    """发 N 条订单事件，每条事件同时投递三条链路，落库后返回追踪 ID 列表。"""
    count = min(max(count, 1), 50)
    rows: list[tuple[MQDemoEvent, dict]] = []
    traces: list[str] = []
    for _ in range(count):
        trace = uuid.uuid4().hex[:16]
        traces.append(trace)
        oid = order_id or f"DEMO-{uuid.uuid4().hex[:6].upper()}"
        for q in QUEUES:
            payload = _make_payload(trace, q, event_type, oid, amount)
            rows.append((
                MQDemoEvent(
                    trace_id=trace,
                    mq_queue=q,
                    event_type=event_type,
                    order_id=oid,
                    payload=json.dumps(payload, ensure_ascii=False),
                    status="pending",
                    mode="pending",
                ),
                payload,
            ))

    db.add_all(row for row, _ in rows)
    await db.commit()

    tasks = [asyncio.to_thread(_deliver, row.mq_queue, payload, _cloud_enabled(row.mq_queue))
             for row, payload in rows]
    results = await asyncio.gather(*tasks)
    modes: dict[str, str] = {}
    for (row, _payload), (mode, error, routing) in zip(rows, results):
        row.mode = mode
        row.routing = routing
        if error:
            row.error = error
        modes[row.mq_queue] = mode
        STATE[row.mq_queue]["published"] += 1
    await db.commit()
    return {"traces": traces, "count": len(rows), "modes": modes}


# ---------------- 消费 ----------------

def _put_result(status: str, payload: dict, routing: str, consumer: str, error: str = "") -> None:
    RESULTS.put({
        "trace_id": payload.get("trace_id", ""),
        "queue": payload.get("queue", ""),
        "status": status,
        "routing": routing[:128],
        "consumer": consumer[:64],
        "latency_ms": max(0, int(time.time() * 1000 - payload.get("published_at_ms", 0))),
        "error": error[:500],
    })


def _handle_sim(q: str, payload: dict) -> None:
    """内存模拟消费：RocketMQ 链路等到 visible_at 才处理，演示定时消息。"""
    wait = payload.get("visible_at", 0) - time.time()
    if wait > 0:
        time.sleep(min(wait, 30))
    time.sleep(0.2)  # 模拟业务处理耗时
    _put_result("consumed", payload, "memory", f"{QUEUE_META[q]['consumer']}(模拟)")


def _handle_cloud(q: str, payload: dict, routing: str, ack) -> None:
    _put_result("consumed", payload, routing, QUEUE_META[q]["consumer"])
    ack()  # 结果已进队列再确认，模拟真实「处理完才 Ack」


def _consumer_loop(q: str) -> None:
    STATE[q]["consumerAlive"] = True
    while not STOP.is_set():
        try:
            try:
                payload = SIM_QUEUES[q].get(timeout=0.4)
            except queue.Empty:
                payload = None
            if payload is not None:
                _handle_sim(q, payload)
                continue
            if _cloud_enabled(q):
                try:
                    if q not in CLIENTS:
                        CLIENTS[q] = clients.build_client(q)
                        STATE[q]["ready"] = True
                        STATE[q]["mode"] = "cloud"
                        STATE[q]["lastError"] = ""
                    for pl, routing, ack in clients.fetch_cloud(q, CLIENTS[q]):
                        _handle_cloud(q, pl, routing, ack)
                except Exception as e:  # noqa: BLE001 断线重连
                    _cooldown(q, e)
            STOP.wait(0.3)
        except Exception:  # noqa: BLE001 兜底，绝不让消费者线程死掉
            logger.exception("%s 消费者循环异常", q)
            STOP.wait(1)
    STATE[q]["consumerAlive"] = False


async def _apply_result(db: AsyncSession, item: dict) -> None:
    row = (await db.execute(
        select(MQDemoEvent).where(
            MQDemoEvent.trace_id == item["trace_id"],
            MQDemoEvent.mq_queue == item["queue"],
        )
    )).scalar_one_or_none()
    if row is None:  # 清空演示数据后云队列的残留消息，忽略即可
        return
    row.status = item["status"]
    row.consumed_at = utcnow()
    row.latency_ms = item["latency_ms"]
    row.routing = item["routing"]
    row.consumer = item["consumer"]
    if item["error"]:
        row.error = item["error"]
    await db.commit()
    q = item["queue"]
    if q in STATE:
        STATE[q]["consumed"] += 1
        STATE[q]["lastEventAt"] = utcnow().isoformat(timespec="seconds")
        STATE[q]["lastLatencyMs"] = item["latency_ms"]


def _take_result():
    try:
        return RESULTS.get(timeout=1)
    except queue.Empty:
        return None


async def run_mq_manager() -> None:
    """由 main.py 的 lifespan 启停：3 个消费者线程 + 主循环统一落库。"""
    STOP.clear()
    for q in QUEUES:
        _close_client(q)
    threads = [threading.Thread(target=_consumer_loop, args=(q,), name=f"mq-{q}-consumer", daemon=True)
               for q in QUEUES]
    for t in threads:
        t.start()
    logger.info("MQ 演示消费者已启动（模式=%s，队列=%s）", effective_mode(), ",".join(QUEUES))
    try:
        while True:
            item = await asyncio.to_thread(_take_result)
            if item is None:
                continue
            try:
                async with SessionLocal() as db:
                    await _apply_result(db, item)
            except Exception:  # noqa: BLE001 单条失败不影响后续消费
                logger.exception("MQ 消费结果落库失败")
    except asyncio.CancelledError:
        STOP.set()
        for t in threads:
            t.join(timeout=2)
        for q in QUEUES:
            _close_client(q)
        logger.info("MQ 演示消费者已停止")
        raise


def reset_runtime() -> None:
    """清空演示数据后同步重置内存态，避免旧消息/旧结果回灌。"""
    for q in QUEUES:
        while True:
            try:
                SIM_QUEUES[q].get_nowait()
            except queue.Empty:
                break
        COOLDOWN[q] = 0.0
        STATE[q].update({"lastError": "", "lastLatencyMs": None, "lastEventAt": None,
                         "published": 0, "consumed": 0})
    with RESULTS.mutex:
        RESULTS.queue.clear()
