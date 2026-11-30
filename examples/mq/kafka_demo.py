"""Kafka 实例：订单事件流水账 + Consumer Group + 手动提交 offset。

场景：把 10 条订单事件写进「账本」order-events；
同一 key 的消息必进同一 partition，因此一个用户的事件天然有序。
运行：
  python kafka_demo.py produce
  python kafka_demo.py consume --group mail-group      # 第一个消费者组：全量读
  python kafka_demo.py consume --group audit-group     # 另一个组：同样全量读，互不影响
  python kafka_demo.py consume --group mail-group      # 同组再读：从上次书签继续
"""

import argparse
import json
import sys
import time

from kafka import KafkaConsumer, KafkaProducer
from kafka.errors import NoBrokersAvailable

TOPIC = "order-events"
BOOTSTRAP = "localhost:9092"


def produce():
    producer = KafkaProducer(
        bootstrap_servers=BOOTSTRAP,
        value_serializer=lambda v: json.dumps(v, ensure_ascii=False).encode("utf-8"),
        key_serializer=lambda k: k.encode("utf-8"),
    )
    for i in range(10):
        event = {"order_id": f"100{i}", "event": "created" if i % 2 == 0 else "paid", "seq": i}
        # key 决定分区：同一个用户的事件永远落在同一页账本上（分区内有序）
        future = producer.send(TOPIC, key="user-42", value=event)
        meta = future.get(timeout=10)
        print(f"[写账] partition={meta.partition} offset={meta.offset} {event}")
    producer.flush()
    print("10 条记录已追加到账本末尾，注意：Kafka 不会因为被读走就删除记录。")


def consume(group: str):
    consumer = KafkaConsumer(
        TOPIC,
        bootstrap_servers=BOOTSTRAP,
        group_id=group,
        auto_offset_reset="earliest",   # 新组从第一页开始读；改 latest 只读新消息
        enable_auto_commit=False,       # 业务处理完再提交书签，防止丢消息
        value_deserializer=lambda b: json.loads(b.decode("utf-8")),
        consumer_timeout_ms=5000,       # 5 秒没新消息就退出，方便教学演示
    )
    print(f"[读账] 消费者组={group} 分区={list(consumer.assignment())}")
    try:
        for record in consumer:
            print(f"[处理] partition={record.partition} offset={record.offset} "
                  f"key={record.key} value={record.value}")
            time.sleep(0.2)
            consumer.commit()           # 手动推进 offset（书签）
            print(f"[书签] {group} 提交到 offset={record.offset + 1}")
    finally:
        consumer.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Kafka 分区/offset/消费者组演示")
    parser.add_argument("mode", choices=["produce", "consume"])
    parser.add_argument("--group", default="mail-group")
    args = parser.parse_args()
    try:
        (produce if args.mode == "produce" else lambda: consume(args.group))()
    except NoBrokersAvailable:
        sys.exit("连不上 Kafka：先执行 docker compose -f examples/mq/docker-compose.yml up -d kafka")
