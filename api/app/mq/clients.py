"""三款云 MQ 的同步客户端封装。

重要约定：
- 所有第三方客户端都在函数内部 lazy import，导入本模块不需要装 pika/kafka/rocketmq；
  未安装或连不上云时由 service.py 自动降级为内存模拟，主站启动不受影响。
- 这里全部是同步阻塞 API，调用方必须放在线程里（service 用 asyncio.to_thread / 消费者线程）。
- 凭据只从 settings（环境变量 / deploy/.env）读取，不落代码、不写日志。
"""
from __future__ import annotations

import inspect
import json
import logging
import re
import time
from collections.abc import Callable
from urllib.parse import unquote, urlparse

from app.core.config import settings

logger = logging.getLogger("mq-demo")


def _compat_kwargs(cls, kwargs: dict) -> dict:
    """按客户端版本的实际签名过滤参数；签名是 **configs 时原样返回。

    kafka-python / kafka-python-ng 的 KafkaProducer、KafkaConsumer 都是
    `__init__(**configs)`：若按签名过滤，bootstrap_servers 等配置会被全部丢掉，
    客户端就会去连默认 localhost:9092，永远连不上云实例。
    """
    try:
        sig = inspect.signature(cls)
        if any(p.kind is inspect.Parameter.VAR_KEYWORD for p in sig.parameters.values()):
            return kwargs
        allowed = set(sig.parameters)
    except (TypeError, ValueError):
        return kwargs
    return {k: v for k, v in kwargs.items() if k in allowed}


def _kafka_brokers() -> list[str]:
    """CKafka 接入点：允许粘贴 `PLAINTEXT://host:9092` 或多个逗号分隔地址，统一成 host:port。"""
    out = []
    for item in (settings.kafka_bootstrap or "").split(","):
        item = re.sub(r"^[a-z_]+://", "", item.strip(), flags=re.I).split("/")[0].strip()
        if item:
            out.append(item)
    return out


def _rocketmq_endpoints() -> str:
    """5.x gRPC Proxy 接入点：只保留 host:port。

    腾讯云控制台给的是 `rmq-xxx.rocketmq.sh.tcloud.tencentcloudmq.com:8080`；
    兼容用户直接粘贴 `http://...:8080/` 或 `dns:///...:8080` 的形式，缺端口时补 :8080。
    """
    raw = (settings.rocketmq_endpoints or "").strip()
    raw = re.sub(r"^[a-z_]+://+", "", raw, flags=re.I).split("/")[0].strip()
    if raw and ":" not in raw:
        raw = f"{raw}:8080"
    return raw


def config_complete(queue: str) -> bool:
    """该队列的云接入参数是否填全（缺一不试连，直接走模拟）。"""
    if queue == "rabbitmq":
        return bool(settings.rabbitmq_host and settings.rabbitmq_user and settings.rabbitmq_password)
    if queue == "kafka":
        return bool(settings.kafka_bootstrap)
    return bool(settings.rocketmq_endpoints)


def _rabbit_target() -> tuple[str, int, str, str, str]:
    """解析 RabbitMQ 连接目标，返回 (host, port, vhost, user, password)。

    HOST 支持两种填法：
    - 纯域名/IP：`amqp-xxx.tencentcloudapi.com`（端口/Vhost 用单独配置项）
    - 控制台给出的完整连接串：`amqp://user:pass@host:5672/yuxm-rabbitmq-vhost`
      （自动拆出 host/port/vhost；URL 带账号密码时优先用 URL 里的，否则用配置项）
    """
    raw = (settings.rabbitmq_host or "").strip()
    if raw.startswith(("amqp://", "amqps://")):
        u = urlparse(raw)
        return (
            u.hostname or "",
            u.port or settings.rabbitmq_port,
            unquote(u.path.lstrip("/")) or settings.rabbitmq_vhost,
            unquote(u.username) if u.username else settings.rabbitmq_user,
            unquote(u.password) if u.password else settings.rabbitmq_password,
        )
    return (raw, settings.rabbitmq_port, settings.rabbitmq_vhost,
            settings.rabbitmq_user, settings.rabbitmq_password)


def _rabbit_params():
    """生产端与消费端共用的 pika 连接参数（pika 在这里才 lazy import）。"""
    import pika

    host, port, vhost, user, password = _rabbit_target()
    return pika.ConnectionParameters(
        host=host,
        port=port,
        virtual_host=vhost,
        credentials=pika.PlainCredentials(user, password),
        socket_timeout=3,
        blocked_connection_timeout=3,
        connection_attempts=1,
        retry_delay=0,
        heartbeat=30,
    )


def endpoint_of(queue: str) -> str:
    """给看板展示的接入点（只显示 host:port，绝不显示账号密码）。"""
    if queue == "rabbitmq":
        host, port, *_ = _rabbit_target()
        return f"{host}:{port}" if host else ""
    if queue == "kafka":
        return ",".join(_kafka_brokers())
    return _rocketmq_endpoints()


# ---------------- 生产端 ----------------

def send_cloud(queue: str, payload: dict) -> str:
    """把一条演示事件发到云队列，返回路由信息（routing key / offset / messageId）。"""
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    if queue == "rabbitmq":
        import pika

        params = _rabbit_params()
        with pika.BlockingConnection(params) as conn:
            ch = conn.channel()
            if settings.rabbitmq_auto_declare:  # Serverless 版禁止客户端声明时，改为控制台手动建好后关掉
                ch.exchange_declare(exchange=settings.rabbitmq_exchange, exchange_type="topic", durable=True)
                ch.queue_declare(queue=settings.rabbitmq_queue, durable=True)
                ch.queue_bind(
                    queue=settings.rabbitmq_queue,
                    exchange=settings.rabbitmq_exchange,
                    routing_key="order.#",
                )
            ch.confirm_delivery()  # Publisher Confirm：确认 Broker 收下
            ch.basic_publish(
                exchange=settings.rabbitmq_exchange,
                routing_key=payload["event_type"],
                body=body,
                properties=pika.BasicProperties(delivery_mode=2, content_type="application/json"),
            )
        return f"key={payload['event_type']}"

    if queue == "kafka":
        from kafka import KafkaProducer

        kwargs = {
            "bootstrap_servers": _kafka_brokers(),
            "retries": 1,
            "request_timeout_ms": 4000,
        }
        # KafkaProducer 支持 max_block_ms，KafkaConsumer 不支持；误传给不认识它的
        # 客户端会抛 KafkaConfigurationError: Unrecognized configs: {max_block_ms}。
        if "max_block_ms" in (getattr(KafkaProducer, "DEFAULT_CONFIG", None) or {}):
            kwargs["max_block_ms"] = 3000
        if settings.kafka_security_protocol.upper().startswith("SASL"):
            kwargs.update({
                "security_protocol": settings.kafka_security_protocol,
                "sasl_mechanism": settings.kafka_sasl_mechanism,
                "sasl_plain_username": settings.kafka_sasl_user,
                "sasl_plain_password": settings.kafka_sasl_password,
            })
        producer = KafkaProducer(**_compat_kwargs(KafkaProducer, kwargs))
        try:
            meta = producer.send(
                settings.kafka_topic,
                key=str(payload["order_id"]).encode("utf-8"),  # 同订单同分区，演示分区内有序
                value=body,
            ).get(timeout=5)
            return f"p{meta.partition}:{meta.offset}"
        finally:
            producer.close()

    from rocketmq import ClientConfiguration, Credentials, Message, Producer

    creds = (Credentials(settings.rocketmq_access_key, settings.rocketmq_secret_key)
             if settings.rocketmq_access_key and settings.rocketmq_secret_key else Credentials())
    cfg = ClientConfiguration(_rocketmq_endpoints(), creds)
    producer = Producer(cfg, (settings.rocketmq_topic,))
    producer.startup()
    try:
        msg = Message()
        msg.topic = settings.rocketmq_topic
        msg.body = body
        msg.tag = payload["event_type"]
        msg.keys = str(payload["order_id"])
        if payload.get("visible_at", 0) > time.time():
            msg.delivery_timestamp = int(payload["visible_at"])  # 5.x 任意精度定时消息
        receipt = producer.send(msg)
        return f"id={getattr(receipt, 'message_id', '-')}"
    finally:
        producer.shutdown()


# ---------------- 消费端 ----------------

def build_client(queue: str):
    """建立一条持久消费连接（每个队列一个消费者线程独占）。"""
    if queue == "rabbitmq":
        import pika

        params = _rabbit_params()
        conn = pika.BlockingConnection(params)
        ch = conn.channel()
        if settings.rabbitmq_auto_declare:
            ch.exchange_declare(exchange=settings.rabbitmq_exchange, exchange_type="topic", durable=True)
            ch.queue_declare(queue=settings.rabbitmq_queue, durable=True)
            ch.queue_bind(queue=settings.rabbitmq_queue, exchange=settings.rabbitmq_exchange, routing_key="order.#")
        ch.basic_qos(prefetch_count=16)
        return (conn, ch)

    if queue == "kafka":
        from kafka import KafkaConsumer

        kwargs = {
            "bootstrap_servers": _kafka_brokers(),
            "group_id": settings.kafka_group,
            "auto_offset_reset": "earliest",
            "enable_auto_commit": False,  # 处理完再手动提交 offset
            "request_timeout_ms": 5000,
        }
        # KafkaConsumer 没有 max_block_ms（见上方 Producer 处说明），按实际版本决定是否传
        if "max_block_ms" in (getattr(KafkaConsumer, "DEFAULT_CONFIG", None) or {}):
            kwargs["max_block_ms"] = 3000
        if settings.kafka_security_protocol.upper().startswith("SASL"):
            kwargs.update({
                "security_protocol": settings.kafka_security_protocol,
                "sasl_mechanism": settings.kafka_sasl_mechanism,
                "sasl_plain_username": settings.kafka_sasl_user,
                "sasl_plain_password": settings.kafka_sasl_password,
            })
        return KafkaConsumer(settings.kafka_topic, **_compat_kwargs(KafkaConsumer, kwargs))

    from rocketmq import ClientConfiguration, Credentials, SimpleConsumer

    creds = (Credentials(settings.rocketmq_access_key, settings.rocketmq_secret_key)
             if settings.rocketmq_access_key and settings.rocketmq_secret_key else Credentials())
    cfg = ClientConfiguration(_rocketmq_endpoints(), creds)
    consumer = SimpleConsumer(cfg, settings.rocketmq_group)
    consumer.startup()
    consumer.subscribe(settings.rocketmq_topic)
    return consumer


def fetch_cloud(queue: str, client, limit: int = 32) -> list[tuple[dict, str, Callable[[], None]]]:
    """拉一批云消息，返回 (事件体, 路由信息, ack 回调)。没有消息返回空列表。"""
    out: list[tuple[dict, str, Callable[[], None]]] = []

    if queue == "rabbitmq":
        _, ch = client
        for _ in range(limit):
            method, _props, body = ch.basic_get(queue=settings.rabbitmq_queue, auto_ack=False)
            if method is None:
                break
            try:
                payload = json.loads(body)
            except Exception:  # noqa: BLE001 毒消息直接确认丢弃，不阻塞演示
                ch.basic_ack(method.delivery_tag)
                continue
            out.append((payload, f"key={method.routing_key}",
                        lambda c=ch, m=method: c.basic_ack(m.delivery_tag)))
        return out

    if queue == "kafka":
        batches = client.poll(timeout_ms=800, max_records=limit)
        for records in batches.values():
            for record in records:
                try:
                    payload = json.loads(record.value)
                except Exception:  # noqa: BLE001
                    continue
                out.append((payload, f"p{record.partition}:{record.offset}",
                            lambda c=client: c.commit()))
        return out

    for msg in client.receive(limit, 5) or []:
        try:
            payload = json.loads(msg.body)
        except Exception:  # noqa: BLE001
            continue
        out.append((payload, f"id={getattr(msg, 'message_id', '-')}",
                    lambda c=client, m=msg: c.ack(m)))
    return out


def close_client(queue: str, client) -> None:
    if client is None:
        return
    try:
        if queue == "rabbitmq":
            client[0].close()
        elif queue == "kafka":
            client.close()
        else:
            client.shutdown()
    except Exception:  # noqa: BLE001 关闭失败不阻断重连
        logger.debug("%s 云客户端关闭异常", queue)
