---
title: "04 · 进阶精通：顺序、Exactly-Once 与堆积治理"
description: "Kafka 毕业章：分区扩容与顺序的代价、事务实现端到端 Exactly-Once、重试主题与死信模式、lag 监控与堆积治理、容量规划速查表。"
category: mq
series: kafka-zero-to-hero
seriesOrder: 4
tags: ["Kafka", "Exactly-Once", "事务", "堆积", "监控", "生产实践"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的 Exactly-Once、堆积治理与容量规划出自独立教学项目 `fullstack-cluster-tutorial`，基于本地 `examples/mq/` 的 Kafka，本站并未原样复刻这套自建环境。本站 Kafka 演示接入的是腾讯云 CKafka，走同地域同 VPC 内网接入点，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[消费者深入](](/posts/mq/kafka-03-consumer-deep)。毕业站：把 Kafka 用到生产水准。

## 1. 顺序性：机制简单，代价在扩容

规则一句话：**同 key 同分区，分区内写读都有序**。要保序的业务（同一订单/同一用户/同一设备）必须带 key。但有个隐蔽的坑：

> **给已有数据的 topic 扩分区，会打破 key→分区的映射**（哈希取模的分母变了），扩容瞬间「同一订单的事件」可能流进新分区，全局顺序被切散。

实践建议：**建 topic 时按 3 年后的峰值流量规划分区数**（宁可稍多），或者顺序敏感的流用固定分区数的小 topic 单独承载。

## 2. Exactly-Once：幂等 + 事务

第 2 章的幂等生产者只覆盖「单分区、单会话」。端到端精确一次（读-处理-写回 Kafka）靠事务把「消费位移提交」和「结果写入」绑成原子操作：

```
consumer.poll() ─▶ 处理 ─▶ 事务内：写结果到输出 topic + 提交输入位移 ─▶ commitTransaction()
```

```java
// 标准五步（kafka-python 不支持事务，Java/confluent-kafka 可用）
producer.initTransactions();
try {
    producer.beginTransaction();
    for (record : batch) producer.send(transform(record));   // 1. 写结果
    producer.sendOffsetsToTransaction(offsets, groupMetadata); // 2. 消费位移一起提交
    producer.commitTransaction();                              // 3. 原子生效
} catch (Exception e) { producer.abortTransaction(); }
```

读端配合 `isolation.level=read_committed`（只读已提交事务的数据），下游就不会读到半成品。**工程权衡**：事务吞吐低、实现复杂，大多数业务用「At Least Once + 幂等存储」就够了；只有「结果不允许重复且不能靠幂等表兜底」的流处理（如精确计数）才上事务。

## 3. 重试主题模式（Retry Topic + DLT）

Kafka 没有原生死信，靠**拓扑设计**实现等价能力：

```
main-topic ─失败─▶ retry-5min ─失败─▶ retry-30min ─失败─▶ dlt-topic ─▶ 人工/告警
```

```python
def handle(record):
    try:
        do_business(record)
    except TransientError:
        producer.send("retry-5min", value=record)      # 延迟重试：消费者 sleep 或用定时投递
    except FatalError:
        producer.send("dlt-topic", value=record)       # 毒消息直接进死信
```

Spring Kafka 的 `@RetryableTopic`、Flink 的重试算子都是这个模式。**要点**：重试 topic 与主 topic 用同样的 key（保序）、死信必须有监控告警。

## 4. 堆积治理：盯住 Lag

Lag = 日志末端 offset − 消费者书签，是 Kafka 世界最核心的健康指标：

```bash
# 命令行查 lag
docker exec mq-lab-kafka /opt/kafka/bin/kafka-consumer-groups.sh \
  --describe --group demo-group --bootstrap-server localhost:9092
```

| 情形 | 处置 |
| --- | --- |
| lag 缓慢增长 | 消费者扩容（前提分区数够） |
| lag 剧增（突发洪峰） | 先扩消费，仍顶不住则临时降级非核心消费 |
| lag 不动但很大 | 消费者卡死/被踢出组，查 `max_poll_interval_ms` |
| 分区间 lag 严重倾斜 | key 热点，换分区策略或给热点 key 加盐 |

治理手段优先级：**扩消费者实例 → 批量化/异步化处理 → 扩分区（慎用，破坏顺序）→ 加 broker**。

## 5. 容量与参数速查

| 维度 | 经验值 |
| --- | --- |
| 分区数 | 每分区吞吐 10~50MB/s（SSD）；并行消费者数 ≈ 分区数 |
| 副本 | 3；`min.insync.replicas=2`；`unclean.leader.election=false`（防丢数据） |
| 保留 | `retention.ms=7天` 起，按重放需求定（回溯能力 = 保留时长） |
| 生产者 | `acks=all` + 幂等 + `linger.ms=20` + lz4 |
| 消费者 | 手动提交 + `session_timeout_ms=45s` + `max_poll_interval_ms` > 最慢处理 × 3 |
| JVM | 堆 6G 内即可（页缓存才是主力），预留足够系统内存给 page cache |

## 6. 综合实战：用户行为埋点管道

把本系列串成一条链：App 埋点 → `key=device_id` 保证同一设备有序 → `acks=all`+lz4 批量发送 → 消费组「实时风控」增量消费（手动提交）→ 消费组「数仓」全量落库（按时间戳可回放重算）→ 失败进 retry-5min → 毒消息进 dlt + 告警。这正是 Kafka 在大数据领域的经典形态。

## 7. 毕业清单

- [ ] 说清 acks=0/1/all 与 min.insync.replicas 的组合效果
- [ ] 解释扩分区为什么破坏顺序，以及如何规划避免
- [ ] 手写「At Least Once + 手动提交 + 幂等消费」的完整消费者
- [ ] 用 consumer-groups.sh 定位 lag 与倾斜
- [ ] 设计 retry/DLT 拓扑并解释为什么 Kafka 需要它（对照 RabbitMQ 原生死信）

**下一步**：[《RocketMQ 从零到精通》](/series/rocketmq-zero-to-hero)——Kafka 的吞吐 + 业务级全家桶。
