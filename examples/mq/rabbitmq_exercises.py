#!/usr/bin/env python3
"""RabbitMQ 从零到精通 · 全系列练习代码（一个文件，按子命令分步）。

前置：docker compose -f examples/mq/docker-compose.yml up -d rabbitmq
依赖：pip install pika
用法：python examples/mq/rabbitmq_exercises.py <子命令> [参数]

子命令与对应章节：
  hello      第 1 章  最简单的 Hello World（默认交换机）
  worker     第 1 章  工作队列：公平分发（prefetch=1）vs 轮询
  route      第 2 章  Direct 交换机：按 severity 精确路由日志
  topic      第 2 章  Topic 交换机：通配符路由
  fanout     第 2 章  Fanout 交换机：广播
  dlx        第 3 章  死信队列：被拒绝/过期的消息去哪了
  confirm    第 3 章  Publisher Confirm：生产者收到 Broker 回执
  delay      第 4 章  延迟队列：TTL + 死信 实现订单超时关闭
"""
import argparse
import json
import sys
import time

import pika

HOST, PORT, USER, PWD = "localhost", 5672, "guest", "guest"


def connect():
    return pika.BlockingConnection(pika.ConnectionParameters(
        host=HOST, port=PORT, credentials=pika.PlainCredentials(USER, PWD)))


# ---------- 第 1 章：Hello World ----------
def hello_produce():
    with connect() as conn:
        ch = conn.channel()
        ch.queue_declare(queue="hello", durable=True)
        msg = json.dumps({"hello": "world", "ts": time.time()})
        ch.basic_publish(exchange="", routing_key="hello",
                         body=msg.encode(), properties=pika.BasicProperties(delivery_mode=2))
        print(f"[发送] {msg}")


def hello_consume():
    with connect() as conn:
        ch = conn.channel()
        ch.queue_declare(queue="hello", durable=True)

        def on_msg(ch_, method, props, body):
            print(f"[收到] {body.decode()}")
            time.sleep(0.2)
            ch_.basic_ack(method.delivery_tag)          # 手动 Ack，处理完才允许删
            print("[回执] Ack 完成")

        ch.basic_qos(prefetch_count=1)
        ch.basic_consume("hello", on_msg, auto_ack=False)
        print("[等待] Ctrl+C 退出")
        ch.start_consuming()


# ---------- 第 1 章：工作队列（能者多劳） ----------
def worker(role, slow):
    """consume 模式：prefetch=1 公平分发；produce 模式：快速塞 20 条任务。"""
    with connect() as conn:
        ch = conn.channel()
        ch.queue_declare(queue="task-queue", durable=True)
        if role == "produce":
            for i in range(20):
                ch.basic_publish("", "task-queue", f"任务-{i}".encode(),
                                 properties=pika.BasicProperties(delivery_mode=2))
            print("[发送] 20 条任务，开两个 worker 终端观察分配")
            return

        def on_msg(ch_, method, props, body):
            print(f"[开始] {body.decode()}")
            time.sleep(slow)                            # 模拟处理耗时
            ch_.basic_ack(method.delivery_tag)
            print(f"[完成] {body.decode()} 已 Ack")

        ch.basic_qos(prefetch_count=1)                  # 公平分发：干完一条再领下一条
        ch.basic_consume("task-queue", on_msg, auto_ack=False)
        ch.start_consuming()


# ---------- 第 2 章：三种交换机 ----------
def route_emit(severity="info"):
    """Direct：日志按 severity 精确投递。"""
    with connect() as conn:
        ch = conn.channel()
        ch.exchange_declare("logs.direct", "direct", durable=True)
        for sev in ("info", "warning", "error"):
            ch.basic_publish("logs.direct", sev, f"[{sev}] 示例日志".encode())
        print(f"[发送] info/warning/error 三条，路由到 {severity} 队列")


def route_subscribe(severity):
    with connect() as conn:
        ch = conn.channel()
        ch.exchange_declare("logs.direct", "direct", durable=True)
        q = ch.queue_declare(f"log.{severity}", durable=True)
        ch.queue_bind(q.method.queue, "logs.direct", severity)

        def on_msg(ch_, m, p, b):
            print(f"[{severity}] {b.decode()}")
            ch_.basic_ack(m.delivery_tag)

        ch.basic_consume(q.method.queue, on_msg, auto_ack=False)
        ch.start_consuming()


def topic_demo(pattern):
    """Topic：* 一个词、# 零或多个词。emit 固定发三条，订阅者按 pattern 收。"""
    keys = ["order.created", "order.paid", "payment.refunded"]
    with connect() as conn:
        ch = conn.channel()
        ch.exchange_declare("events.topic", "topic", durable=True)
        q = ch.queue_declare(f"topic-{pattern.replace('.', '-')}", durable=True)
        ch.queue_bind(q.method.queue, "events.topic", pattern)

        def on_msg(ch_, m, p, b):
            print(f"[{pattern} 命中 {m.routing_key}] {b.decode()}")
            ch_.basic_ack(m.delivery_tag)

        ch.basic_consume(q.method.queue, on_msg, auto_ack=False)
        print(f"[订阅] pattern={pattern}，先在另一终端跑 topic-emit")
        ch.start_consuming()


def topic_emit():
    with connect() as conn:
        ch = conn.channel()
        ch.exchange_declare("events.topic", "topic", durable=True)
        for key in ("order.created", "order.paid", "payment.refunded"):
            ch.basic_publish("events.topic", key, f"事件 {key}".encode())
        print("[发送] order.created / order.paid / payment.refunded")


def fanout_demo(role):
    with connect() as conn:
        ch = conn.channel()
        ch.exchange_declare("broadcast.fanout", "fanout", durable=True)
        if role == "emit":
            ch.basic_publish("broadcast.fanout", "", "系统维护通知！".encode())
            print("[广播] 一条消息，所有绑定队列都会收到")
            return
        r = ch.queue_declare("", exclusive=True)        # 匿名临时队列
        ch.queue_bind(r.method.queue, "broadcast.fanout")

        def on_msg(ch_, m, p, b):
            print(f"[广播收到] {b.decode()}")
            ch_.basic_ack(m.delivery_tag)

        ch.basic_consume(r.method.queue, on_msg, auto_ack=False)
        ch.start_consuming()


# ---------- 第 3 章：可靠性 ----------
def confirm_demo():
    """Publisher Confirm：Broker 收下消息后回执，failed 回执里能拿到被丢消息。"""
    with connect() as conn:
        ch = conn.channel()
        ch.confirm_delivery()                            # 开启 confirm 模式
        ch.queue_declare("confirm-queue", durable=True)
        for i in range(5):
            ch.basic_publish("", "confirm-queue", f"可靠消息-{i}".encode(),
                             properties=pika.BasicProperties(delivery_mode=2))
        print("[发送] confirm 模式下 publish 会阻塞直到 Broker 回执，5 条全部确认")


def dlx_demo(role):
    """死信实验：业务队列绑定 DLX，消费端 basic_reject(requeue=False) → 进死信队列。"""
    args = {"x-dead-letter-exchange": "dlx.exchange",
            "x-dead-letter-routing-key": "dead"}
    with connect() as conn:
        ch = conn.channel()
        ch.exchange_declare("dlx.exchange", "direct", durable=True)
        ch.queue_declare("dead-letter-queue", durable=True)
        ch.queue_bind("dead-letter-queue", "dlx.exchange", "dead")
        ch.queue_declare("biz-queue", durable=True, arguments=args)
        if role == "produce":
            ch.basic_publish("", "biz-queue", "一条会处理失败的消息".encode())
            print("[发送] 已进 biz-queue")
            return

        def on_msg(ch_, m, p, b):
            print(f"[消费失败] {b.decode()}，执行 reject(requeue=False)")
            ch_.basic_reject(m.delivery_tag, requeue=False)   # 拒绝且不回队 → 死信

        ch.basic_consume("biz-queue", on_msg, auto_ack=False)
        ch.start_consuming()


# ---------- 第 4 章：延迟队列 ----------
def delay_produce(seconds=10):
    """发一条 TTL 消息进无消费者的缓冲队列，到期死信转投延迟队列。"""
    args = {"x-dead-letter-exchange": "delay.exchange"}
    with connect() as conn:
        ch = conn.channel()
        ch.exchange_declare("delay.exchange", "direct", durable=True)
        ch.queue_declare("order-close-queue", durable=True)      # 到期后真正消费的地方
        ch.queue_bind("order-close-queue", "delay.exchange", "order-close")
        ch.queue_declare("delay-buffer-10s", durable=True, arguments={
            **args, "x-message-ttl": seconds * 1000,
            "x-dead-letter-routing-key": "order-close"})
        ch.basic_publish("", "delay-buffer-10s",
                         f"订单 1001，{seconds} 秒未支付请关闭".encode(),
                         properties=pika.BasicProperties(delivery_mode=2))
        print(f"[下单] {time.strftime('%H:%M:%S')} 发出，{seconds} 秒后进 order-close-queue")


def delay_consume():
    with connect() as conn:
        ch = conn.channel()

        def on_msg(ch_, m, p, b):
            print(f"[关闭订单] {time.strftime('%H:%M:%S')} {b.decode()}")
            ch_.basic_ack(m.delivery_tag)

        ch.basic_consume("order-close-queue", on_msg, auto_ack=False)
        ch.start_consuming()


COMMANDS = {
    "hello": lambda a: hello_produce() if a.mode == "p" else hello_consume(),
    "worker": lambda a: worker("produce", 0) if a.mode == "p" else worker("consume", a.slow),
    "route-emit": lambda a: route_emit(),
    "route-sub": lambda a: route_subscribe(a.severity),
    "topic-emit": lambda a: topic_emit(),
    "topic-sub": lambda a: topic_demo(a.pattern),
    "fanout-emit": lambda a: fanout_demo("emit"),
    "fanout-sub": lambda a: fanout_demo("consume"),
    "confirm": lambda a: confirm_demo(),
    "dlx-produce": lambda a: dlx_demo("produce"),
    "dlx-consume": lambda a: dlx_demo("consume"),
    "delay-produce": lambda a: delay_produce(a.seconds),
    "delay-consume": lambda a: delay_consume(),
}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("command", choices=COMMANDS)
    ap.add_argument("--mode", choices=["p", "c"], default="p",
                    help="hello/worker 二选一：p=produce（发送），c=consume（消费）")
    ap.add_argument("--slow", type=float, default=0.0, help="worker 消费耗时（秒）")
    ap.add_argument("--severity", default="error", help="route-sub 订阅级别")
    ap.add_argument("--pattern", default="order.#", help="topic-sub 订阅模式")
    ap.add_argument("--seconds", type=int, default=10, help="delay-produce 延迟秒数")
    args = ap.parse_args()
    COMMANDS[args.command](args)
