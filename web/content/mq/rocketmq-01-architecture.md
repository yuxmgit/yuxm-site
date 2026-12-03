---
title: "01 · 架构与部署：NameServer、Broker 与第一条消息"
description: "RocketMQ 从零开始：组件架构图解、4.x 与 5.x 差异、Docker 一键部署（NameServer+Broker+Proxy）、mqadmin 建主题、Python 收发第一条消息、Dashboard 导览。"
category: mq
series: rocketmq-zero-to-hero
seriesOrder: 1
tags: ["RocketMQ", "消息队列", "NameServer", "Broker", "Python", "Docker"]
date: 2026-12-01
sourceRepo: https://github.com/yuxiangming/fullstack-cluster-tutorial
---

> **本站对照**：本文用本地 `examples/mq/docker-compose.yml` 搭 NameServer+Broker+Proxy（5.x 的 gRPC 端口是 8081），出自独立教学项目 `fullstack-cluster-tutorial`，本站并未原样复刻这套本地集群。本站 RocketMQ 演示接入的是腾讯云 TDMQ RocketMQ 5.x，走 gRPC Proxy 的 8080 端口（与教程本地的 8081 不同），同地域同 VPC 内网，代码在 `api/app/` 的 mq 相关模块，数据在演示表 `mq_demo_events`。后台 `/admin/mq` 采用 `MQ_MODE=auto`：配了凭据试云端、失败降级内存模拟，凭据在 `deploy/.env`，属于演示流水线而非生产级 MQ 业务。

> 本系列共 4 章：① 架构与部署 → ② 消息类型实战 → ③ 可靠性（重试/死信/幂等）→ ④ 堆积治理与生产清单。配套代码 `examples/mq/rocketmq_exercises.py`。选型背景见[《消息队列三驾马车·0基础》](/posts/mq/mq-101-rabbitmq-kafka-rocketmq)。

## 0. RocketMQ 是什么（30 秒版）

阿里巴巴为双 11 打造、后捐给 Apache 的消息队列：**存储架构学 Kafka（顺序写、抗堆积），功能语义学 RabbitMQ（延迟、重试、死信全家桶），外加独门的「事务消息」**。Java 栈、交易型业务（订单/支付/库存）的最均衡选择。

## 1. 组件架构：四个角色一张图

```
Producer ──▶ Proxy (gRPC 接入层, 5.x 新增)
                 │
                 ▼
            NameServer（轻量注册中心：只记录"Broker 都活着"，无状态、可多实例）
                 │
                 ▼
            Broker 主/从（消息真存这里：CommitLog 顺序写 + ConsumeQueue 索引）
                 │
                 ▼
            Consumer（拉取消费；重试队列/死信队列由 Broker 自动维护）
```

| 角色 | 职责 | 类比 |
| --- | --- | --- |
| NameServer | 注册中心，几乎无状态 | 更轻量的 etcd |
| Broker | 存储与投递 | 驿站仓库 |
| Proxy（5.x） | gRPC 接入，多语言客户端都连它 | 邮局的营业窗口 |
| Dashboard | 可视化控制台 | 监控大屏 |

:::callout{type="warning" title="4.x vs 5.x 最大的坑"}
4.x 客户端直连 Broker（9876 是 NameServer）；5.x 新增 Proxy，**多语言客户端连的是 Proxy 的 gRPC 端口 8081**。Python 实验报「连接失败」九成是 endpoints 填错成 9876。
:::

## 2. 一键部署

```bash
docker compose -f examples/mq/docker-compose.yml up -d namesrv broker proxy rocketmq-dashboard
pip install rocketmq-python-client
```

等约 30 秒（NameServer → Broker → Proxy 依次启动），Dashboard 在 `http://localhost:8180`。

## 3. mqadmin：先学会命令行

Topic 不是发消息时自动建的（生产建议关闭 autoCreate），手动建：

```bash
# 建 Topic
docker exec mq-lab-broker sh mqadmin updatetopic \
  -t exercises-topic -c DefaultCluster -n mq-lab-namesrv:9876

# 建消费组
docker exec mq-lab-broker sh mqadmin updateSubGroup \
  -g exercises-group -c DefaultCluster -n mq-lab-namesrv:9876

# 集群状态
docker exec mq-lab-broker sh mqadmin clusterList -n mq-lab-namesrv:9876
```

## 4. Python 收发第一条消息

完整代码在 `examples/mq/rocketmq_exercises.py`，核心逻辑：

```python
from rocketmq import ClientConfiguration, Credentials, Message, Producer, SimpleConsumer

ENDPOINTS = "localhost:8081"          # gRPC Proxy，不是 NameServer 的 9876！
TOPIC, GROUP = "exercises-topic", "exercises-group"
config = ClientConfiguration(ENDPOINTS, Credentials())

# 生产者：send 返回回执（message_id/status），失败抛异常
producer = Producer(config, (TOPIC,))
producer.startup()
msg = Message()
msg.topic = TOPIC
msg.body = "第一条消息".encode("utf-8")
msg.tag = "order-created"             # Tag：二级分类，消费端可按 Tag 过滤
msg.keys = "order-1001"               # Keys：业务键，Dashboard 可按它查消息
receipt = producer.send(msg)
producer.shutdown()

# 消费者：SimpleConsumer 长轮询 + 手动 Ack
consumer = SimpleConsumer(config, GROUP)
consumer.startup()
consumer.subscribe(TOPIC)
while True:
    messages = consumer.receive(32, 15)   # 最多 32 条；15 秒不可见时间
    for m in messages or []:
        print(m.message_id, m.body.decode())
        consumer.ack(m)                   # 处理完才签收；不 Ack 到期会重投
```

跑起来（**开两个终端**）：

```bash
python examples/mq/rocketmq_exercises.py consume    # 终端 A：先消费
python examples/mq/rocketmq_exercises.py produce    # 终端 B：发 3 条
```

## 5. 三种消费模型（5.x）

| 模型 | 特点 | 场景 |
| --- | --- | --- |
| PushConsumer | 框架回调，自动收 | Web 服务里最常用 |
| **SimpleConsumer** | 显式 receive/ack，节奏自控 | 本系列练习用它 |
| PullConsumer | 完全自己拉 | 大数据同步类 |

三者底层同协议，区别只是「谁来控制消费节奏」。

## 6. Dashboard 导览（`http://localhost:8180`）

- **Topic 页**：消息量曲线、队列数、读写权限；
- **Message 页**：按 Key/MessageId 查一条消息的「生产→存储→消费」全链路，排障神器；
- **Consumer 页**：**Diff（堆积量）与消费 TPS**——第 4 章堆积治理的主战场。

## 7. 常见坑

1. **Proxy 没起来**：它是最后启动的，`docker compose logs proxy` 确认；
2. **endpoints 填成 9876**：那是 NameServer，gRPC 客户端要连 8081；
3. **Topic 不存在报错**：先跑第 3 节的 mqadmin 命令；
4. **内存不足**：Broker 默认 JVM 堆 8G，小机器要改启动参数（compose 生产化时用 `JAVA_OPT_EXT` 调小）。

## 8. 本章练习

1. 完成「建 Topic → 发消息 → 消费 → Ack」全流程，在 Dashboard Message 页用 MessageId 查到这条消息的轨迹；
2. 把 `msg.keys` 换成不同订单号发 5 条，在 Dashboard 按 Key 搜索；
3. 消费端把 `subscribe(TOPIC)` 改成 `subscribe(TOPIC, "order-timeout")`，发多种 Tag 验证只收到定时事件；
4. 故意把 ENDPOINTS 改成 `localhost:9876`，观察报错——记住这个坑；
5. 思考题：NameServer 为什么可以无状态、挂一台也没事？（提示：它只是路由表，Broker 每 30 秒上报一次）

下一章：[《02 · 消息类型实战》](](/posts/mq/rocketmq-02-message-types)——定时、顺序、事务消息。
