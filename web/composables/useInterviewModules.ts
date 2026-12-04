/** 面试复习六大模块的静态配置：与 content/interview/ 目录及演示组件一一对应。 */
export interface InterviewModuleMeta {
  /** 模块 key，即 /interview/[module] 路由参数，也是 content/interview/<key>.md 的文件名 */
  key: string
  name: string
  description: string
  /** 覆盖的高频考点（卡片上展示） */
  topics: string[]
  /** 对应演示组件名（components/interview/ 下自动导入） */
  demoComponent: string
  icon: string
  color: string
}

export const INTERVIEW_MODULES: InterviewModuleMeta[] = [
  {
    key: 'backend-architecture',
    name: '后端架构与技术选型',
    description: '单体→微服务演进、架构风格、技术选型方法论、中间件选型对比',
    topics: ['单体 vs 微服务', '选型评估维度与权重', 'API 网关 / 服务治理', '一致性方案选型'],
    demoComponent: 'InterviewArchDemo',
    icon: 'Network',
    color: '#E11D48'
  },
  {
    key: 'api-design',
    name: '接口设计与数据交互',
    description: 'REST 规范、统一响应、版本化、幂等性、限流、错误码体系',
    topics: ['RESTful 设计规范', '幂等性实现', '限流算法对比', '接口版本与兼容'],
    demoComponent: 'InterviewApiDemo',
    icon: 'Plug',
    color: '#F59E0B'
  },
  {
    key: 'db-cache',
    name: '数据库与缓存',
    description: '索引与执行计划、事务隔离、主从读写分离、缓存三大问题、深分页',
    topics: ['缓存穿透/击穿/雪崩', '深分页优化', '索引与慢 SQL', '主从与一致性'],
    demoComponent: 'InterviewDbCacheDemo',
    icon: 'Database',
    color: '#2563EB'
  },
  {
    key: 'auth-security',
    name: '鉴权与安全',
    description: 'Session vs JWT、双 token、踢下线、OAuth2、口令存储、常见攻击防御',
    topics: ['JWT 结构与校验', '口令哈希方案对比', 'SQL 注入 / XSS / CSRF', '本站 JWT 实践印证'],
    demoComponent: 'InterviewAuthDemo',
    icon: 'Shield',
    color: '#10B981'
  },
  {
    key: 'deploy-ops',
    name: '部署与运维',
    description: 'Docker/Compose、Nginx、HTTPS、CI/CD 流水线、灰度发布与回滚',
    topics: ['灰度发布与自动回滚', '蓝绿 / 滚动对比', '零停机发布要点', '可观测性三支柱'],
    demoComponent: 'InterviewOpsDemo',
    icon: 'Rocket',
    color: '#8B5CF6'
  },
  {
    key: 'perf-troubleshoot',
    name: '性能优化与故障排查',
    description: '并发模型、N+1、缓存命中、耗时瀑布分析、线上排查方法论',
    topics: ['串行 vs 并发 IO', 'N+1 查询治理', '慢接口瀑布分解', 'CPU 飙高排查套路'],
    demoComponent: 'InterviewPerfDemo',
    icon: 'Gauge',
    color: '#0EA5E9'
  }
]

export function getInterviewModule(key: string): InterviewModuleMeta | undefined {
  return INTERVIEW_MODULES.find(m => m.key === key)
}
