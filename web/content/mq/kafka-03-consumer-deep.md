---
title: "03 · 消费者深入：消费组、Rebalance 与 offset 管理"
description: "Kafka 消费者全解：分区分配策略、Rebalance 触发与治理、offset 手动提交与三种消费语义、seek 按时间回放、生产常见坑。"
category: mq
series: kafka-zero-to-hero
seriesOrder: 3
tags: ["Kafka", "Consumer", "Rebalance", "offset", "消费语义"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的消费组、Rebalance 与 offset 管理实验出自独立教学项目 `fullstack-cluster-tutorial`，跑在本地 `examples/mq/` 的 Kafka 上，本站并未原样复刻。本站 Kafka 演示接入的是腾讯云 CKafka，走同地域同 VPC 内网接入点，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[生产者深入](](/posts/mq/kafka-02-producer-deep)。本章把「消费消息」做到生产水准——消费端出问题比生产端更隐蔽。练习代码：`examples/mq/kafka_exercises.py`。

## 1. 消费组：谁读哪个分区

规则只有两条：**组内每分区至多一个消费者**（否则乱序/重复），**组间互不干扰**（各自全量）。分区分配策略：

| 策略 | 行为 |
| --- | --- |
| RangeAssignor（默认） | 按分区序号逐段分配，易不均 |
| RoundRobinAssignor | 轮询均分 |
| **CooperativeStickyAssignor**（推荐） | 增量协作式：rebalance 时尽量保住原有分配，不停全世界 |

```python
consumer = KafkaConsumer(..., group_id="orders", partition_assignment_strategy=["cooperative-sticky"])
```

## 2. Rebalance：消费者组的「重新洗牌」

**触发条件**：成员增减（上线/下线/宕机）、订阅 topic 分区数变化、组元数据变更。洗牌期间**全组停止消费**（eager 协议），这就是大规模集群 Rebalance 风暴的由来。

减少 Rebalance 的三板斧：

1. **心跳参数**：`session_timeout_ms=45s`（默认 10s 太激进，GC 一抖就踢人）、`heartbeat_interval_ms=15s`；
2. **两次 poll 最大间隔**：`max_poll_interval_ms` 必须**大于**最慢一条消息的处理时间，否则处理中被踢出组 → 别人接管分区 → 你提交 offset 被拒；
3. **静态成员**：`group_instance_id="orders-1"`，短暂重启（< session.timeout）不触发 Rebalance，是 K8s 滚动发布利器。

## 3. offset 提交：三种消费语义的分水岭

书签（offset）推进时机决定语义：

| 时机 | 语义 | 后果 |
| --- | --- | --- |
| 处理**前**提交 | At Most Once | 最多一次：崩溃 → 丢消息 |
| 处理**后**提交 | At Least Once | 至少一次：崩溃 → 重复消费（**生产默认选择**，配幂等兜底） |
| 事务绑定 | Exactly Once | 复杂，见第 4 章 |

```python
# At Least Once 标准写法：先处理，后手动提交
consumer = KafkaConsumer(..., enable_auto_commit=False)
for record in consumer:
    process(record)            # 业务处理
    consumer.commit()          # 全部成功才推进书签
```

细粒度版本：**每处理一批提交一次**（不是每条），`commit()` 失败也不致命——大不了重启重投一批，幂等兜底。`commit_async()` 吞吐更高（不阻塞）但可能失败，生产常用「平时 async + 定期/收尾 sync」组合。

## 4. 实验：亲眼看两种语义的差异

```bash
# 先造数据
python examples/mq/kafka_exercises.py produce --count 10

# 实验一（At Least Once）：consume 到第 3 条时 Ctrl+C 杀掉，重启 —— 重复读到已处理的消息
python examples/mq/kafka_exercises.py consume --group demo

# 实验二（At Most Once）：commit-first 先提交书签再"崩溃" —— 重启后那条消息永远不会再出现（丢了）
python examples/mq/kafka_exercises.py commit-first
```

## 5. offset 回放：Kafka 的后悔药

消费者可以**任意挪动书签**，这是「日志」世界观的杀手锏：

```python
consumer.poll(timeout_ms=2000)
for tp in consumer.assignment():
    # 方式一：倒带 N 条
    consumer.seek(tp, consumer.position(tp) - 5)
    # 方式二：按时间回放（重算昨天的账）
    ts = int((datetime.now() - timedelta(days=1)).timestamp() * 1000)
    offsets = consumer.offsets_for_times({tp: ts})
    if offsets[tp]:
        consumer.seek(tp, offsets[tp].offset)
```

```bash
python examples/mq/kafka_exercises.py seek --rewind 5     # 亲眼看倒带重放
```

## 6. 常见坑

1. **重复消费风暴**：处理太慢 + `max_poll_interval_ms` 太小 → 反复被踢出组 → 反复 Rebalance → 更慢。先调大间隔，再优化处理（批处理/异步）。
2. **自动提交默认开启**（`enable_auto_commit=True`，5 秒一次）：业务没处理完书签已推进，崩溃即丢消息。生产一律关掉手动提交。
3. **分区是并行度上限**：12 个分区最多 12 个消费者并行，第 13 个干等。扩容前先扩分区（注意：**扩分区会破坏既有 key 的分区映射**，见第 4 章）。
4. **提交了不存在的 offset**：`commit()` 抛 `OffsetOutOfRange`，多为消费者已被踢出组，捕获后重平衡即可。

## 7. 本章练习

1. 两个终端同 group 消费 3 分区 topic，观察分区分摊；杀掉一个终端，看另一个接管（这就是 Rebalance）；
2. 把 `max_poll_interval_ms` 改成 1000、单条处理 sleep 2 秒，观察反复 Rebalance 日志；
3. `seek --rewind 5` 重放 5 条，确认消息还在账本上；
4. 实现「每 10 条 commit 一次」的批量提交版本，对比吞吐；
5. 思考题：消费逻辑「写数据库」如何保证 Kafka 重复投递时不产生重复数据？（提示：唯一键/事务，和 RabbitMQ 章的幂等是同一个问题）

下一章：[《04 · 进阶精通》](](/posts/mq/kafka-04-mastery)——顺序、Exactly-Once 与堆积治理。
