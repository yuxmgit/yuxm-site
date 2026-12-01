#!/usr/bin/env python3
"""RocketMQ 从零到精通 · 全系列练习代码（一个文件，按子命令分步）。

前置：docker compose -f examples/mq/docker-compose.yml up -d namesrv broker proxy
依赖：pip install rocketmq-python-client
用法：python examples/mq/rocketmq_exercises.py <子命令> [参数]

子命令与对应章节：
  produce   第 1/2 章  发普通消息（Tag 区分事件类型）
  delay     第 2 章    定时消息：--seconds 秒后才可见（订单超时关闭）
  consume   第 1/3 章  SimpleConsumer 长轮询消费 + 手动 Ack
  retry     第 3 章    消费失败不 Ack：观察重投（不可见时间到期后重新出现）

说明：RocketMQ 5.x Python 客户端走 gRPC Proxy（endpoints=localhost:8081）。
顺序消息与事务消息的官方完整实现在 Java 客户端，Python 端以概念+伪代码为主（见教程）。
"""
import argparse
import time

from rocketmq import ClientConfiguration, Credentials, Message, Producer, SimpleConsumer

ENDPOINTS = "localhost:8081"
TOPIC = "exercises-topic"
GROUP = "exercises-group"


def config():
    return ClientConfiguration(ENDPOINTS, Credentials())  # 本地实验无 ACL


def make_producer():
    p = Producer(config(), (TOPIC,))
    p.startup()
    return p


def make_message(body, tag):
    msg = Message()
    msg.topic = TOPIC
    msg.body = body.encode("utf-8")
    msg.tag = tag
    msg.keys = "order-1001"
    return msg


# ---------- 第 1/2 章：普通消息 ----------
def produce(tag="order-created", count=3):
    p = make_producer()
    try:
        for i in range(count):
            receipt = p.send(make_message(f"订单事件 {i}", tag))
            print(f"[发送] messageId={receipt.message_id} status={receipt.status}")
    finally:
        p.shutdown()


# ---------- 第 2 章：定时消息 ----------
def delay_produce(seconds=10):
    p = make_producer()
    try:
        msg = make_message(f"订单 1001 {seconds} 秒未支付，请关闭", "order-timeout")
        msg.delivery_timestamp = int(time.time()) + seconds   # 5.x：任意精度定时
        p.send(msg)
        print(f"[下单] {time.strftime('%H:%M:%S')} 发出，{seconds} 秒后才对消费者可见")
    finally:
        p.shutdown()


# ---------- 第 1/3 章：消费 + 手动 Ack ----------
def consume():
    c = SimpleConsumer(config(), GROUP)
    c.startup()
    try:
        c.subscribe(TOPIC)                       # 订阅全部 Tag；要过滤可传 "order-timeout || order-created"
        print("[等待] 长轮询消费中，Ctrl+C 退出")
        while True:
            messages = c.receive(32, 15)         # 最多 32 条；15 秒不可见时间
            for m in messages or []:
                print(f"[处理] id={m.message_id} tag={m.tag} body={m.body.decode()}")
                c.ack(m)                         # 处理完才签收
                print("[回执] Ack 完成")
    finally:
        c.shutdown()


# ---------- 第 3 章：消费失败 → 观察重投 ----------
def retry_demo():
    """收到消息只打印不 Ack：不可见时间（15 秒）到期后消息会重新出现。"""
    c = SimpleConsumer(config(), GROUP)
    c.startup()
    try:
        c.subscribe(TOPIC)
        seen = set()
        while True:
            for m in c.receive(32, 15) or []:
                if m.message_id in seen:
                    print(f"[重投!] {m.message_id} 第 2 次出现 —— 上一轮没 Ack")
                else:
                    seen.add(m.message_id)
                    print(f"[假装失败] 收到 {m.message_id} 但故意不 Ack")
    finally:
        c.shutdown()


COMMANDS = {
    "produce": lambda a: produce(a.tag, a.count),
    "delay": lambda a: delay_produce(a.seconds),
    "consume": lambda a: consume(),
    "retry": lambda a: retry_demo(),
}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("command", choices=COMMANDS)
    ap.add_argument("--tag", default="order-created")
    ap.add_argument("--count", type=int, default=3)
    ap.add_argument("--seconds", type=int, default=10)
    args = ap.parse_args()
    COMMANDS[args.command](args)
