---
title: "02 · 消息类型实战：Tag 过滤、定时、顺序与事务消息"
description: "RocketMQ 核心卖点逐一实战：Tag/SQL92 过滤、任意精度定时消息、顺序消息 Sharding Key、事务消息半消息+回查原理与 Java 实现。"
category: mq
series: rocketmq-zero-to-hero
seriesOrder: 2
tags: ["RocketMQ", "定时消息", "顺序消息", "事务消息", "Tag"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的 Tag 过滤、定时消息、顺序与事务消息实验出自独立教学项目 `fullstack-cluster-tutorial`，跑在本地 `examples/mq/` 的 RocketMQ 上，本站并未原样复刻。本站 RocketMQ 演示接入的是腾讯云 TDMQ RocketMQ 5.x，走 gRPC Proxy 的 8080 端口，同地域同 VPC 内网，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[架构与部署](](/posts/mq/rocketmq-01-architecture)。本章是 RocketMQ 区别于 RabbitMQ/Kafka 的「招牌菜」专场。可跑代码：`examples/mq/rocketmq_exercises.py`（delay/produce/consume 子命令）。

## 1. Tag 过滤：Topic 内的二级分类

一个 Topic 可以用 Tag 细分事件类型，消费端声明只收哪几种——这是 Kafka 没有的「Broker 侧过滤」：

```python
# 生产端
msg.tag = "order-created"   # 或 order-paid / order-timeout

# 消费端：只收支付与超时事件，"||" 是官方语法
consumer.subscribe(TOPIC, "order-paid || order-timeout")
```

复杂条件用 **SQL92**（`a > 5 AND b IN ('x','y')`，基于用户自定义属性），Dashboard 能直接看到过滤效果。注意：过滤只是「少投递」，消息仍全量存储——不是节省磁盘的手段。

## 2. 定时消息：原生、任意精度（5.x）

**订单 30 分钟未支付自动关闭**是电商刚需。三家的做法对比：RabbitMQ 要 TTL+死信组合（第 4 章学过），Kafka 要自己造轮子，RocketMQ **一行参数**：

```python
msg = make_message("订单 1001 超时，请关闭", tag="order-timeout")
msg.delivery_timestamp = int(time.time()) + 30 * 60   # 5.x：任意时间戳定时投递
producer.send(msg)
```

4.x 用延迟级别（`setDelayTimeLevel`）：固定 18 档 1s/5s/10s/30s/1m/…/2h，不支持任意时长；**5.x 任意精度**，推荐直接用 5.x。

实验（10 秒模拟 30 分钟）：

```bash
python examples/mq/rocketmq_exercises.py consume               # 终端 A
python examples/mq/rocketmq_exercises.py delay --seconds 10    # 终端 B：发出后静默 10 秒才被消费
```

## 3. 顺序消息：Sharding Key

需求：同一订单的「创建→支付→退款」必须按顺序处理。机制与 Kafka 相同——**按 Sharding Key 哈希选队列，同一队列内 FIFO，单线程消费**：

```
order-1001 的所有事件 ──哈希──▶ Queue 0（串行消费）
order-1002 的所有事件 ──哈希──▶ Queue 2（串行消费）
```

5.x gRPC Python 客户端对 FIFO 消息的封装尚不完整，这里给 Java 生产端的标准写法（Python 用 SimpleConsumer 顺序消费同一队列同样成立）：

```java
Message msg = new Message("order-topic", "order-paid", body);
// 设置 Sharding Key（字符串哈希选队列）
MessageQueueSelector selector = (mqs, m, arg) -> mqs.get(Math.abs(arg.toString().hashCode()) % mqs.size());
producer.send(msg, selector, "order-1001");   // 同 key 永远同队列
```

**消费端必须单线程**（或按队列分线程），并开启「挂起当前队列直到处理完」。验证方法：Dashboard 的 Topic 页看消息落在同一个 QueueId。

## 4. 事务消息：半消息 + 回查（独门绝技）

经典两难：扣库存（DB）与发消息是两个系统，谁先谁后都可能不一致。RocketMQ 的解法：

```
1. 发「半消息」→ Broker 收下但消费者不可见
2. 执行本地事务（扣库存，数据库事务提交）
3. 成功 → commit 半消息（消费者可见）；失败 → rollback 半消息（当没发生）
4. 第 2 步卡住/宕机？Broker 主动「回查」：喂，你那个事务到底成没成？
```

Java 实现骨架（Python 客户端暂无事务封装）：

```java
TransactionMQProducer producer = new TransactionMQProducer("order-group");
producer.setTransactionListener(new TransactionListener() {
    @Override
    public LocalTransactionState executeLocalTransaction(Message msg, Object arg) {
        boolean ok = deductStock(msg.getKeys());       // 本地 DB 事务
        return ok ? LocalTransactionState.COMMIT_MESSAGE : LocalTransactionState.ROLLBACK_MESSAGE;
    }
    @Override
    public LocalTransactionState checkLocalTransaction(MessageExt msg) {
        // Broker 回查：查本地事务表（以业务单号查扣减记录是否存在）
        return stockRecordExists(msg.getKeys())
            ? LocalTransactionState.COMMIT_MESSAGE : LocalTransactionState.ROLLBACK_MESSAGE;
    }
});
```

**配套必备**：本地要有一张「事务执行记录表」，回查才能有据可答；消费端仍需幂等（下一章）。

## 5. 批量消息

```python
msgs = [make_message(f"批量-{i}", "order-created") for i in range(100)]
producer.send(msgs)      # 单次 ≤ 4MB；超限自己分包
```

注意批量消息**必须同 Topic、不能是定时/事务消息**，且打包后整批判定成功或失败。

## 6. 本章练习

1. `produce --tag order-created` 发 5 条，消费端 `subscribe(TOPIC, "order-timeout")` 验证一条都收不到；改订阅 `"order-created || order-timeout"` 再验；
2. `delay --seconds 15`，对比发出时间与消费时间戳；
3. 4.x 语义体验：把 `delivery_timestamp` 改成固定档位时间（如 +10s），说明 5.x 相比 4.x 的 18 档强在哪；
4. 用 Dashboard 的 Message 页按 Key 查询定时消息，看它的「投递时间」字段；
5. 画出「下单扣库存 + 发订单消息」用事务消息的完整时序图（含回查分支）；
6. 思考题：为什么事务消息不能替代分布式事务（如 Seata）？它只解决了哪一半问题？（提示：它保证「DB 操作与消息」的原子性，不保证消费者那边的事务）

下一章：[《03 · 可靠性：重试、死信与幂等》](](/posts/mq/rocketmq-03-reliability)。
