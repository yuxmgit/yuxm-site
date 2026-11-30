"""RocketMQ 5.x 实例：普通消息 + 原生定时/延迟消息 + SimpleConsumer 手动 Ack。

场景：订单创建后发一条「30 分钟未支付自动关闭」的定时消息。
运行前需先建 Topic 与消费组（一次性）：
  docker exec mq-lab-broker sh mqadmin updatetopic -t order-topic -c DefaultCluster -n mq-lab-namesrv:9876
  docker exec mq-lab-broker sh mqadmin updateSubGroup -g order-group -c DefaultCluster -n mq-lab-namesrv:9876
运行：
  python rocketmq_demo.py produce
  python rocketmq_demo.py delay            # 10 秒后才可见，体会原生延迟消息
  python rocketmq_demo.py consume
"""

import argparse
import sys
import time

from rocketmq import ClientConfiguration, Credentials, Message, Producer, SimpleConsumer

ENDPOINTS = "localhost:8081"   # gRPC Proxy 端口，见 docker-compose.yml 的 proxy 服务
TOPIC = "order-topic"
GROUP = "order-group"


def config():
    # 本地环境无 ACL，Credentials 传空即可；云上换成 Credentials("ak", "sk")
    return ClientConfiguration(ENDPOINTS, Credentials())


def build_message(body: str, tag: str = "order-event"):
    msg = Message()
    msg.topic = TOPIC
    msg.body = body.encode("utf-8")
    msg.tag = tag
    msg.keys = "order-1001"
    return msg


def produce():
    producer = Producer(config(), (TOPIC,))
    producer.startup()
    try:
        msg = build_message("订单 1001 已创建")
        res = producer.send(msg)
        print(f"[寄件] 普通消息发送成功: {res}")
    finally:
        producer.shutdown()


def delay():
    producer = Producer(config(), (TOPIC,))
    producer.startup()
    try:
        msg = build_message("订单 1001 十分钟未支付，请检查并关闭", tag="order-timeout")
        # 5.x 支持任意精度定时消息：设定一个未来的投递时间戳（秒）
        msg.delivery_timestamp = int(time.time()) + 10
        print(f"[寄件] 定时消息已发出，投递时间={time.strftime('%H:%M:%S', time.localtime(msg.delivery_timestamp))}")
        print("现在开另一个终端跑 consume，观察它 10 秒后才出现")
        res = producer.send(msg)
        print(f"[寄件] 定时消息发送成功: {res}")
    finally:
        producer.shutdown()


def consume():
    consumer = SimpleConsumer(config(), GROUP)
    consumer.startup()
    try:
        consumer.subscribe(TOPIC)
        print(f"[收件] 消费组={GROUP} 订阅={TOPIC}（Ctrl+C 退出）")
        while True:
            # 长轮询：一次最多 32 条，取走后 15 秒内对其他消费者不可见
            messages = consumer.receive(32, 15)
            if messages:
                for msg in messages:
                    print(f"[处理] messageId={msg.message_id} body={msg.body.decode('utf-8', 'replace')}")
                    consumer.ack(msg)
                    print("[回执] 已 Ack")
    except KeyboardInterrupt:
        print("收件人下班")
    finally:
        consumer.shutdown()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="RocketMQ 5.x 普通/定时消息演示")
    parser.add_argument("mode", choices=["produce", "delay", "consume"])
    args = parser.parse_args()
    try:
        {"produce": produce, "delay": delay, "consume": consume}[args.mode]()
    except ImportError:
        sys.exit("缺少依赖：pip install rocketmq-python-client==5.0.6")
    except Exception as e:
        sys.exit(f"运行失败：{e}\n确认已 up -d 并建好 Topic/消费组（见文件顶部注释）")
