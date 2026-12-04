/** 站点分类与系列的静态配置：与 content/ 目录一一对应。 */
export interface CategoryMeta {
  key: string
  name: string
  description: string
  icon: string
  color: string
}

export const CATEGORIES: CategoryMeta[] = [
  { key: 'redis-cluster', name: 'Redis 集群', description: 'Cluster 原理、3主3从搭建、常见坑', icon: 'Database', color: '#EF4444' },
  { key: 'mysql', name: 'MySQL', description: '主从复制、读写分离、索引优化', icon: 'Database', color: '#2563EB' },
  { key: 'jenkins', name: 'Jenkins', description: 'Pipeline 语法、共享库、生产治理', icon: 'GitCommit', color: '#F59E0B' },
  { key: 'docker', name: 'Docker', description: '镜像与容器、Compose 编排、部署实践', icon: 'Container', color: '#06B6D4' },
  { key: 'jwt', name: 'JWT', description: '无状态登录、双 token、黑名单踢下线', icon: 'Key', color: '#10B981' },
  { key: 'oauth2', name: 'OAuth2', description: '授权码模式、GitHub/Gitee 登录、OIDC', icon: 'Shield', color: '#8B5CF6' },
  { key: 'python-frameworks', name: 'Python 框架', description: 'FastAPI / Flask / Django 对比实战', icon: 'Code', color: '#0EA5E9' },
  { key: 'git', name: 'Git 实战', description: '常用命令、分支合并两种方式、分支分配模型、GitHub 练习仓库', icon: 'GitBranch', color: '#F05032' },
  { key: 'mq', name: '消息队列', description: 'RabbitMQ / Kafka / RocketMQ 各自从零到精通：环境搭建、核心机制、可靠性、生产实践，全部配 Python + Docker 可跑练习', icon: 'Inbox', color: '#F97316' },
  { key: 'practice', name: '后端进阶实战', description: '架构选型、接口设计、数据库缓存、鉴权安全、部署运维、性能排查六大模块，每个核心考点配可运行的在线演示，原理 + 实操一体', icon: 'GraduationCap', color: '#E11D48' },
  { key: 'ai', name: 'AI 编程', description: 'Vibe Coding 主流工具（Cursor / Claude Code / Copilot 等）工作流、上下文工程与增强版提示词模板库', icon: 'Sparkles', color: '#7C3AED' },
  // 新增 category 时：① 在 content/<key>/ 放 Markdown；② 在此登记；③ 同步 api/app/api/posts.py 的 VALID_CATEGORIES
]

export function getCategory(key: string): CategoryMeta | undefined {
  return CATEGORIES.find(c => c.key === key)
}

export interface SeriesMeta {
  /** 系列名与文章 frontmatter 的 series 字段一致 */
  key: string
  category: string
  title: string
  description: string
}

export const SERIES: SeriesMeta[] = [
  { key: 'redis-cluster-in-action', category: 'redis-cluster', title: 'Redis 集群实战', description: '从单机到 Cluster 3主3从的完整落地' },
  { key: 'mysql-replication', category: 'mysql', title: 'MySQL 主从与读写分离', description: '复制原理、搭建与验证' },
  { key: 'jenkins-pipeline', category: 'jenkins', title: 'Jenkins 生产级流水线', description: '从语法到共享库与治理' },
  { key: 'jwt-deep-dive', category: 'jwt', title: 'JWT 深入与踢下线', description: '本站正在使用的认证方案' },
  { key: 'auth-state-lab', category: 'jwt', title: '登录状态与踢下线·0基础', description: '用大白话讲清状态存储、JWT 踢人机制' },
  { key: 'redis-reliability-lab', category: 'redis-cluster', title: 'Redis 可靠性与集群实录', description: '数据可靠性阶梯 + 3主3从故障转移实录' },
  { key: 'deploy-in-action', category: 'docker', title: '本站部署实录', description: '从裸机到全栈上线：每条命令带注释，含 Redis Cluster 与 MySQL 主从配置详解' },
  { key: 'git-in-action', category: 'git', title: 'Git 命令实战入门', description: '常用命令、merge/rebase 两种合并、main/develop/release 分支分配、GitHub 练习仓库' },
  { key: 'mq-in-action', category: 'mq', title: '消息队列三驾马车·0基础', description: 'RabbitMQ、Kafka、RocketMQ 大章：生动比喻、三款对比、Python + Docker 动手实验室' },
  { key: 'rabbitmq-zero-to-hero', category: 'mq', title: 'RabbitMQ 从零到精通', description: '环境搭建 → 交换机路由 → 可靠性三板斧 → 延迟队列/仲裁队列/生产清单，每章配可跑练习' },
  { key: 'kafka-zero-to-hero', category: 'mq', title: 'Kafka 从零到精通', description: '核心概念 → 生产者深入 → 消费者与 Rebalance → 顺序/Exactly-Once/堆积治理' },
  { key: 'rocketmq-zero-to-hero', category: 'mq', title: 'RocketMQ 从零到精通', description: '架构部署 → 消息类型（定时/事务）→ 重试死信幂等 → 堆积治理与生产清单' },
  { key: 'backend-core-lab', category: 'practice', title: '后端核心考点实战', description: '架构选型、接口设计、数据库缓存、鉴权安全、部署运维、性能排查：每章配可运行在线演示' },
  { key: 'vibe-coding-in-action', category: 'ai', title: 'Vibe Coding 实战', description: '主流 AI 编程工具工作流、上下文工程与增强版提示词模板库' }
]

export function getSeries(key: string): SeriesMeta | undefined {
  return SERIES.find(s => s.key === key)
}
