---
title: "03 · 可靠性三板斧：Confirm、Ack、死信队列"
description: "RabbitMQ 消息不丢的完整方案：生产者 Publisher Confirm 与 mandatory、Broker 持久化、消费者手动 Ack 与重试、死信队列实验、幂等消费。"
category: mq
series: rabbitmq-zero-to-hero
seriesOrder: 3
tags: ["RabbitMQ", "可靠性", "Publisher Confirm", "Ack", "死信队列", "幂等"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的 Publisher Confirm、持久化、死信队列可靠性实验出自独立教学项目 `fullstack-cluster-tutorial`，跑在本地 `examples/mq/` 的 RabbitMQ 上，本站并未原样复刻。本站的 RabbitMQ 演示接入腾讯云 TDMQ RabbitMQ Serverless，同地域同 VPC 内网走 AMQP，只用账号密码、无需 AK/SK，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[交换机与路由](](/posts/mq/rabbitmq-02-exchange-routing)。本章解决灵魂问题「消息丢了怎么办」——丢失只可能发生在三个环节，本章逐个堵死。配套命令：`confirm` / `dlx-produce` / `dlx-consume`。

## 1. 消息只可能丢在三个环节

```
生产者 ──网络──▶ Broker(内存/磁盘) ──网络──▶ 消费者
  ①没送到          ②没落盘就宕机           ③没处理完就确认
```

| 环节 | 防丢手段 | 一句话 |
| --- | --- | --- |
| ① 生产者 → Broker | **Publisher Confirm** | Broker 收下后回执，没回执就重发 |
| ② Broker 内部 | **持久化**（交换机/队列/消息三层） | 落盘了才睡得着 |
| ③ Broker → 消费者 | **手动 Ack + 死信队列** | 处理完才签收，处理不了进死信 |

## 2. 环节①：Publisher Confirm

开启后每条 `basic_publish` 都会阻塞等待 Broker 回执（AMQP 协议级确认，不是业务确认）：

```python
with connect() as conn:
    ch = conn.channel()
    ch.confirm_delivery()                       # 开启 confirm 模式
    ch.queue_declare("confirm-queue", durable=True)
    ch.basic_publish("", "confirm-queue", "重要消息".encode(),
                     properties=pika.BasicProperties(delivery_mode=2))
    print("走到这里 = Broker 已确认收下")
```

补充两个进阶点：

- **`mandatory=True`**：消息路由不到任何队列时，Broker 把它退回生产者（pika 里触发 `basic_return` 回调）。Confirm 只保证「Broker 收到了」，mandatory 才保证「真的投进了队列」，两个一起开。
- **Alternate Exchange（备胎交换机）**：建交换机时加 `x-alternate-exchange` 参数，路由失败的消息自动转进备胎队列，比 mandatory 更省心的兜底。

跑一下 `python examples/mq/rabbitmq_exercises.py confirm`，5 条消息全部等到回执。

## 3. 环节②：持久化（复习 + 补漏）

第 1 章讲过三层 `durable` + `delivery_mode=2`，本章补一句**代价**：持久化消息写盘，吞吐比纯内存低不少（约 10 倍差距）。折中方案是 RabbitMQ 的**惰性队列**（`x-queue-mode=lazy`）：消息尽早落盘、内存只留索引，堆积场景首选。

## 4. 环节③：手动 Ack 的完整姿势

消费者的三种处置方式，对应三种结局：

| 调用 | 结果 | 用在什么时候 |
| --- | --- | --- |
| `basic_ack(tag)` | 签收，消息删除 | 处理成功 |
| `basic_reject(tag, requeue=True)` | 退回队首，立刻重新投递 | 临时故障（数据库抖动），想马上重试 |
| `basic_reject(tag, requeue=False)` / `basic_nack(tag, requeue=False)` | 拒绝 → **进死信队列**（配了 DLX） | 确定处理不了的毒消息 |

配套了重试逻辑时注意：`requeue=True` 会**无限立即重试**，消费者会被毒消息卡死。正确姿势是「有限重试 + 超限进死信」：

```python
def on_msg(ch_, method, props, body):
    # x-death 头里带历史死信次数，重投后会带回来
    retries = get_retry_count(props.headers)     # 从 headers["x-death"][0]["count"] 读
    try:
        handle(body)
        ch_.basic_ack(method.delivery_tag)
    except Exception:
        if retries < 3:
            ch_.basic_reject(method.delivery_tag, requeue=True)
        else:
            ch_.basic_reject(method.delivery_tag, requeue=False)   # 送进死信
```

## 5. 死信队列（DLX）：消息的「收发室」

死信的三种来源：**被拒绝且不回队**、**消息过期（TTL）**、**队列超过最大长度**。进死信不需要插件，只是给业务队列加个参数：

```python
args = {
    "x-dead-letter-exchange": "dlx.exchange",   # 死信去处
    "x-dead-letter-routing-key": "dead",        # 死信路由键
}
ch.exchange_declare("dlx.exchange", "direct", durable=True)
ch.queue_declare("dead-letter-queue", durable=True)
ch.queue_bind("dead-letter-queue", "dlx.exchange", "dead")
ch.queue_declare("biz-queue", durable=True, arguments=args)   # 业务队列挂上 DLX
```

实验：

```bash
# 终端 A：消费者故意拒绝
python examples/mq/rabbitmq_exercises.py dlx-consume
# 终端 B：发一条
python examples/mq/rabbitmq_exercises.py dlx-produce
```

管理界面 Queues 页：`biz-queue` Ready 变 0 的同时，`dead-letter-queue` Ready 变 1——**死信不是丢了，是换了个待办筐**，人工排查或定时补偿都从这里拿。

## 6. 幂等消费：重复消息不是 MQ 的锅

至少一次投递（At Least Once）必然带来重复：Ack 丢了、消费者重启，消息都会重投。**去重责任在消费方**，标准方案「唯一消息 ID + 数据库唯一键」：

```sql
CREATE TABLE consumed_messages (
  message_id VARCHAR(64) PRIMARY KEY,          -- 生产者生成的唯一 ID
  consumed_at DATETIME
);
```

```python
def on_msg(ch_, m, p, b):
    msg_id = p.headers["msg_id"]
    try:
        db.execute("INSERT INTO consumed_messages VALUES (%s, NOW())", msg_id)  # 唯一键兜底
        db.commit()
    except DuplicateKey:
        ch_.basic_ack(m.delivery_tag); return   # 重复消息，直接签收跳过
    do_business(b)                              # 只有第一条会执行
    ch_.basic_ack(m.delivery_tag)
```

:::callout{type="tip" title="可靠性 Checklist（背下来）"}
生产者 confirm + mandatory ✔ / 交换机队列消息三层持久化 ✔ / 手动 Ack + 有限重试 ✔ / DLX 兜底 + 告警 ✔ / 消费端幂等 ✔。五项全齐 = At Least Once 且毒消息可控。
:::

## 7. 本章练习

1. 跑 `confirm`，然后在代码里把队列名改成不存在的 `no-such-queue`（confirm 下 publish 抛异常），观察报错；
2. 跑 `dlx-consume` + `dlx-produce`，在管理界面看消息从 biz-queue 转移到 dead-letter-queue，点开消息看 `x-death` 头；
3. 把 `dlx-consume` 的 `requeue=False` 改成 `True`，观察消息无限重投、消费者卡死——理解为什么要限制重试次数；
4. 给 `biz-queue` 加 `"x-message-ttl": 5000` 参数（先删旧队列重建），发一条但不启动消费者，5 秒后看它进死信；
5. 实现 6 节的幂等表，连续投两条同 `msg_id` 的消息，确认业务只执行一次；
6. 思考题：为什么「reject(requeue=True) 无限重试」比「进死信」更危险？两种方案分别适合什么故障？

下一章：[《04 · 延迟队列、仲裁队列与生产清单》](](/posts/mq/rabbitmq-04-mastery)——毕业站。
