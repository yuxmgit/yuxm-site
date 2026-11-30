"""RabbitMQ 实例：订单事件按路由键分发 + 手动 Ack。

场景：用户下单后产生 3 个事件，邮局（topic exchange）按 routing key 分拣：
  order.created -> mail.queue / points.queue / audit.queue
  order.paid    -> audit.queue
运行：
  python rabbitmq_demo.py produce
  python rabbitmq_demo.py consume --queue mail.queue
  python rabbitmq_demo.py consume --queue audit.queue
"""

import argparse
import json
import sys
import time

import pika

EXCHANGE = "order.exchange"
BINDINGS = {
    "mail.queue": "order.created",   # 只有「下单」才发欢迎邮件
    "points.queue": "order.created", # 只有「下单」才送积分
    "audit.queue": "order.#",        # 审计台收全部订单事件（# 是通配符）
}
EVENTS = [
    ("order.created", {"order_id": "1001", "amount": 99.0, "event": "created"}),
    ("order.paid", {"order_id": "1001", "amount": 99.0, "event": "paid"}),
    ("order.created", {"order_id": "1002", "amount": 258.0, "event": "created"}),
]


def connect():
    return pika.BlockingConnection(
        pika.ConnectionParameters(host="localhost", port=5672,
                                  credentials=pika.PlainCredentials("guest", "guest"))
    )


def declare_topology(channel):
    # topic 交换机：routing key 支持 *（一个单词）与 #（任意多个单词）
    channel.exchange_declare(exchange=EXCHANGE, exchange_type="topic", durable=True)
    for queue, key in BINDINGS.items():
        channel.queue_declare(queue=queue, durable=True)
        channel.queue_bind(exchange=EXCHANGE, queue=queue, routing_key=key)


def produce():
    with connect() as conn:
        channel = conn.channel()
        declare_topology(channel)
        for routing_key, payload in EVENTS:
            channel.basic_publish(
                exchange=EXCHANGE,
                routing_key=routing_key,
                body=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                properties=pika.BasicProperties(delivery_mode=2),  # 2 = 消息持久化
            )
            print(f"[寄件] {routing_key} -> {payload}")
        print("3 条消息已交给邮局。去 http://localhost:15672 的 Queues 页看各队列堆积数。")


def consume(queue: str):
    with connect() as conn:
        channel = conn.channel()
        declare_topology(channel)
        print(f"[收件] 监听 {queue}（Ctrl+C 退出）")

        # auto_ack=False：处理完手动回执；中途挂掉消息会被重新投递给别人
        def on_message(ch, method, properties, body):
            payload = json.loads(body)
            print(f"[处理] routing_key={method.routing_key} 消息={payload}")
            time.sleep(0.3)  # 假装在处理业务：发邮件 / 加积分
            ch.basic_ack(delivery_tag=method.delivery_tag)
            print("[回执] 已 Ack，邮局可以把这条从格子里删了")

        channel.basic_qos(prefetch_count=1)  # 一次只派一条，能者多劳
        channel.basic_consume(queue=queue, on_message_callback=on_message, auto_ack=False)
        try:
            channel.start_consuming()
        except KeyboardInterrupt:
            channel.stop_consuming()
            print("收件人下班")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="RabbitMQ 路由与 Ack 演示")
    parser.add_argument("mode", choices=["produce", "consume"])
    parser.add_argument("--queue", default="mail.queue", choices=list(BINDINGS))
    args = parser.parse_args()
    try:
        (produce if args.mode == "produce" else lambda: consume(args.queue))()
    except pika.exceptions.AMQPConnectionError:
        sys.exit("连不上 RabbitMQ：先执行 docker compose -f examples/mq/docker-compose.yml up -d rabbitmq")
