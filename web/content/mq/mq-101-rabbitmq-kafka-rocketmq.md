---
title: "01 · 消息队列大章：RabbitMQ、Kafka、RocketMQ 三驾马车"
description: "零基础入门消息队列：为什么需要它、三大主流产品各自怎么工作、三款横向对比与选型；附 examples/mq/ 下 Python + Docker 一键可跑实验，看完能选、能跑、能答面试。"
category: mq
series: mq-in-action
seriesOrder: 1
tags: ["消息队列", "RabbitMQ", "Kafka", "RocketMQ", "选型", "Python", "Docker"]
date: 2026-11-30
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的三款 MQ demo 出自独立教学项目 `fullstack-cluster-tutorial`，用 `examples/mq/` 下的 Docker 环境各跑一遍，本站并未原样复刻这套本地实验环境。本站的对应实现是三款腾讯云托管 MQ（TDMQ RabbitMQ Serverless / CKafka / TDMQ RocketMQ 5.x）的演示接入，均走同地域同 VPC 内网，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台入口 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`。这是演示流水线，本站并未跑生产级 MQ 业务。

> 本章是零基础大章，配套代码在仓库 `examples/mq/` 目录：`docker-compose.yml` 一键拉起三套环境，三个 Python 脚本把同一套订单场景在三款 MQ 上各跑一遍。全章分 3 块（RabbitMQ / Kafka / RocketMQ）+ 横向对比 + 动手实验室。
>
> :::callout{type="tip" title="想深入单款 MQ？"}
> 本站已把每款 MQ 扩展成独立系列：[RabbitMQ 从零到精通](/series/rabbitmq-zero-to-hero)、[Kafka 从零到精通](/series/kafka-zero-to-hero)、[RocketMQ 从零到精通](/series/rocketmq-zero-to-hero)，每款 4 章（入门 → 核心机制 → 可靠性 → 生产精通），全部配可跑练习代码。本章作为总览与选型指南食用最佳。
> :::

## 1.0 为什么会有消息队列这个东西

先讲个生活场景。

你去网红奶茶店买奶茶，如果店员坚持「点一杯、做一杯、做好递给你、再做下一杯」，一旦前面有人点了 10 杯，后面所有人只能干等，队伍排到马路上——这就是**同步调用**：每个请求都要等到上一个人处理完。

聪明的店长想了个办法：**点单台只负责收单，把小票夹到取餐口的横杆上，做奶茶的师傅按顺序取小票干活，做好叫号**。顾客下单 30 秒就走人（先去干别的），高峰期单子堆在横杆上慢慢消化，师傅做快做慢都不影响顾客离开。

这根「夹小票的横杆」，就是**消息队列（Message Queue，MQ）**。

用技术语言再翻译一遍，它解决三大经典问题：

| 问题 | 没有 MQ | 有 MQ |
| --- | --- | --- |
| **解耦** | 订单服务下单后要直接调用短信、积分、库存、推荐 4 个服务，任何一个挂了/改了接口，订单服务跟着遭殃 | 订单服务只管把「订单已创建」扔进队列，谁关心谁来取，互相再也不见面 |
| **异步** | 下单接口要串行发短信、记积分、扣库存，用户等 2 秒 | 下单接口把消息扔进队列就返回，其他活儿后台慢慢干，用户 200ms 就拿到响应 |
| **削峰填谷** | 秒杀瞬间 10 万请求直接砸向数据库，数据库当场去世 | 请求先排队，数据库按自己的消化能力匀速处理，洪峰变成细水长流 |

```
没有 MQ：                          有 MQ：

用户请求                            用户请求
    │                                  │
    ▼                                  ▼
┌─────────┐  调   ┌──────┐        ┌─────────┐  扔进队列就返回
│ 订单服务 │─────▶│ 短信  │        │ 订单服务 │
│ (累成狗) │  调   │ 积分  │        └────┬────┘
    │      │─────▶│ 库存  │             ▼
    ▼      │─────▶│ 推荐  │        ╔═══════════╗
 全部串行，                       ║  消息队列  ║ ← 洪峰在这里排队
 一个挂全断                       ╚═════╤═════╝
                                       │ 各自取、各自干、互不影响
                       ┌───────────┬───┴───────┐
                       ▼           ▼           ▼
                     短信服务     积分服务     库存服务
```

一句话记住：**消息队列 = 系统之间的「快递驿站」**。寄件人（生产者）扔进去就走，收件人（消费者）有空再来取，驿站负责保管、分类、不弄丢。

---

## 1.1 通用概念地图（三款产品通用，先背下这张图）

不管学哪款 MQ，绕不开这 6 个词：

| 概念 | 大白话 | 谁扮演 |
| --- | --- | --- |
| **Producer 生产者** | 寄件人 | 发消息的代码 |
| **Broker** | 驿站本站 | MQ 服务器 |
| **Queue / Topic** | 驿站的格子架 | 消息存放的地方 |
| **Consumer 消费者** | 收件人 | 取消息的代码 |
| **Ack 确认** | 「我签收了」 | 消费成功后告诉 MQ，可以删了 |
| **持久化** | 驿站有仓库，断电不丢 | 消息写盘，重启还在 |

另外还有三个「进阶灵魂拷问」，三款产品的答案不同，正是它们分道扬镳的原因：

1. **消息丢了怎么办？**（可靠性）
2. **消息重复消费怎么办？**（幂等——严格说这不是 MQ 的问题，是消费方要用「唯一 ID + 数据库唯一键」兜底）
3. **消息堆积了怎么办？**（一个格子塞了一亿条，谁先扛不住？）

记住这三问，后面看三款产品的差异会非常清晰。

---

## 第一块 · RabbitMQ：最贴心的老牌邮局

## 1.2 它是什么

RabbitMQ 诞生于 2007 年，用 Erlang 语言写的，是三大 MQ 中**资历最老、功能最全、路由最花哨**的一位。如果你只想用一个词记住它，那就是——**邮局**。

为什么是邮局？因为它有个别的 MQ 没有的东西：**Exchange（交换机）**。你寄信不是直接塞进格子架，而是先交给前台分拣员，分拣员按「收件地址规则」决定投到哪个格子。

## 1.3 核心模型：Exchange 分拣员

生产者从不直接往队列里塞消息，而是发给 Exchange，Exchange 按**绑定规则（Binding）**分发到队列。四种分拣方式，记住前三个就够了：

```
Producer ──▶ ┌─────────────┐
             │  Exchange   │ ──规则──▶ Queue A ──▶ Consumer A
             │  (分拣台)    │ ──规则──▶ Queue B ──▶ Consumer B
             └─────────────┘
```

| Exchange 类型 | 大白话 | 例子 |
| --- | --- | --- |
| **Direct** | 精确匹配：叫什么名就投哪 | routing key = `order.pay` 只投订阅了它的队列 |
| **Fanout** | 大喇叭广播：投给所有绑定的队列 | 一条「系统维护」广播，短信服务、日志服务、前端推送全收到 |
| **Topic** | 通配符匹配：`order.*` | `order.pay`、`order.refund` 都投给订阅 `order.#` 的队列，粒度介于两者之间 |
| Headers | 按消息头属性匹配 | 很少用，了解即可 |

这就是 RabbitMQ 最强的地方：**路由能力吊打另外两家**。Kafka 和 RocketMQ 想实现复杂路由，得自己在消费者代码里写 if-else，RabbitMQ 在邮局层面就替你分好了。

## 1.4 三个招牌特性

**① 消息确认（Ack）——最贴心的回执制度**

消费者处理完一条消息要发回执；没发回执就断线了？RabbitMQ 会把这条消息**重新投递给别人**。还能开启 `publisher confirm`，生产者也能收到「驿站位已收件」的回执。全链路防丢，这是三大 MQ 里可靠性设计最完善的。

**② 死信队列（DLX）——收发室的「处理不了」筐**

一条消息被拒绝、重试 3 次还失败、或者过期了，不会被悄悄扔掉，而是转进一个「死信队列」，专供人工排查。生产必备，RabbitMQ 原生支持，配个参数就行。

**③ 延迟消息——「10 分钟后提醒用户付款」**

RabbitMQ 的 TTL + 死信组合可以做出延迟队列（或装 `rabbitmq_delayed_message_exchange` 插件）。订单下单 15 分钟未支付自动取消，就是这么实现的。

## 1.5 它的软肋

| 软肋 | 后果 |
| --- | --- |
| **吞吐量万级/秒**（单机 1~5 万条） | 对比 Kafka 百万级，秒杀、日志洪峰它顶不住 |
| **消息堆积是噩梦** | 消息存在队列里且默认推给消费者，堆积百万条后性能雪崩 |
| **Erlang 语言** | 全网会 Erlang 的工程师不多，出问题深排很痛苦 |

> RabbitMQ 的哲学：**功能丰富、投递精细，但它是「精装修的小户型」**——住得舒服，别往里塞一亿条货。

---

## 第二块 · Kafka：吞吐怪兽，分布式「流水账」

## 2.1 它是什么

Kafka 诞生于 LinkedIn，最初为了解决「公司每天产生几千亿条日志怎么存、怎么实时分析」。如果你用一个词记住它，那就是——**无限长的流水账（分布式日志）**。

它和 RabbitMQ 的思路根本不同：RabbitMQ 是「消息签收后从格子里拿走，格子空了」；Kafka 是「消息写到一本只追加的账本上，**永远不删**（或按时间/大小定期清）」。

```
Topic: order-events（一本账本，切成了 3 页 = 3 个 Partition）

Partition 0:  [0][1][2][3][4][5]──▶ 新消息只会追加到末尾
Partition 1:  [0][1][2][3]──────▶
Partition 2:  [0][1][2][3][4][5][6]▶
                    ▲
              每条消息有编号（offset 偏移量）
```

消费者来读的时候，**自己带书签（offset）**：读到第 5 条，下次从第 6 条继续。读完了账本上的记录还在，换个消费者、甚至同一个消费者想重读，随时翻回去。

## 2.2 它为什么快得离谱（百万级/秒）

1. **顺序写磁盘**：永远只往文件末尾追加，磁盘顺序写速度接近内存随机写；
2. **零拷贝**：数据从磁盘直达网卡，不经过用户态，CPU 几乎不参与搬运；
3. **批量 + 压缩**：生产者攒一批再发，网络开销除以批大小；
4. **Partition 横向扩展**：一个 Topic 切成 N 个 Partition 分散到 N 台机器，加机器就加吞吐，近似线性扩展。

> 对比记忆：RabbitMQ 快在「每个动作都很轻」；Kafka 快在「我不做精细动作，我只会一口气狂写流水账」。

## 2.3 Consumer Group：它的独门绝技

同一组消费者**分摊**一个 Topic（Partition 0 给消费者 A、Partition 1 给消费者 B……），不同组之间**互不干扰、各自都能读到全量**：

```
                    ┌─ Group「实时推荐」─▶ 推荐服务（全量消费）
order-events ──────┼─ Group「数据仓库」─▶ 数仓同步（全量消费）
（3 个 Partition）  └─ Group「风控」────▶ 风控引擎（全量消费）
```

「一份流水账，N 个部门各读各的」——日志收集、用户行为埋点、实时大屏全是这个玩法。这是 Kafka 统治大数据领域的原因。

## 2.4 它的软肋

| 软肋 | 后果 |
| --- | --- |
| **没有真正意义上的「队列」语义** | 消息没有「取走即删」，也没有 RabbitMQ 那种单条 Ack/死信机制，要靠 offset 管理 |
| **不适合复杂路由** | 只有 Topic → Partition 一层结构，想按规则分发请自己写 |
| **小规模场景是杀鸡用牛刀** | ZooKeeper（新版 KRaft 替代）+ 多 broker 的运维成本，日活几百的小应用根本用不上 |
| **延迟不是最低** | 为吞吐优化的批处理设计，单条端到端延迟通常高于 RabbitMQ |

> Kafka 的哲学：**「我就是一本可以无限追加、谁都能来读的超级流水账」**——吞吐和扩展性是王道，精细投递别找我。

---

## 第三块 · RocketMQ：Java 人的集大成者

## 3.1 它是什么

RocketMQ 是阿里巴巴掏钱养出来的儿子（后捐给 Apache），为电商双 11 那种「洪峰 + 交易级可靠性」而生。如果你用一个词记住它，那就是——**为电商交易而生的集大成者**。

它的模型像 Kafka（Topic、队列、offset），用法像 RabbitMQ（丰富的消息类型），但有三样别人没有或做不好的看家本领。

## 3.2 三个招牌特性

**① 事务消息（三大 MQ 里最完善）**

经典难题：扣了库存、发了订单消息，但发消息失败怎么办？先发消息、再扣库存，库存扣失败消息却已经出去了怎么办？

RocketMQ 的答案叫「半消息 + 回查」：

```
1. 生产者先发一条「半消息」→ MQ 说收到，但它先不对消费者可见
2. 生产者执行本地事务（比如扣库存、写订单）
3. 事务成功  → 提交半消息，消费者这才看得到
   事务失败  → 回滚半消息，当作没发生过
   卡住了？  → MQ 会主动「回查」：喂，你那个事务到底成没成？
```

把「数据库操作」和「发消息」捆成一个整体，这是分布式事务的经典解法之一。

**② 延迟消息（原生、开箱即用）**

不用插件不用组合拳，发消息时设个延迟级别就行（4.x 固定 18 个级别：1s/5s/10s/…/2h；5.x 支持任意时间）。订单 30 分钟未支付自动关闭的场景，一行参数搞定。

**③ 天然为堆积而生**

消息存在磁盘上的 CommitLog 里，堆积几亿条消费速度基本不受影响（它本来就是 Kafka 式顺序写）。配合「堆积告警 + 暂时跳过堆积」的运维姿势，洪峰场景下非常从容。

## 3.3 结构一览

```
Producer ──▶ NameServer（轻量注册中心，知道 Broker 都活着）
                 │
                 ▼
            Broker 主从（消息真正存这里，磁盘 CommitLog 顺序写）
                 │
                 ▼
            Consumer（按 Topic/队列拉取，支持重试队列 + 死信队列）
```

## 3.4 它的软肋

| 软肋 | 后果 |
| --- | --- |
| **国际社区不如前两家活跃** | 中文资料极其丰富，英文生态和第三方集成少一些 |
| **组件比 RabbitMQ 多** | 要跑 NameServer + Broker，比 RabbitMQ 一个进程复杂 |
| **版本迁移** | 4.x 与 5.x 差异不小，选型时要注意 |

> RocketMQ 的哲学：**「Kafka 的吞吐架构 + RabbitMQ 的功能丰富度 + 电商级事务与延迟语义」**——如果团队是 Java 栈、业务是交易型系统，它往往是最均衡的选择。

---

## 4 三款横向对比（本章核心，建议背下来）

### 能力对比总表

| 维度 | RabbitMQ | Kafka | RocketMQ |
| --- | --- | --- | --- |
| **出身** | 2007，Pivotal/社区 | LinkedIn，大数据系 | 阿里巴巴，电商系 |
| **开发语言** | Erlang | Scala + Java | Java |
| **一句话人设** | 贴心老牌邮局 | 吞吐怪兽流水账 | 电商集大成者 |
| **核心抽象** | Exchange 路由到 Queue | Topic → Partition 日志 | Topic → Queue（类 Kafka） |
| **单机吞吐** | 1~5 万条/秒 | **百万级/秒** | 10 万级/秒 |
| **端到端延迟** | **微秒~毫秒级（最低）** | 毫秒级（批量换吞吐） | 毫秒级 |
| **消息堆积** | 弱项，堆积雪崩 | 强（顺序写天然抗堆） | **最强**（亿级无压力） |
| **路由能力** | **最强**（4 种 Exchange） | 弱（只有 Topic） | 中（Tag/SQL92 过滤） |
| **事务消息** | ❌（需额外方案） | ❌ | ✅ **原生半消息+回查** |
| **延迟消息** | 插件/TTL+死信 | ❌ 需自己造轮子 | ✅ **原生支持** |
| **消息回溯/重放** | ❌ 取走即删 | ✅ **offset 随便倒带** | ✅ 支持 |
| **消息顺序** | 单队列内有序 | 分区内有序（需指定 key） | 队列内有序 |
| **死信/重试** | ✅ 死信队列完善 | ❌ 自建 | ✅ 重试队列+死信原生 |
| **管理界面** | ✅ 自带，最好用 | 第三方（Kafka UI 等） | 自带 Dashboard |
| **协议** | AMQP | 自有协议 | 自有协议 |
| **运维复杂度** | 低（单进程） | 中高（KRaft/ZK + 多 broker） | 中（NameServer + Broker） |
| **典型用户** | 中小系统、金融交易指令、IoT | 日志、埋点、大数据管道、流计算 | 电商交易、订单、支付 |

### 选型速查（背这张就够了）

| 你的场景 | 选谁 | 为什么 |
| --- | --- | --- |
| 业务系统解耦：发邮件、发短信、记积分 | **RabbitMQ** | 功能全、延迟低、运维简单，量级完全够 |
| 需要复杂路由规则（按类型/级别分发） | **RabbitMQ** | Exchange 路由独一档 |
| 日志收集、用户行为埋点、数据管道、实时计算 | **Kafka** | 大数据生态唯一真神（Flink/Spark 原生对接） |
| 日活百万级、超高吞吐洪峰 | **Kafka** | 百万级吞吐 + 线性扩展 |
| 电商交易链路：订单超时关闭、支付对账、分布式事务 | **RocketMQ** | 原生延迟消息 + 事务消息 |
| 消息可能堆积上亿条仍要稳 | **RocketMQ** / Kafka | 顺序写磁盘，堆积不怕 |
| Java 团队、想出问题时自己能看源码 | **RocketMQ** | 纯 Java，排查门槛低 |
| 不知道选啥、量不大、想快点上线 | **RabbitMQ** | 拎包入住 |

::callout{type="tip" title="选型金句"}
流传很广的一句江湖话术：**「要路由选 Rabbit，要吞吐选 Kafka，要电商全家桶选 RocketMQ。」**
::

### 三款哲学差异（面试加分项）

同样是「消息队列」，三家的底层世界观完全不同：

- **RabbitMQ 是「队列」**：消息是一种**服务**——投递、确认、退回、死信，每条消息都被精心照料，代价是吞吐上限；
- **Kafka 是「日志」**：消息是一种**记录**——我只管把流水账写快写稳，谁来读、读到哪、重不重读，是你消费者自己的事；
- **RocketMQ 是「折中集大成」**：日志式存储换来吞吐，再补上事务、延迟、重试等业务级语义。

面试被问「三款怎么选」时，能说出这个哲学层面的差异，比背参数表高一个段位。

---

## 5 环境准备：一条命令拉起三套 MQ

本章所有实验的配套代码都在仓库的 `examples/mq/` 目录，一共 5 个文件：

| 文件 | 作用 |
| --- | --- |
| `docker-compose.yml` | 一条命令拉起 RabbitMQ + Kafka + RocketMQ（官方镜像与端口） |
| `requirements.txt` | 三个 Python 客户端依赖 |
| `rabbitmq_demo.py` | 订单事件路由分发 + 手动 Ack |
| `kafka_demo.py` | 分区 / offset / 消费者组 |
| `rocketmq_demo.py` | 普通消息 + 原生定时消息 + SimpleConsumer |

在项目根目录执行（Windows PowerShell / Linux / macOS 均可）：

```bash
docker compose -f examples/mq/docker-compose.yml up -d
pip install -r examples/mq/requirements.txt
docker compose -f examples/mq/docker-compose.yml ps
```

端口速查：

| 服务 | 端口 | 谁要用 |
| --- | --- | --- |
| RabbitMQ AMQP / 管理界面 | `5672` / `15672` | `pika` 连 5672；浏览器开 `http://localhost:15672`（guest/guest） |
| Kafka bootstrap | `9092` | `kafka-python` 连这里，KRaft 单机模式无需 ZooKeeper |
| RocketMQ NameServer / Proxy gRPC | `9876` / `8081` | Python SDK 的 `endpoints` 填 `localhost:8081` |

::callout{type="warning" title="第一次启动 RocketMQ 要等一会儿"}
NameServer → Broker → Proxy 是依次起来的，大约 30 秒。若 Python 报连接失败，先执行 `docker compose -f examples/mq/docker-compose.yml logs proxy` 看看。
::

实验结束清理（不会残留任何数据卷）：

```bash
docker compose -f examples/mq/docker-compose.yml down
```

---

## 6 动手实验室：一个订单场景，三份 Python 代码

光看表格记不住，我们用一个**贯穿到底的具体例子**把三款 MQ 全部跑一遍。

**场景**：用户下单后，订单服务产生 3 个事件：

```
订单 1001 创建(order.created) → 订单 1001 支付(order.paid) → 订单 1002 创建(order.created)
```

下游有 3 个苦力：**发邮件服务、加积分服务、审计台**。三款 MQ 用同一个场景，但分工方式完全不同——这正是它们差异的最佳对照。

### 6.1 RabbitMQ：邮局按地址分拣（路由 + Ack）

**设计**：建一个 `topic` 交换机 `order.exchange`，三个队列按「地址规则」绑定：

```
order.created ──▶ mail.queue     （只有下单才发邮件）
order.created ──▶ points.queue   （只有下单才加积分）
order.#       ──▶ audit.queue    （审计台收全部订单事件，# 是通配符）
```

完整代码 `examples/mq/rabbitmq_demo.py`：

```python
import json
import time
import pika

EXCHANGE = "order.exchange"
BINDINGS = {
    "mail.queue": "order.created",
    "points.queue": "order.created",
    "audit.queue": "order.#",
}
EVENTS = [
    ("order.created", {"order_id": "1001", "event": "created"}),
    ("order.paid",    {"order_id": "1001", "event": "paid"}),
    ("order.created", {"order_id": "1002", "event": "created"}),
]

def connect():
    return pika.BlockingConnection(pika.ConnectionParameters(
        host="localhost", port=5672,
        credentials=pika.PlainCredentials("guest", "guest")))

def declare_topology(channel):
    channel.exchange_declare(exchange=EXCHANGE, exchange_type="topic", durable=True)
    for queue, key in BINDINGS.items():
        channel.queue_declare(queue=queue, durable=True)
        channel.queue_bind(exchange=EXCHANGE, queue=queue, routing_key=key)

def produce():
    with connect() as conn:
        channel = conn.channel()
        declare_topology(channel)
        for routing_key, payload in EVENTS:
            channel.basic_publish(
                exchange=EXCHANGE, routing_key=routing_key,
                body=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                properties=pika.BasicProperties(delivery_mode=2))  # 消息持久化
            print(f"[寄件] {routing_key} -> {payload}")

def consume(queue):
    with connect() as conn:
        channel = conn.channel()
        declare_topology(channel)
        def on_message(ch, method, properties, body):
            print(f"[处理] {method.routing_key} -> {json.loads(body)}")
            time.sleep(0.3)                          # 假装在处理业务
            ch.basic_ack(delivery_tag=method.delivery_tag)  # 手动回执
            print("[回执] 已 Ack，邮局可以删掉这条")
        channel.basic_qos(prefetch_count=1)         # 一次只派一条，能者多劳
        channel.basic_consume(queue=queue, on_message_callback=on_message, auto_ack=False)
        channel.start_consuming()
```

跑起来（**开两个终端**，先消费后生产，边发边看）：

```bash
# 终端 A：邮件服务上线等着收
python examples/mq/rabbitmq_demo.py consume --queue mail.queue

# 终端 B：寄件人一次性发 3 条
python examples/mq/rabbitmq_demo.py produce
```

**你会看到**：`mail.queue` 只收到 2 条 `order.created`，`order.paid` 被分拣台直接跳过了。再把 `--queue` 换成 `audit.queue` 重跑一次，3 条全在——**同一批消息，不同格子收到不同内容**，这就是 RabbitMQ 路由的威力。

::callout{type="tip" title="动手加深：亲眼看见 Ack 防丢"}
在消费者处理中把 `basic_ack` 注释掉，跑一次后按 `Ctrl+C` 杀掉消费者，再去管理界面看 `Unacked` / `Ready` 数量——消息会被重新投递。这就是「签收回执」防丢的机制。
::

### 6.2 Kafka：一本账，多个部门各读各的（offset + Group）

**设计**：不分拣，10 条事件全部追加到 `order-events` 这本流水账；用 `key="user-42"` 保证同一用户的事件落在同一个 Partition（分区内有序）；不同消费者组各自持有自己的书签（offset）。

完整代码 `examples/mq/kafka_demo.py`：

```python
import json
import time
from kafka import KafkaConsumer, KafkaProducer

TOPIC = "order-events"
BOOTSTRAP = "localhost:9092"

def produce():
    producer = KafkaProducer(
        bootstrap_servers=BOOTSTRAP,
        value_serializer=lambda v: json.dumps(v, ensure_ascii=False).encode("utf-8"),
        key_serializer=lambda k: k.encode("utf-8"))
    for i in range(10):
        event = {"order_id": f"100{i}", "event": "created" if i % 2 == 0 else "paid", "seq": i}
        meta = producer.send(TOPIC, key="user-42", value=event).get(timeout=10)
        print(f"[写账] partition={meta.partition} offset={meta.offset} {event}")
    producer.flush()

def consume(group):
    consumer = KafkaConsumer(
        TOPIC, bootstrap_servers=BOOTSTRAP, group_id=group,
        auto_offset_reset="earliest",   # 新组从第一页开始读
        enable_auto_commit=False,       # 处理完再手动推进书签
        value_deserializer=lambda b: json.loads(b.decode("utf-8")),
        consumer_timeout_ms=5000)
    for record in consumer:
        print(f"[处理] partition={record.partition} offset={record.offset} value={record.value}")
        time.sleep(0.2)
        consumer.commit()               # 提交 offset（书签）
        print(f"[书签] {group} 推进到 {record.offset + 1}")
    consumer.close()
```

跑起来：

```bash
python examples/mq/kafka_demo.py produce

# 第一个「部门」：全量读 10 条
python examples/mq/kafka_demo.py consume --group mail-group

# 第二个「部门」：同样全量读 10 条，互不影响
python examples/mq/kafka_demo.py consume --group audit-group

# 第一个组再读一次：没有新消息了（书签已经翻到末尾）
python examples/mq/kafka_demo.py consume --group mail-group
```

**你会看到**：所有 10 条的 `partition` 完全相同（因为 key 相同），offset 从 0 递增到 9；两个组各自读到全量 10 条；同组第二次运行读不到旧消息。**消息读完并没有消失**——这正是「日志」和「队列」的分水岭。

::callout{type="tip" title="动手加深：倒带重放"}
把 `auto_offset_reset` 改成 `"latest"`，用一个新的 group 名在 `produce` 之后再启动，只能读到之后新写的记录；再换回 `"earliest"`，又可以从头倒带。这种「重放」能力是 Kafka 做实时数仓 / 回溯的根基。
::

### 6.3 RocketMQ：订单超时关闭（原生定时消息 + Ack）

**设计**：5.x 的 gRPC Proxy 让 Python 也能用官方 SDK；发一条「10 秒后才可见」的定时消息，演示电商最常用的「30 分钟未支付自动关闭」。

先建 Topic 和消费组（一次性）：

```bash
docker exec mq-lab-broker sh mqadmin updatetopic -t order-topic -c DefaultCluster -n mq-lab-namesrv:9876
docker exec mq-lab-broker sh mqadmin updateSubGroup -g order-group -c DefaultCluster -n mq-lab-namesrv:9876
```

完整代码 `examples/mq/rocketmq_demo.py`：

```python
import time
from rocketmq import ClientConfiguration, Credentials, Message, Producer, SimpleConsumer

ENDPOINTS = "localhost:8081"   # gRPC Proxy 端口
TOPIC = "order-topic"
GROUP = "order-group"

def config():
    return ClientConfiguration(ENDPOINTS, Credentials())  # 本地无 ACL，传空即可

def build_message(body, tag="order-event"):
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
        print(producer.send(build_message("订单 1001 已创建")))
    finally:
        producer.shutdown()

def delay():
    producer = Producer(config(), (TOPIC,))
    producer.startup()
    try:
        msg = build_message("订单 1001 十分钟未支付，请检查并关闭", tag="order-timeout")
        msg.delivery_timestamp = int(time.time()) + 10   # 5.x：任意精度定时投递
        print(f"[寄件] 现在 {time.strftime('%H:%M:%S')}，消息将在 10 秒后可见")
        producer.send(msg)
    finally:
        producer.shutdown()

def consume():
    consumer = SimpleConsumer(config(), GROUP)
    consumer.startup()
    try:
        consumer.subscribe(TOPIC)
        while True:
            messages = consumer.receive(32, 15)   # 长轮询，取走后 15 秒不可见
            for msg in messages or []:
                print(f"[处理] messageId={msg.message_id} body={msg.body.decode('utf-8')}")
                consumer.ack(msg)                 # 手动 Ack
    finally:
        consumer.shutdown()
```

跑起来（同样开两个终端）：

```bash
# 终端 A：先让消费者盯着
python examples/mq/rocketmq_demo.py consume

# 终端 B：先发普通消息，再发定时消息
python examples/mq/rocketmq_demo.py produce
python examples/mq/rocketmq_demo.py delay
```

**你会看到**：普通消息立刻被打印；定时消息发出后终端 A 静默 10 秒，然后才出现。**一行 `delivery_timestamp` 就是业务级能力**——RabbitMQ 要插件 + TTL + 死信组合，Kafka 得自己造轮子，RocketMQ 原生就有。

::callout{type="note" title="为什么本地要多起一个 Proxy 容器"}
RocketMQ 5.x 的多语言客户端走 gRPC（`8081`），Java 老客户端才直连 NameServer（`9876`）。这是 5.x 与 4.x 最重要的架构变化，也是初学者最常踩的坑。
::

### 6.4 三份代码放一起看，差异一目了然

| 观察点 | RabbitMQ 实验 | Kafka 实验 | RocketMQ 实验 |
| --- | --- | --- | --- |
| 发消息时写什么 | `exchange + routing_key` | `topic + key` | `topic + tag` |
| 谁决定消息给谁 | **Broker**（Exchange 绑定规则） | **消费者**（自己订阅哪个 topic/group） | **Broker**（Topic/Tag 过滤） |
| 消费完消息 | Ack 后删除 | 不删，只推进 offset | Ack 后标记已消费 |
| 同一消息能被读几次 | 一次（取走即删） | 无限次（换 group 就行） | 组内一次，可配置重试 |
| 这段演示最能说明 | 路由精细 | 重放与扩展 | 业务级特性（定时/事务） |
| 对应生产场景 | 发邮件 / 发短信 / 解耦 | 埋点 / 日志 / 数仓 | 订单超时 / 支付对账 |

照着跑完这 3 个实验，再回头看第 4 节的对比表，每一行你都能说出「哦，我亲眼见过」。

---

## 7 小结与动手任务

- 消息队列解决三大问题：**解耦、异步、削峰填谷**；通用概念就 6 个词：生产者、Broker、队列、消费者、Ack、持久化；
- **RabbitMQ = 邮局**：Exchange 四种路由、Ack 回执、死信队列，功能最全吞吐最低（万级），适合业务系统解耦；
- **Kafka = 流水账**：Partition + offset + Consumer Group，顺序写 + 零拷贝做到百万级吞吐，日志与大数据领域无可替代，但没有队列级精细投递；
- **RocketMQ = 集大成者**：Kafka 的存储架构 + 原生事务消息、延迟消息、重试/死信，为电商交易而生，Java 团队友好；
- 面试金句：**要路由选 Rabbit，要吞吐选 Kafka，要电商全家桶选 RocketMQ**；进阶答案是三者的哲学差异（队列 vs 日志 vs 集大成）。

**动手任务**

1. 用第 5 节的 Compose 把三套环境拉起来，在 `http://localhost:15672` 手动完成「建队列 → 发消息 → 收消息」，观察 Ack 状态；
2. 在 `rabbitmq_demo.py` 里加一个 `sms.queue` 绑定到 `order.paid`，验证「只有支付事件才触发短信」；
3. 在 Kafka 里把 `key` 改成按 `order_id` 哈希（不同 key），观察消息分散到多个 Partition 后**全局顺序不再保证**，但分区内仍有序；
4. 用 `rocketmq_demo.py delay` 发一条 10 秒定时消息，把 `delivery_timestamp` 改成 60 秒，观察消费端等待时间的变化；
5. 思考题 A：订单服务下单后要通知 5 个下游系统，其中短信服务经常挂。分别用三款 MQ 该怎么设计？哪个方案对「下游挂掉」最不敏感？（提示：想想谁的消息不会因为下游挂了就消失）
6. 思考题 B：「消息重复消费」为什么不是 MQ 的锅？写一个消费端的幂等方案伪代码（提示：唯一消息 ID + 数据库唯一键 + 事务）。
