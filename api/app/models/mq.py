"""消息队列演示流水线事件表。

一条「订单事件」会分别投递到 RabbitMQ / Kafka / RocketMQ 三条链路，
每条链路一行记录，从 pending 更新为 consumed/failed，后台看板据此统计消费情况。
dev 环境由 create_all 自动建表，生产用 alembic 迁移。
"""
from datetime import datetime

from sqlalchemy import DateTime, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.extend import utcnow


class MQDemoEvent(Base):
    """演示事件的一条链路记录（trace_id + mq_queue 唯一）。"""

    __tablename__ = "mq_demo_events"
    __table_args__ = (UniqueConstraint("trace_id", "mq_queue", name="uq_mq_trace_queue"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    trace_id: Mapped[str] = mapped_column(String(32), index=True)
    mq_queue: Mapped[str] = mapped_column(String(16), index=True)      # rabbitmq / kafka / rocketmq
    event_type: Mapped[str] = mapped_column(String(32), default="")    # order.created / order.paid / order.timeout
    order_id: Mapped[str] = mapped_column(String(64), default="")
    payload: Mapped[str] = mapped_column(Text, default="")             # 事件体 JSON
    status: Mapped[str] = mapped_column(String(16), default="pending", index=True)  # pending/consumed/failed
    mode: Mapped[str] = mapped_column(String(16), default="simulation", index=True)  # cloud/simulation
    routing: Mapped[str] = mapped_column(String(128), default="")      # routing_key / partition:offset / messageId
    consumer: Mapped[str] = mapped_column(String(64), default="")
    latency_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    error: Mapped[str] = mapped_column(Text, default="")
    published_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    consumed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
