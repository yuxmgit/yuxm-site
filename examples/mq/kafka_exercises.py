#!/usr/bin/env python3
"""Kafka 从零到精通 · 全系列练习代码（一个文件，按子命令分步）。

前置：docker compose -f examples/mq/docker-compose.yml up -d kafka
依赖：pip install kafka-python
用法：python examples/mq/kafka_exercises.py <子命令> [参数]

子命令与对应章节：
  produce        第 1/2 章  发消息：--key 指定键观察分区路由
  consume        第 1/3 章  消费：手动提交 offset，--group 指定消费组
  commit-first   第 3 章    先提交后处理（at-most-once，可能丢）实验
  seek           第 3 章    offset 回放：--rewind N 倒带 N 条
  lag            第 4 章    查看消费组堆积（lag）
"""
import argparse
import json
import time

from kafka import KafkaConsumer, KafkaProducer

BOOTSTRAP = "localhost:9092"
TOPIC = "exercises-topic"


def make_producer():
    return KafkaProducer(
        bootstrap_servers=BOOTSTRAP,
        value_serializer=lambda v: json.dumps(v, ensure_ascii=False).encode(),
        key_serializer=lambda k: k.encode() if k else None)


# ---------- 第 1/2 章：生产 ----------
def produce(count=10, key=None):
    """--key 有值：同 key 进同一分区（分区内有序）；无 key：粘性分区轮换。"""
    p = make_producer()
    try:
        for i in range(count):
            event = {"seq": i, "ts": time.time()}
            meta = p.send(TOPIC, key=key, value=event).get(timeout=10)
            print(f"[发送] partition={meta.partition} offset={meta.offset} {event}")
        p.flush()
    finally:
        p.close()


# ---------- 第 1/3 章：消费（先处理后提交 = At Least Once） ----------
def consume(group="demo-group", rewind=False):
    consumer = KafkaConsumer(
        TOPIC,
        bootstrap_servers=BOOTSTRAP,
        group_id=group,
        auto_offset_reset="earliest" if rewind else "latest",
        enable_auto_commit=False,                     # 手动提交，处理完才推进书签
        value_deserializer=lambda b: json.loads(b.decode()),
        consumer_timeout_ms=8000)
    try:
        for record in consumer:
            print(f"[处理] p{record.partition} offset={record.offset} {record.value}")
            time.sleep(0.2)                           # 模拟业务耗时（此处若崩溃，重启会重投）
            consumer.commit()                         # 处理完再提交
            print(f"[提交] {group} 书签推进到 {record.offset + 1}")
    finally:
        consumer.close()


# ---------- 第 3 章：先提交后处理（At Most Once，可能丢） ----------
def commit_first(group="at-most-once"):
    consumer = KafkaConsumer(
        TOPIC, bootstrap_servers=BOOTSTRAP, group_id=group,
        auto_offset_reset="earliest", enable_auto_commit=False,
        value_deserializer=lambda b: json.loads(b.decode()),
        consumer_timeout_ms=8000)
    try:
        for record in consumer:
            consumer.commit()                         # 先推进书签
            print(f"[先提交] p{record.partition} offset={record.offset}")
            print("模拟处理时崩溃 → 这条消息不会再被投递（丢了）。Ctrl+C 退出。")
            time.sleep(60)
    finally:
        consumer.close()


# ---------- 第 3 章：offset 回放 ----------
def seek(rewind=5):
    """把书签往回拨 N 条，重放一遍（前提：消息还在保留期内，没被清理）。"""
    consumer = KafkaConsumer(
        TOPIC, bootstrap_servers=BOOTSTRAP, group_id="replay-group",
        auto_offset_reset="earliest", enable_auto_commit=False,
        value_deserializer=lambda b: json.loads(b.decode()),
        consumer_timeout_ms=8000)
    try:
        consumer.poll(timeout_ms=2000)
        for tp in consumer.assignment():
            pos = consumer.position(tp)
            target = max(0, pos - rewind)
            consumer.seek(tp, target)                 # 倒带 N 条
            print(f"[回放] p{tp.partition} 从 offset {target} 重新读")
        for r in consumer:
            print(f"[重读] p{r.partition} offset={r.offset} {r.value}")
    finally:
        consumer.close()


# ---------- 第 4 章：查看堆积 ----------
def lag(group="demo-group"):
    consumer = KafkaConsumer(bootstrap_servers=BOOTSTRAP, group_id=group)
    try:
        consumer.poll(timeout_ms=2000)
        for tp in consumer.assignment():
            end = consumer.end_offsets([tp])[tp]
            print(f"p{tp.partition}: 已消费到 {consumer.position(tp)}，日志末端 {end.offset if hasattr(end, 'offset') else end}，lag={int(end) - consumer.position(tp)}")
    finally:
        consumer.close()


COMMANDS = {
    "produce": lambda a: produce(a.count, a.key),
    "consume": lambda a: consume(a.group, a.beginning),
    "commit-first": lambda a: commit_first(),
    "seek": lambda a: seek(a.rewind),
    "lag": lambda a: lag(a.group),
}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("command", choices=COMMANDS)
    ap.add_argument("--count", type=int, default=10)
    ap.add_argument("--key", default=None, help="消息键：同 key 必进同一分区")
    ap.add_argument("--group", default="demo-group")
    ap.add_argument("--beginning", action="store_true", help="新组从头读（earliest）")
    ap.add_argument("--rewind", type=int, default=5, help="回放条数")
    args = ap.parse_args()
    COMMANDS[args.command](args)
