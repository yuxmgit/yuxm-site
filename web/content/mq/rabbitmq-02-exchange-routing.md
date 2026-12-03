---
title: "02 · 交换机与路由：Direct / Fanout / Topic 实战"
description: "RabbitMQ 路由从零掌握：为什么生产者不直接发队列、四种交换机的区别与选型、Topic 通配符规则、临时队列与 RPC 模式。每节配可跑代码。"
category: mq
series: rabbitmq-zero-to-hero
seriesOrder: 2
tags: ["RabbitMQ", "Exchange", "路由", "Topic", "Python", "pika"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的 Direct/Fanout/Topic 交换机与 RPC 实验出自独立教学项目 `fullstack-cluster-tutorial`，跑在本地 `examples/mq/` 的 RabbitMQ 上，本站并未原样复刻。本站的 RabbitMQ 演示接入腾讯云 TDMQ RabbitMQ Serverless，同地域同 VPC 内网走 AMQP，只用账号密码、无需 AK/SK，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[环境搭建与第一个队列](](/posts/mq/rabbitmq-01-first-queue)。本章学会「让邮局替你分拣」——这是 RabbitMQ 区别于 Kafka/RocketMQ 的核心能力。配套命令都在 `examples/mq/rabbitmq_exercises.py`。

## 1. 为什么生产者不直接往队列里发

第 1 章的 Hello World 用了默认交换机（直连队列）。但想象订单服务要通知「邮件、积分、审计」3 个下游：

- 直接发队列 = 订单服务必须知道每个队列的名字，**加一个下游就要改生产者代码**；
- 走交换机 = 生产者只说「这是 order.created 事件」，**谁关心谁订阅**，拓扑变化与生产者无关。

一句话：**Exchange 解耦了「谁发的」和「谁收的」**，绑定关系（Binding）才是真正的「消息路由表」。

## 2. 四种交换机一张表

| 类型 | 路由规则 | 典型场景 | 记忆 |
| --- | --- | --- | --- |
| **Direct** | routing key 精确相等 | 按级别路由日志（error/warning/info） | 点对点 |
| **Fanout** | 无视 routing key，广播给所有绑定队列 | 配置刷新、缓存失效广播 | 大喇叭 |
| **Topic** | 通配符匹配：`*` 一个词、`#` 零或多个词 | 订单事件按 `order.#` 订阅 | 模式匹配 |
| Headers | 按消息头属性匹配 | 极少用 | 了解即可 |

生产者的发送代码对三种交换机几乎一样（只是 exchange 名与 routing key 不同），**差异全在「绑定」这一步**。

## 3. Direct：按 severity 路由日志

经典例子：日志服务按级别分流——error 发告警短信，info 只写文件。

```python
# 消费者：绑定某个级别
ch.exchange_declare("logs.direct", "direct", durable=True)
q = ch.queue_declare("log.error", durable=True)
ch.queue_bind("log.error", "logs.direct", "error")     # 只收 error

def on_msg(ch_, m, p, b):
    print(f"[error] {b.decode()}")
    ch_.basic_ack(m.delivery_tag)
ch.basic_consume("log.error", on_msg, auto_ack=False)

# 生产者：发送时指定级别
ch.basic_publish("logs.direct", "error", "数据库连接失败".encode())
```

跑起来：

```bash
python examples/mq/rabbitmq_exercises.py route-emit                    # 发 info/warning/error 三条
python examples/mq/rabbitmq_exercises.py route-sub --severity error    # 该终端只收到 1 条 error
python examples/mq/rabbitmq_exercises.py route-sub --severity info     # 另一终端只收到 1 条 info
```

同一批消息，不同队列收到不同内容——**分拣发生在 Broker，不在消费代码里**。

## 4. Fanout：一条广播，全员收到

所有绑定它的队列都收到同一份拷贝，routing key 直接留空。配置中心「刷新缓存」通知就是它：

```bash
python examples/mq/rabbitmq_exercises.py fanout-emit    # 发一条广播
python examples/mq/rabbitmq_exercises.py fanout-sub     # 每个订阅终端各收到一条
python examples/mq/rabbitmq_exercises.py fanout-sub     # 再开一个终端，同样收到
```

练习代码里用了 `queue_declare("", exclusive=True)` 创建**匿名临时队列**：消费者断开即自动删除，广播场景「人人一份、用完即弃」最合适。

## 5. Topic：通配符路由（生产最常用）

routing key 必须是**点分词**（如 `order.created`），绑定模式里：

| 通配符 | 含义 | 绑定 `order.#` | 绑定 `*.created` |
| --- | --- | --- | --- |
| `*` | 恰好一个词 | 收 `order.created`、`order.paid` | 收 `order.created`，不收 `pay.created` |
| `#` | 零个或多个词 | 还收 `order.pay.success` | 同上 |

实验：

```bash
python examples/mq/rabbitmq_exercises.py topic-emit                        # 发 order.created/order.paid/payment.refunded
python examples/mq/rabbitmq_exercises.py topic-sub --pattern "order.#"     # 命中前两条
python examples/mq/rabbitmq_exercises.py topic-sub --pattern "#.refunded"   # 命中 payment.refunded
```

**routing key 设计建议**：`<业务域>.<事件名>.<子状态>`，如 `order.pay.success`。粒度给足，订阅方才有路由空间——`order_pay_success` 这种下划线写法没法用通配符。

## 6. 进阶：临时队列与 RPC 模式

**临时队列**：`queue_declare("", exclusive=True)` 由 Broker 起随机名字，连接断开自动删除，适合一次性订阅。

**RPC 模式**（了解思路）：客户端把请求发给 `rpc_queue`，附上 `reply_to`（回调队列）与 `correlation_id`（请求编号）；服务端处理完把结果发回 `reply_to` 指定的队列；客户端按 `correlation_id` 配对响应。RabbitMQ 因此也能当同步 RPC 用，但**慎用**——同步等待会放大延迟与故障面，优先选 gRPC/HTTP。

## 7. 常见坑

1. **订阅了却收不到**：八成是 binding 的 routing key 写错。管理界面 → Exchanges → 点进交换机看 Bindings 列表，一眼定位。
2. **Exchange 参数漂移**：同名交换机重声明时类型不一致会报 PRECONDITION_FAILED，先删旧交换机。
3. **Topic 绑定 `#` 当万能兜底**：所有消息都进一个队列，等于放弃路由能力；只有审计旁路才这么干。
4. **以为 Fanout 能过滤**：Fanout 无脑广播，要过滤请用 Topic 或消费端判断。

## 8. 本章练习

1. 新增 `sms.queue` 绑定到 `events.topic` 的 `payment.#`，跑 `topic-emit` 验证「只有支付事件进短信队列」；
2. 同一个队列用 `queue_bind` 绑定 Direct 交换机的多个 routing key（error + warning），观察一条队列收多种级别；
3. 在管理界面 Exchanges 页手动给 `events.topic` 加一条 Binding（不改代码），验证热更新路由；
4. 两个终端分别订阅 `*.created` 与 `#`，跑 `topic-emit` 对比各自命中几条；
5. 思考题：订单服务同时要「发邮件（只关注 created）」和「审计（全量）」，为什么用 Topic 交换机 + 两种绑定比建两个队列让生产者各发一次更好？提示：想想以后加第四个下游要改谁。

下一章：[《03 · 可靠性三板斧》](](/posts/mq/rabbitmq-03-reliability)——Confirm、Ack、死信队列，全链路防丢。
