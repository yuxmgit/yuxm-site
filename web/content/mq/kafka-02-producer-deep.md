---
title: "02 · 生产者深入：分区、acks、幂等与批量压缩"
description: "Kafka 生产者全解：发送内部流程、分区策略、acks 与 ISR 的权衡、幂等生产者防重复防乱序、批量与压缩调优、异常分类处理。"
category: mq
series: kafka-zero-to-hero
seriesOrder: 2
tags: ["Kafka", "Producer", "acks", "幂等", "分区策略", "调优"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的分区策略、acks、幂等生产者实验出自独立教学项目 `fullstack-cluster-tutorial`，跑在本地 `examples/mq/` 的 Kafka 上，本站并未原样复刻。本站 Kafka 演示接入的是腾讯云 CKafka，走同地域同 VPC 内网接入点，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[核心概念与环境搭建](](/posts/mq/kafka-01-first-message)。本章把「发消息」这一步做到生产水准。练习代码：`examples/mq/kafka_exercises.py`。

## 1. 一条消息的旅程

```
send() ─▶ 序列化器 ─▶ 分区器 ─▶ 累加器（攒批） ─▶ Sender 线程 ─▶ Broker
                                                        │
send().get() = 等待这条链路走完（同步确认）                 └─ acks 决定等多久
```

`producer.send()` **立即返回 Future**，并不代表已送达——这是新手最大的误区。要不要阻塞等结果，由你的可靠性需求决定。

## 2. 分区策略：数据落在第几页

| 策略 | 行为 | 顺序性影响 |
| --- | --- | --- |
| 指定 partition | 直接写指定分区 | 完全由你控制 |
| **有 key** | 按 key 哈希 → 固定分区 | **同 key 永远同分区，分区内有序** |
| 无 key（新版本） | 粘性分区：攒满一批才换分区，减少小批次 | 分区间无序 |

**工程铁律**：业务上需要「同一实体的多个事件有序」（同一订单的创建→支付→退款），就用 `key=order_id`。代价是热点：某大客户 key 会压满一个分区。更细的自定义分区可以实现 `Partitioner` 接口。

## 3. acks：拿可靠性换吞吐的旋钮

| acks | 含义 | 丢失风险 | 性能 |
| --- | --- | --- | --- |
| `0` | 发出即忘，不等确认 | **会丢**（网络抖动/leader 挂） | 最快 |
| `1` | leader 写入即确认 | leader 挂且未同步给 follower 时丢 | 快 |
| `all`（=`-1`） | 所有 ISR 副本都写入才确认 | 配合 `min.insync.replicas` 基本**不丢** | 最慢 |

「all」必须配套两件事才真正可靠：**topic 副本数 ≥ 3** 且 **`min.insync.replicas=2`**（ISR 里至少 2 个副本才接受写入，否则 Broker 拒绝）。只挂 1 个副本的测试集群配 `acks=all` 是自我安慰。

## 4. 幂等生产者：防重复防乱序

重试有个隐患：Broker 其实收到了，只是回执丢了，生产者重发 → 消息重复；并行批次乱序到达 → 顺序被打破。幂等生产者一并解决：

```python
producer = KafkaProducer(
    bootstrap_servers="localhost:9092",
    acks="all",
    retries=5,
    enable_idempotence=True)     # 开启幂等：Broker 按 (PID, 分区, 序列号) 去重
```

幂等的边界：只保证**单分区、单会话**内不重不乱。跨分区、跨会话（生产者重启换 PID）要靠**事务**，见第 4 章。

## 5. 批量与压缩：吞吐的真正来源

Kafka 快在「攒一批再发」：

| 参数 | 作用 | 调优直觉 |
| --- | --- | --- |
| `batch.size` | 单分区攒批上限（字节） | 调大 → 单批更大 → 吞吐高、延迟略增 |
| `linger.ms` | 宁可等 5ms 也要攒批 | 10~50ms 是吞吐/延迟的黄金平衡点 |
| `compression.type` | 批级压缩（lz4/zstd/snappy） | 文本类消息开 lz4，CPU 换网络 |

实验对比：发 10000 条小消息，分别用默认配置（`linger.ms=0`）和 `linger.ms=20, batch.size=65536, compression_type="lz4"`，肉眼可见后者快数倍。

## 6. 错误处理：可重试与不可重试

```python
from kafka.errors import KafkaError, NotLeaderForPartitionError, MessageSizeTooLargeError

future = producer.send(TOPIC, key=k, value=v)
try:
    meta = future.get(timeout=10)          # 同步等待：错误在这一步浮出
except NotLeaderForPartitionError as e:    # 可重试：leader 换届，producer 会自动换台重发
    log.warning(f"leader 切换，已自动重试: {e}")
except MessageSizeTooLargeError:           # 不可重试：重发一万次也没用，业务侧处理
    log.error("消息超限，检查 batch.size 与 Broker max.request.size")
except KafkaError as e:
    log.error(f"最终失败，落库补偿: {e}")
```

原则：**可重试异常交给 `retries` + 幂等**；不可重试异常不要吞掉，写补偿表人工处理。生产建议关键链路一律 `send().get(timeout=10)` 同步确认，非关键链路 fire-and-forget。

## 7. 本章练习

1. `produce --count 1000` 默认配置 vs 在代码里加 `linger_ms=20, batch_size=65536, compression_type="lz4"`，对比总耗时；
2. 同 key 发 10 条确认分区不变后，把 key 改成不同值，观察打散到多个分区、顺序破坏；
3. 把 `acks` 分别设为 0/1/all 重启单机 Kafka（`docker restart mq-lab-kafka`），观察发送失败的表现；
4. 开启 `enable_idempotence` 后故意把 `retries` 设 0，解释为什么幂等仍需要 retries>0；
5. 思考题：订单事件要求「同一订单有序 + 不丢」，配置怎么选？（答案方向：key=order_id + acks=all + min.insync.replicas=2 + 幂等 + 同步确认）

下一章：[《03 · 消费者深入》](](/posts/mq/kafka-03-consumer-deep)——消费组、Rebalance 与 offset 管理。
