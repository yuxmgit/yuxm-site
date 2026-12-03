---
title: "01 · 核心概念与环境搭建：写下第一条消息"
description: "Kafka 从零开始：日志世界观、Topic/Partition/offset/Consumer Group 图解、KRaft 单机部署、命令行初体验、Python 收发第一条消息并亲手验证分区内有序。"
category: mq
series: kafka-zero-to-hero
seriesOrder: 1
tags: ["Kafka", "消息队列", "Partition", "Consumer Group", "Python", "Docker"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文用本地 `examples/mq/docker-compose.yml` 的 KRaft 单机 Kafka + kafka-python，出自独立教学项目 `fullstack-cluster-tutorial`，本站并未原样复刻这套本地 broker。本站 Kafka 演示接入的是腾讯云 CKafka，走同地域同 VPC 内网接入点（而非教程里的本地 broker），代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 本系列共 4 章：① 概念与环境 → ② 生产者深入 → ③ 消费者与 Rebalance → ④ 顺序/Exactly-Once/堆积治理。配套代码 `examples/mq/kafka_exercises.py`。世界观铺垫见[《消息队列三驾马车·0基础》](/posts/mq/mq-101-rabbitmq-kafka-rocketmq)。

## 0. 换一种世界观再学 Kafka

RabbitMQ 是「队列」：消息签收后**从格子里拿走**。Kafka 是「流水账（分布式日志）」：消息写进一本只追加的账本，**读完不删**，消费者自己带书签（offset）翻页，想重读随时倒带。这一句话决定了后面所有机制。

## 1. 核心概念一张图

```
Topic: order-events（一本账本，切成 3 页 = 3 个 Partition，可分布在不同机器）

Partition 0:  [0][1][2][3][4]──────▶ 只追加，永不改写
Partition 1:  [0][1][2]────────────▶
Partition 2:  [0][1][2][3][4][5][6]▶
                    ▲
              每条消息有全局唯一编号 offset

Consumer Group「风控」: A 读 p0/p1，B 读 p2   ← 组内分摊
Consumer Group「数仓」: C 读全部             ← 组间广播
```

| 概念 | 大白话 | 关键规则 |
| --- | --- | --- |
| Topic | 账本名 | 逻辑分类 |
| Partition | 账本的第 N 页 | **并行度与顺序性的最小单位** |
| offset | 每页里的行号 | 消费位置由消费者自己管理 |
| Replica | 每页的复印件 | 容灾，leader 写/follower 同步 |
| Consumer Group | 一起干活的部门 | 组内分摊（每分区至多 1 人），组间全量 |

## 2. 环境搭建（KRaft，无需 ZooKeeper）

```bash
docker compose -f examples/mq/docker-compose.yml up -d kafka kafka-ui
pip install kafka-python
```

管理界面 `http://localhost:8082`（kafka-ui）：Topics / Consumers（看 lag）/ Messages（直接预览消息）。 compose 里已配好双 listener（本机 9092、容器间 29092），单机 KRaft 模式不需要 ZooKeeper。

## 3. 命令行初体验（容器内）

```bash
# 建 Topic（3 个分区、1 副本）
docker exec mq-lab-kafka /opt/kafka/bin/kafka-topics.sh --create \
  --topic exercises-topic --partitions 3 --replication-factor 1 \
  --bootstrap-server localhost:9092

# 控制台生产者：敲一行发一条
docker exec -it mq-lab-kafka /opt/kafka/bin/kafka-console-producer.sh \
  --topic exercises-topic --bootstrap-server localhost:9092

# 另开终端，控制台消费者：从第一条开始读
docker exec -it mq-lab-kafka /opt/kafka/bin/kafka-console-consumer.sh \
  --topic exercises-topic --from-beginning --bootstrap-server localhost:9092
```

## 4. Python 第一条消息

```python
# 生产
from kafka import KafkaProducer
import json
producer = KafkaProducer(
    bootstrap_servers="localhost:9092",
    value_serializer=lambda v: json.dumps(v).encode(),
    key_serializer=lambda k: k.encode())
meta = producer.send("exercises-topic", key="user-42", value={"seq": 1}).get(timeout=10)
print(meta.partition, meta.offset)     # send 返回 future，get() 等确认
producer.flush()

# 消费
from kafka import KafkaConsumer
consumer = KafkaConsumer(
    "exercises-topic", bootstrap_servers="localhost:9092",
    group_id="demo", auto_offset_reset="earliest",
    enable_auto_commit=False,
    value_deserializer=lambda b: json.loads(b.decode()))
for record in consumer:
    print(record.partition, record.offset, record.value)
    consumer.commit()                  # 手动推进书签
```

## 5. 亲手验证「分区内有序」

```bash
python examples/mq/kafka_exercises.py produce --count 10 --key user-42    # 10 条同 key
python examples/mq/kafka_exercises.py consume --group demo
```

**你会看到**：10 条消息 partition 完全相同、offset 严格递增——同 key 进同分区，分区内天然有序。去掉 `--key` 重跑，消息散到多个分区——**全局顺序不再保证**。

## 6. 常见坑

1. **连不上：Connection to node 1 could not be established** —— advertised listeners 配置问题：本机客户端要连「广播地址」（这里是 localhost:9092），容器内客户端连 kafka:29092，两者不能混。
2. **`auto_offset_reset` 语义误解**：它只对「**没有已提交 offset**」的组生效（新组/offset 过期）。earliest=从头，latest=从最新（默认，等于放弃历史）。
3. **消息"消失"**：不是丢了，是书签推进了或换了个 group。换新 group + earliest 立刻"复活"。
4. **auto.create.topics 开着**：拼错 topic 名不报错、悄悄建新 topic，排查噩梦。生产建议关掉。

## 7. 本章练习

1. 建 3 分区 topic，无 key 发 10 条，观察分区分布；再加 `--key` 发 10 条，对比；
2. 两个终端用**同一个 group** 消费，观察分区被分摊（各自消费不同分区）；换**不同 group**，两边全量；
3. 同 group 读完一轮后再运行一次，确认"没有新消息"；换 `--beginning` + 新 group 名，体验重放；
4. kafka-ui 里查看该 topic 每个分区的 offset 区间；
5. 思考题：6 个分区、5 个消费者，第 6 个人分到什么？7 个消费者呢？（提示：分区是并行度上限）

下一章：[《02 · 生产者深入》](](/posts/mq/kafka-02-producer-deep)——acks、幂等、批量压缩。
