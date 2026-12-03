---
title: "01 · 环境搭建与第一个队列：从 Hello World 到工作队列"
description: "RabbitMQ 从零开始：5 分钟搭好环境、管理界面导览、pika 收发第一条消息、工作队列公平分发、消息持久化。每一步都配可跑代码与练习。"
category: mq
series: rabbitmq-zero-to-hero
seriesOrder: 1
tags: ["RabbitMQ", "消息队列", "pika", "Python", "Docker", "入门"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文用 `examples/mq/docker-compose.yml` 起本地 RabbitMQ、pika 直连 `guest/guest`，出自独立教学项目 `fullstack-cluster-tutorial`，本站并未原样复刻这套本地环境。本站 RabbitMQ 演示接入的是腾讯云 TDMQ RabbitMQ Serverless，同地域同 VPC 内网走 AMQP，只用账号密码、无需 AK/SK，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 本系列共 4 章：① 环境与第一个队列 → ② 交换机与路由 → ③ 可靠性三板斧 → ④ 延迟队列/仲裁队列/生产清单。配套代码 `examples/mq/rabbitmq_exercises.py`，一个文件覆盖全部章节的练习。

## 0. 你将学会什么

学完本章，你能独立完成：用 Docker 拉起 RabbitMQ 并在管理界面看懂四大页签；用 Python 收发第一条消息；用两个消费者搭出「工作队列」并理解公平分发；知道 `durable`、`delivery_mode`、`auto_ack` 三个参数为什么重要。

前置条件：装好 Docker 与 Python 3.9+，其他什么都不用装。

## 1. RabbitMQ 是什么（30 秒版）

RabbitMQ = 用 Erlang 写的「邮局」。生产者把信交给**交换机（Exchange，前台分拣员）**，分拣员按规则投进**队列（Queue，格子架）**，消费者从格子取信并**签收（Ack，回执）**。它是三大 MQ 中功能最全、路由最强、单机吞吐最低（万级/秒）的一位，最适合业务系统解耦（发邮件、发短信、记积分）。

概念细节与三款对比见[《消息队列三驾马车·0基础》](/posts/mq/mq-101-rabbitmq-kafka-rocketmq)，本系列专注动手。

## 2. 5 分钟搭好环境

本项目仓库自带一键环境（`examples/mq/docker-compose.yml`，同时含 Kafka/RocketMQ，本章只用到 rabbitmq 这一个服务）：

```bash
docker compose -f examples/mq/docker-compose.yml up -d rabbitmq
docker compose -f examples/mq/docker-compose.yml ps rabbitmq   # 等 healthy
pip install pika
```

打开管理界面 `http://localhost:15672`（账号密码 `guest/guest`），重点认识 4 个页签：

| 页签 | 看什么 | 什么时候有用 |
| --- | --- | --- |
| **Overview** | 总吞吐曲线、队列总数 | 判断整体负载 |
| **Connections/Channels** | 谁连着 | 排查「连接数暴涨」 |
| **Exchanges** | 所有交换机及类型 | 验证路由拓扑 |
| **Queues** | Ready / Unacked 数、消费速率 | **排障第一现场**：消息堆积？没人 Ack？ |

## 3. Hello World：第一条消息

最简模型：用「默认交换机」（名字为空字符串，routing key = 队列名，直接投递，不经过分拣）收发。

完整代码在 `examples/mq/rabbitmq_exercises.py`，核心逻辑：

```python
import pika, json, time

def connect():
    return pika.BlockingConnection(pika.ConnectionParameters(
        host="localhost", port=5672,
        credentials=pika.PlainCredentials("guest", "guest")))

# 生产者：声明队列 → 发送
with connect() as conn:
    ch = conn.channel()
    ch.queue_declare(queue="hello", durable=True)        # durable=True：队列定义持久化
    ch.basic_publish(
        exchange="",                                     # 默认交换机：routing_key 即队列名
        routing_key="hello",
        body=json.dumps({"hello": "world"}).encode(),
        properties=pika.BasicProperties(delivery_mode=2)  # 2 = 消息本体持久化
    )

# 消费者：声明同一个队列 → 回调处理 → 手动 Ack
with connect() as conn:
    ch = conn.channel()
    ch.queue_declare(queue="hello", durable=True)

    def on_msg(ch_, method, props, body):
        print(f"[收到] {body.decode()}")
        ch_.basic_ack(method.delivery_tag)               # 处理完才签收，MQ 收到回执才删消息

    ch.basic_qos(prefetch_count=1)                       # 一次最多派 1 条未确认消息
    ch.basic_consume("hello", on_msg, auto_ack=False)    # 关闭自动确认
    ch.start_consuming()
```

跑起来（**开两个终端**，先消费后生产）：

```bash
# 终端 A（消费者，阻塞等待）
python examples/mq/rabbitmq_exercises.py hello --mode c
# 终端 B（生产者）
python examples/mq/rabbitmq_exercises.py hello --mode p
```

**边跑边观察**：切到管理界面 Queues 页 → 点 `hello` → Get Messages。消费前能看到 Ready=1，Ack 后变 0——消息真的被「拿走了」。

## 4. 工作队列：让多个消费者分摊任务

一个队列、多个消费者，MQ 自动把消息轮流派给它们——这就是**工作队列**，最朴素的横向扩展。分两种派发策略：

| 策略 | 行为 | 问题 |
| --- | --- | --- |
| **轮询分发**（默认） | 消息平均分给每个消费者，不管谁忙 | 慢的消费者积压，快的闲置 |
| **公平分发**（`prefetch_count=1`） | 每人手里最多 1 条未确认消息，干完才领下一条 | 能者多劳，推荐 |

实验：`worker` 子命令快速塞 20 条任务，开两个终端当消费者，其中一个 `--slow 2` 模拟慢worker：

```bash
python examples/mq/rabbitmq_exercises.py worker --mode p          # 塞 20 条
python examples/mq/rabbitmq_exercises.py worker --mode c          # 快 worker
python examples/mq/rabbitmq_exercises.py worker --mode c --slow 2 # 慢 worker
```

**你会看到**：快 worker 分到绝大多数任务，慢 worker 只拿到它处理完的那几条——公平分发生效。把代码里 `ch.basic_qos(prefetch_count=1)` 注释掉重跑，就变回轮询平均分（慢 worker 手里攒一堆 Unacked）。

## 5. 持久化：重启不丢消息

RabbitMQ 重启后内存里的消息会消失，持久化要**三层同时做**，缺一层就白干：

| 层 | 参数 | 作用 |
| --- | --- | --- |
| 交换机 | `exchange_declare(durable=True)` | 定义不丢 |
| 队列 | `queue_declare(durable=True)` | 定义不丢 |
| 消息 | `delivery_mode=2` | 内容落盘不丢 |

:::callout{type="warning" title="常见报错：PRECONDITION_FAILED"}
对**同名**队列第二次 `queue_declare` 时参数和第一次不一致（比如先建了非持久化又建持久化），RabbitMQ 会直接断开连接。改参数前先删旧队列（管理界面 Delete），或换个名字。
:::

## 6. 新手最容易踩的 4 个坑

1. **`auto_ack=True` 丢消息**：消息一到就被确认，消费者处理到一半崩溃，这条消息永久丢失。生产环境一律 `auto_ack=False` + 处理完手动 Ack。
2. **guest/guest 只能本机连**：远程连接需要新建用户并授权（管理界面 Admin 页或 `rabbitmqctl`），实验阶段用 Docker 映射本机端口没这个问题。
3. **忘了 `prefetch_count`**：消费者默认无限接消息，处理慢时 Unacked 无限堆积，消费者内存爆掉。
4. **队列参数漂移**：代码里改了 `durable`/`arguments` 却没删旧队列，重启就报 PRECONDITION_FAILED。

## 7. 本章练习

1. 在管理界面手动完成「建队列 → 通过 Publish message 发一条 → 在消费者里收到」，全程不写代码；
2. 把 `hello` 的消费者 `basic_ack` 注释掉，发一条消息后杀掉消费者，观察 Queues 页 Unacked 数字变化，再重启消费者看消息被**重新投递**；
3. 开 3 个 worker 终端 + 1 个生产终端，观察任务分配比例；把其中 1 个 worker `Ctrl+C` 杀掉，确认它的 Unacked 消息被转派给其他 worker；
4. 发一条 `delivery_mode=1`（不持久化）的消息，`docker compose -f examples/mq/docker-compose.yml restart rabbitmq`，对比 durable 消息是否幸存；
5. 思考题：为什么「队列持久化 + 消息持久化」缺一不可？只做队列 durable、消息 delivery_mode=1，重启后队列和消息各是什么状态？

下一章：[《02 · 交换机与路由》](/posts/mq/rabbitmq-02-exchange-routing)——让邮局替你分拣。
