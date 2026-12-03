---
title: "03 · 可靠性：重试、死信与幂等"
description: "RocketMQ 消息不丢全解：生产端同步发送与 Broker 刷盘/复制配置、消费重试队列与死信队列的自动机制、消费模式、幂等消费方案。"
category: mq
series: rocketmq-zero-to-hero
seriesOrder: 3
tags: ["RocketMQ", "可靠性", "重试", "死信队列", "幂等"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的同步发送、刷盘复制、重试与死信队列实验出自独立教学项目 `fullstack-cluster-tutorial`，跑在本地 `examples/mq/` 的 RocketMQ 上，本站并未原样复刻。本站 RocketMQ 演示接入的是腾讯云 TDMQ RocketMQ 5.x，走 gRPC Proxy 的 8080 端口，同地域同 VPC 内网，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[消息类型实战](](/posts/mq/rocketmq-02-message-types)。和 RabbitMQ 章一样回答「消息丢了怎么办」——RocketMQ 把很多可靠性做成**自动机制**，本章逐个打开。可跑代码：`examples/mq/rocketmq_exercises.py`（retry/consume 子命令）。

## 1. 三个环节的防丢配置

| 环节 | 手段 | RocketMQ 的实现 |
| --- | --- | --- |
| 生产 → Broker | 同步发送 + 重试 | `producer.send(msg)` 同步等回执；失败自动换 Broker 重试（默认 2 次） |
| Broker 内部 | 刷盘 + 复制 | `flushDiskType=SYNC_FLUSH`（同步刷盘）+ `brokerRole=SYNC_MASTER`（同步复制）——交易场景双开，性能换可靠 |
| Broker → 消费者 | 手动 Ack + 自动重试 | 消费失败**不 Ack**，Broker 自动投进重试队列 |

:::callout{type="tip" title="生产端必看"}
永远用同步 `send()`（关键消息）或 `send(msg, SendCallback)`（可容忍丢的场景）；`sendOneway()` 不等回执不重试，只配日志类场景。
:::

## 2. 消费重试：Broker 自动帮你建好的两个队列

这是 RocketMQ 比 Kafka 贴心的地方——**重试机制是自动的**：

```
消费失败（不 Ack）──▶ %RETRY%消费组名（重试队列）
                        │ 按退避间隔重投：10s/30s/1m/2m/...（次数越多间隔越长，默认最多 16 次）
                        ▼ 16 次还失败
                    %DLQ%消费组名（死信队列）──▶ 告警 + 人工处理
```

实验（亲眼看重投）：

```bash
python examples/mq/rocketmq_exercises.py retry     # 收到故意不 Ack
# 等待不可见时间到期：同一条 message_id 会再次出现，就是重投
```

控制重试次数与起点：消费组属性 `maxReconsumeTimes`（默认 -1 即 16 次），Dashboard 里改；消费端也可以在代码里判断重试次数直接进死信逻辑。

## 3. 消费模式：集群 vs 广播

| 模式 | 行为 | 场景 |
| --- | --- | --- |
| **CLUSTERING**（默认） | 组内分摊，一条消息一个消费者处理 | 几乎所有业务场景 |
| BROADCASTING | 组内**每个**消费者都收到全量 | 本地缓存刷新、配置下发 |

广播模式失败不重试（Broker 不管），慎用；需要「人人都处理 + 失败重投」就回到集群模式 + 多消费组。

## 4. 幂等消费（和前面两章同一个问题）

重试机制保证「至少一次」，必然带来重复。消费端幂等三板斧（与 RabbitMQ 章完全同构）：

1. **唯一键兜底**：消息 `keys`（业务单号）存入消费记录表，数据库唯一键拦截重复；
2. **状态机防重**：订单状态只能单向流转（CREATED→PAID），重复消息因状态不匹配被跳过；
3. **Redis setnx 快速去重**：`SETNX msg:{keys}` 抢锁，DB 唯一键做最终兜底（Redis 可能丢）。

```python
def handle(msg):
    keys = msg.keys                              # 生产时务必设置业务键！
    if not try_insert_consumed(keys):            # INSERT ... 唯一键冲突 = 已处理过
        return                                   # 直接跳过
    do_business(msg)                             # 只有第一条消息会执行
```

## 5. 完整的可靠性收发模板

```python
# 生产端（关键消息）
producer = Producer(config, (TOPIC,))
producer.startup()
msg = make_message(body, tag)
msg.keys = order_id                       # 业务键：幂等与查询都靠它
try:
    receipt = producer.send(msg)          # 同步确认
except Exception:
    save_to_compensate_table(body)        # 落补偿表，定时任务重发

# 消费端
messages = consumer.receive(32, 15)
for m in messages or []:
    try:
        handle_idempotent(m)
        consumer.ack(m)
    except Exception:
        pass                              # 不 Ack → Broker 自动重试 16 次 → 死信
```

## 6. 本章练习

1. 跑 `retry`，观察同一条 message_id 至少出现两次，记下两次的间隔（不可见时间/重试间隔）；
2. 在 Dashboard 的 Consumer 页找到 `%RETRY%exercises-group` 重试队列，看堆积数变化；
3. 故意发一条非法消息让消费端必然抛异常，等 16 次重试后在 Dashboard 找 `%DLQ%exercises-group` 死信队列；
4. 实现第 4 节的幂等表，连发两条同 keys 的消息验证只处理一次；
5. 思考题：对比 RabbitMQ（消费端自己管重试次数）、Kafka（自建 retry topic）、RocketMQ（Broker 自动重试+死信），三种方案的运维成本与灵活度差异。

下一章：[《04 · 堆积治理与生产清单》](](/posts/mq/rocketmq-04-mastery)——毕业站。
