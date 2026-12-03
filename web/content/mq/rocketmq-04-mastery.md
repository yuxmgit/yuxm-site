---
title: "04 · 进阶精通：堆积治理、监控与生产清单"
description: "RocketMQ 毕业章：Diff 堆积监控与治理路径、Dashboard/轨迹追踪、参数速查、生产 Checklist，以及订单超时+事务消息的综合实战。"
category: mq
series: rocketmq-zero-to-hero
seriesOrder: 4
tags: ["RocketMQ", "堆积", "监控", "Dashboard", "生产实践"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文的堆积治理、监控与生产清单出自独立教学项目 `fullstack-cluster-tutorial`，基于本地 `examples/mq/` 的 RocketMQ，本站并未原样复刻这套自建环境。本站 RocketMQ 演示接入的是腾讯云 TDMQ RocketMQ 5.x，走 gRPC Proxy 的 8080 端口，同地域同 VPC 内网，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 上一章：[可靠性](](/posts/mq/rocketmq-03-reliability)。毕业站：把 RocketMQ 用到生产水准。

## 1. 堆积治理：盯住 Diff

Dashboard Consumer 页的 **Diff Total** = 生产总量 − 消费总量 = 当前堆积量。RocketMQ 的底气是 CommitLog 顺序写——**堆积亿级不影响写入**，要治的是「消费跟不上」：

| 情形 | 处置 |
| --- | --- |
| 消费 TPS 低于生产 TPS | 扩消费者实例（消费者数 ≤ 队列数，不够先扩队列） |
| 单条消息处理慢 | 批量化、异步化、拆分重逻辑 |
| 偶发洪峰 | 提前扩容 + 告警阈值（如 Diff > 10 万） |
| 毒消息卡队列 | 定位后跳过（Dashboard 可重置 offset 跳过堆积段） |
| 大面积滞后需追赶 | `mqadmin resetOffset` 重置消费位点或临时提高消费并发 |

**扩容顺序**：先确认队列数（`mqadmin updateTopic -r 8 -w 8` 增加读写队列）→ 再扩消费者实例 → 观察 TPS 曲线。

## 2. 监控与排障工具链

| 工具 | 用途 |
| --- | --- |
| **Dashboard（8180）** | Topic/Consumer/消息轨迹一页看全，日常主力 |
| `mqadmin consumerProgress` | 命令行查堆积 |
| `mqadmin queryMsgById / queryMsgByKey` | 精确查一条消息的状态与落点 |
| **Message Trace（消息轨迹）** | 开启 `traceTopicEnable=true` 后，能看「发送→存储→消费」每步耗时，定位「哪一环慢」 |
| Prometheus + rocketmq-exporter | 指标进 Grafana：TPS、Diff、Broker 水位 |

排障黄金路径：**Consumer 页看 Diff 与 TPS → Message 页按 Key 查样本消息 → Message Trace 看单条时间线 → Broker 日志**。

## 3. 参数速查表（生产版）

| 参数 | 建议值 | 说明 |
| --- | --- | --- |
| Broker 刷盘 | `SYNC_FLUSH`（交易）/ `ASYNC_FLUSH`（日志） | 同步刷盘约损 20~30% 吞吐 |
| 主从复制 | `SYNC_MASTER` | 配合同步刷盘才敢说「消息不丢」 |
| 消费线程数 | `consumeThreadMin/Max`：20~64 | 消费提速的第一旋钮 |
| `maxReconsumeTimes` | 5~16 | 重试太多会拖垮下游，按业务定 |
| autoCreateTopicEnable | **false** | 防「拼错 Topic 静默建新」，队列规划靠 mqadmin |
| 消息大小 | 默认 4MB | 大文件走对象存储，MQ 里只传引用 |
| JVM | Broker 堆 8G 起，页缓存另留 | 小机器用 `JAVA_OPT_EXT` 调小再上 |

## 4. 生产 Checklist

- [ ] 交易 Topic：同步刷盘 + 同步复制 + 同步发送
- [ ] 消费端幂等（唯一键/状态机）——重试机制必带来重复
- [ ] 死信队列 `%DLQ%*` 接告警，有专人每周清
- [ ] 堆积告警阈值（Diff）与应急预案写进值班手册
- [ ] 关闭自动建 Topic，队列数按 3 年流量规划
- [ ] 消息轨迹开启（至少核心 Topic）
- [ ] 事务消息配本地事务记录表，回查有据可答

## 5. 综合实战：订单超时关闭 + 支付事件链

把本系列串成一条真实业务链：

1. **下单**：订单服务写订单表 → 发事务消息「扣库存」（第 2 章半消息+回查）；
2. **超时**：发 30 分钟定时消息进 `order-timeout` Topic（第 2 章）；
3. **到点**：SimpleConsumer 收到，检查订单状态——已支付则 Ack 跳过（第 3 章幂等/状态机）；未支付则关单；
4. **关单失败**：不 Ack，Broker 自动重试 16 次 → 死信 + 告警（第 3 章）；
5. **支付成功**：发 `order-paid` Tag 消息 → 积分/短信服务各自消费（第 1 章过滤）；
6. **运维**：Consumer 页盯 Diff，堆积超阈值告警（本章）。

## 6. 毕业清单

- [ ] 说清 NameServer/Broker/Proxy 的职责与 4.x→5.x 的接入变化
- [ ] 用 Python 完成「定时消息 + 手动 Ack + 不 Ack 观察重投」全流程
- [ ] 画出事务消息的完整时序图（含回查）
- [ ] 解释 `%RETRY%` 与 `%DLQ%` 两个自动队列的机制
- [ ] 拿到「堆积告警」能按本章路径 10 分钟内定位原因

**回看**：三个系列学完，回到[《消息队列三驾马车·0基础》](/posts/mq/mq-101-rabbitmq-kafka-rocketmq)再看一次对比表——每一行你都有了亲手实验的记忆。选型不再是背参数，而是「我用过」。
