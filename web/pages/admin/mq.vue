<script setup lang="ts">
// 消息队列看板：三款云 MQ 接入状态、演示流水线、消费统计、近 30 分钟趋势与事件流水
// 纯 div/SVG 图表无额外依赖；未配置云队列时后端自动降级为内存模拟，流程照常可演示
import { Activity, ArrowRight, CheckCircle2, Clock, Inbox, Loader2, Pause, Play, RefreshCw, Send, Server, Timer, Trash2, XCircle, Zap } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { authFetch } = useAuth()

type QueueKey = 'rabbitmq' | 'kafka' | 'rocketmq'
const queueKeys: QueueKey[] = ['rabbitmq', 'kafka', 'rocketmq']
const FALLBACK_COLORS: Record<QueueKey, string> = { rabbitmq: '#F97316', kafka: '#2563EB', rocketmq: '#10B981' }

interface QueueStat { total: number; consumed: number; pending: number; failed: number; avgLatencyMs: number; lastConsumedAt: string | null; successRate: number }
interface RuntimeQueue {
  mode: string; ready: boolean; consumerAlive: boolean; lastError: string; lastEventAt: string | null
  lastLatencyMs: number | null; published: number; consumed: number; cooldownLeft: number
  endpoint: string; configured: boolean
  meta: { label: string; scene: string; consumer: string; color: string }
}
interface TrendRow { time: string; rabbitmq: number; kafka: number; rocketmq: number }
interface Overview {
  queues: Record<string, QueueStat>
  summary: { events: number; messages: number; consumed: number; pending: number; failed: number; cloud: number; simulation: number }
  trend: TrendRow[]
  runtime: { mode: string; queues: Record<string, RuntimeQueue> }
  config: {
    mode: string; demoDelaySeconds: number
    rabbitmq: { vhost: string; exchange: string; queue: string; configured: boolean }
    kafka: { topic: string; group: string; securityProtocol: string; configured: boolean }
    rocketmq: { topic: string; group: string; configured: boolean }
  }
}
interface EventRow {
  id: number; traceId: string; queue: string; eventType: string; orderId: string
  status: string; mode: string; routing: string; consumer: string
  latencyMs: number | null; error: string; publishedAt: string | null; consumedAt: string | null
}

const overview = ref<Overview | null>(null)
const events = ref<EventRow[]>([])
const total = ref(0)
const loading = ref(true)
const publishing = ref(false)
const errorMsg = ref('')
const autoRefresh = ref(true)
const autoDemo = ref(false)
const form = reactive({ event_type: 'order.created', count: 1, order_id: '' })
const modes = ['auto', 'cloud', 'simulation']

let refreshTimer: ReturnType<typeof setInterval> | null = null
let demoTimer: ReturnType<typeof setInterval> | null = null

const loadAll = async () => {
  try {
    const [o, e] = await Promise.all([
      authFetch<Overview>('/api/admin/mq/overview'),
      authFetch<{ items: EventRow[]; total: number }>('/api/admin/mq/events?size=20')
    ])
    overview.value = o
    events.value = e.items
    total.value = e.total
    errorMsg.value = ''
  } catch (err: any) {
    errorMsg.value = err?.data?.message || '加载失败，请检查后端接口'
  } finally {
    loading.value = false
  }
}

const publish = async (silent = false) => {
  if (!silent) publishing.value = true
  try {
    await authFetch('/api/admin/mq/publish', {
      method: 'POST',
      body: { event_type: form.event_type, count: Number(form.count) || 1, order_id: form.order_id.trim() }
    })
    await new Promise(r => setTimeout(r, 500))
    await loadAll()
  } catch (err: any) {
    errorMsg.value = err?.data?.message || '发送失败'
  } finally {
    if (!silent) publishing.value = false
  }
}

const switchMode = async (mode: string) => {
  try {
    await authFetch('/api/admin/mq/mode', { method: 'POST', body: { mode } })
    await loadAll()
  } catch (err: any) {
    errorMsg.value = err?.data?.message || '模式切换失败'
  }
}

const resetData = async () => {
  if (!window.confirm('清空全部演示事件数据？（只删 mq_demo_events 表，不影响业务数据）')) return
  try {
    await authFetch('/api/admin/mq/reset', { method: 'POST' })
    await loadAll()
  } catch (err: any) {
    errorMsg.value = err?.data?.message || '清空失败'
  }
}

const stopRefresh = () => { if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null } }
const startRefresh = () => { stopRefresh(); if (autoRefresh.value) refreshTimer = setInterval(loadAll, 5000) }
watch(autoRefresh, startRefresh)
watch(autoDemo, v => {
  if (demoTimer) { clearInterval(demoTimer); demoTimer = null }
  if (v) demoTimer = setInterval(() => publish(true), 6000)
})
onMounted(() => { loadAll(); startRefresh() })
onUnmounted(() => { stopRefresh(); if (demoTimer) clearInterval(demoTimer) })

const statOf = (q: QueueKey): QueueStat | undefined => overview.value?.queues?.[q]
const rtOf = (q: QueueKey): RuntimeQueue | undefined => overview.value?.runtime?.queues?.[q]
const colorOf = (q: QueueKey) => rtOf(q)?.meta?.color || FALLBACK_COLORS[q]
const maxTrend = computed(() => Math.max(1, ...(overview.value?.trend || []).flatMap(r => queueKeys.map(q => r[q]))))
const barHeight = (r: TrendRow, q: QueueKey) => `${Math.max((r[q] / maxTrend.value) * 84, 2)}px`
const fmtTime = (iso: string | null) => iso ? iso.replace('T', ' ').slice(0, 19) : '—'

const STATUS_CLASSES: Record<string, string> = {
  consumed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  failed: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
}
const statusClass = (s: string) => STATUS_CLASSES[s] || 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
const colorOfKey = (key: string) => FALLBACK_COLORS[key as QueueKey] || '#64748B'

const configLines = (q: QueueKey): string[] => {
  const c = overview.value?.config
  if (!c) return []
  if (q === 'rabbitmq') return [`Vhost: ${c.rabbitmq.vhost}`, `Exchange: ${c.rabbitmq.exchange}`, `Queue: ${c.rabbitmq.queue}`, `接入参数: ${c.rabbitmq.configured ? '已配置' : '未配置'}`]
  if (q === 'kafka') return [`Topic: ${c.kafka.topic}`, `Group: ${c.kafka.group}`, `协议: ${c.kafka.securityProtocol}`, `接入参数: ${c.kafka.configured ? '已配置' : '未配置'}`]
  return [`Topic: ${c.rocketmq.topic}`, `Group: ${c.rocketmq.group}`, `定时延迟: ${c.demoDelaySeconds}s`, `接入参数: ${c.rocketmq.configured ? '已配置' : '未配置'}`]
}

const summaryCards = computed(() => {
  const s = overview.value?.summary
  return [
    { label: '演示事件', value: s?.events ?? 0, icon: Zap, color: '#8B5CF6' },
    { label: '链路消息', value: s?.messages ?? 0, icon: Inbox, color: '#0EA5E9' },
    { label: '已消费', value: s?.consumed ?? 0, icon: CheckCircle2, color: '#10B981' },
    { label: '待消费', value: s?.pending ?? 0, icon: Clock, color: '#F59E0B' },
    { label: '失败', value: s?.failed ?? 0, icon: XCircle, color: '#EF4444' },
    { label: '云端 / 模拟', value: `${s?.cloud ?? 0} / ${s?.simulation ?? 0}`, icon: Server, color: '#2563EB' }
  ]
})
</script>

<template>
  <div class="animate-fade-in">
    <div class="mb-6 flex flex-wrap items-center gap-3">
      <h1 class="text-xl font-semibold">消息队列</h1>
      <span v-if="overview" class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-500 dark:bg-slate-700 dark:text-slate-300">
        运行模式：{{ overview.runtime.mode }}
      </span>
      <span v-if="overview && !overview.summary.cloud && overview.summary.messages" class="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
        当前为内存模拟演示（云参数未配置或连接失败自动降级）
      </span>
      <div class="ml-auto flex items-center gap-2">
        <label class="flex cursor-pointer items-center gap-1.5 text-xs text-slate-500">
          <input v-model="autoRefresh" type="checkbox" class="accent-primary-brand" />自动刷新(5s)
        </label>
        <button class="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-500 hover:border-primary-brand hover:text-primary-brand dark:border-slate-600" @click="loadAll"><RefreshCw class="h-3.5 w-3.5" />刷新</button>
        <button class="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-400 hover:border-rose-400 hover:text-rose-500 dark:border-slate-600" @click="resetData"><Trash2 class="h-3.5 w-3.5" />清空</button>
      </div>
    </div>

    <p v-if="errorMsg" class="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-600 dark:bg-rose-900/20 dark:text-rose-300">{{ errorMsg }}</p>
    <div v-if="loading" class="site-card p-12 text-center text-slate-400"><Loader2 class="mx-auto h-6 w-6 animate-spin" />加载中…</div>

    <template v-else-if="overview">
      <!-- 演示流程 -->
      <div class="site-card mb-6 p-5">
        <h2 class="mb-4 flex items-center gap-2 text-base font-semibold"><Activity class="h-4 w-4 text-primary-brand" />演示流程 · 订单事件流水线</h2>
        <div class="flex flex-col gap-4 lg:flex-row lg:items-stretch">
          <div class="rounded-xl border border-dashed border-primary-brand/40 bg-primary-brand/5 p-4 lg:w-52">
            <p class="text-xs text-slate-400">事件源</p>
            <p class="mt-1 text-sm font-semibold">订单事件 Producer</p>
            <p class="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">一条订单事件同时投递三条链路，用三款 MQ 各做最擅长的环节；消费结果统一写 MySQL，本页面实时统计。</p>
            <p class="mt-3 font-mono text-[11px] text-primary-brand">order.created / paid / timeout</p>
          </div>
          <div class="hidden items-center text-slate-300 lg:flex"><ArrowRight class="h-5 w-5" /></div>
          <div class="grid flex-1 grid-cols-1 gap-3 md:grid-cols-3">
            <div v-for="q in queueKeys" :key="q" class="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div class="mb-2 flex items-center gap-2">
                <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: colorOf(q) }" />
                <span class="text-sm font-semibold">{{ rtOf(q)?.meta?.label || q }}</span>
                <span class="ml-auto rounded px-1.5 py-0.5 text-[10px]" :class="rtOf(q)?.mode === 'cloud' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'">{{ rtOf(q)?.mode === 'cloud' ? '云端' : '模拟' }}</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ rtOf(q)?.meta?.scene }}</p>
              <p class="mt-2 flex items-center gap-1 font-mono text-[11px] text-slate-400"><ArrowRight class="h-3 w-3" />{{ rtOf(q)?.meta?.consumer }}</p>
              <p class="mt-2 text-xs">已消费 <span class="font-bold" :style="{ color: colorOf(q) }">{{ statOf(q)?.consumed ?? 0 }}</span> 条<span class="ml-2 text-slate-400">待消费 {{ statOf(q)?.pending ?? 0 }}</span></p>
            </div>
          </div>
        </div>
      </div>

      <!-- 一键发送 -->
      <div class="site-card mb-6 p-5">
        <h2 class="mb-3 flex items-center gap-2 text-base font-semibold"><Send class="h-4 w-4 text-primary-brand" />一键发送演示事件</h2>
        <div class="flex flex-wrap items-center gap-2">
          <select v-model="form.event_type" class="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600">
            <option value="order.created">order.created · 下单</option>
            <option value="order.paid">order.paid · 支付</option>
            <option value="order.timeout">order.timeout · 超时</option>
          </select>
          <input v-model.number="form.count" type="number" min="1" max="50" class="w-20 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600" />
          <input v-model="form.order_id" type="text" placeholder="订单号（留空自动生成）" class="w-52 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600" />
          <button class="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="publishing" @click="publish()"><Send class="h-3.5 w-3.5" />{{ publishing ? '发送中…' : '发送演示事件' }}</button>
          <button class="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-500 hover:border-primary-brand hover:text-primary-brand dark:border-slate-600" @click="autoDemo = !autoDemo">
            <Play v-if="!autoDemo" class="h-3.5 w-3.5" /><Pause v-else class="h-3.5 w-3.5" />{{ autoDemo ? '停止自动流量' : '自动演示流量(6s)' }}
          </button>
          <div class="ml-auto flex items-center gap-1 text-[11px] text-slate-400">
            模式：
            <button v-for="m in modes" :key="m" class="cursor-pointer rounded px-2 py-1 font-mono" :class="overview.runtime.mode === m ? 'bg-primary-brand text-white' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700'" @click="switchMode(m)">{{ m }}</button>
          </div>
        </div>
        <p class="mt-2 text-[11px] text-slate-400">每次发送 1 个事件 = 3 条链路消息；RocketMQ 链路固定 {{ overview.config.demoDelaySeconds }} 秒定时消息，可在下方流水看到「待消费 → 已消费」的全过程。</p>
      </div>

      <!-- 汇总 -->
      <div class="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <div v-for="c in summaryCards" :key="c.label" class="site-card p-4">
          <div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">{{ c.label }}</span><component :is="c.icon" class="h-4 w-4" :style="{ color: c.color }" /></div>
          <p class="mt-1.5 text-2xl font-bold">{{ c.value }}</p>
        </div>
      </div>

      <!-- 三队列状态 -->
      <div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div v-for="q in queueKeys" :key="q" class="site-card p-5">
          <div class="mb-3 flex items-center gap-2">
            <span class="h-3 w-3 rounded-full" :style="{ backgroundColor: colorOf(q) }" />
            <h3 class="text-sm font-semibold">{{ rtOf(q)?.meta?.label || q }}</h3>
            <span class="ml-auto flex items-center gap-1 text-[11px]" :class="rtOf(q)?.mode === 'cloud' ? 'text-emerald-500' : 'text-amber-500'">
              <CheckCircle2 v-if="rtOf(q)?.mode === 'cloud'" class="h-3.5 w-3.5" />
              <Timer v-else class="h-3.5 w-3.5" />
              {{ rtOf(q)?.mode === 'cloud' ? '云端已连接' : (rtOf(q)?.configured ? '云端重试中/模拟' : '内存模拟') }}
            </span>
          </div>
          <p class="mb-3 truncate font-mono text-[11px] text-slate-400" :title="rtOf(q)?.endpoint || ''">接入点：{{ rtOf(q)?.endpoint || '未配置（模拟）' }}</p>
          <div class="mb-3 grid grid-cols-4 gap-2 text-center">
            <div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold">{{ statOf(q)?.total ?? 0 }}</p><p class="text-[10px] text-slate-400">总量</p></div>
            <div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold text-emerald-500">{{ statOf(q)?.consumed ?? 0 }}</p><p class="text-[10px] text-slate-400">已消费</p></div>
            <div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold text-amber-500">{{ statOf(q)?.pending ?? 0 }}</p><p class="text-[10px] text-slate-400">待消费</p></div>
            <div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold text-rose-500">{{ statOf(q)?.failed ?? 0 }}</p><p class="text-[10px] text-slate-400">失败</p></div>
          </div>
          <div class="mb-2 flex items-center justify-between text-[11px]"><span class="text-slate-400">消费成功率 {{ statOf(q)?.successRate ?? 0 }}%</span><span class="text-slate-400">平均延迟 {{ statOf(q)?.avgLatencyMs ?? 0 }} ms</span></div>
          <div class="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full transition-all duration-500" :style="{ width: `${statOf(q)?.successRate ?? 0}%`, backgroundColor: colorOf(q) }" /></div>
          <p class="text-[11px] text-slate-400">最近消费：{{ fmtTime(statOf(q)?.lastConsumedAt || null) }} · 消费者 {{ rtOf(q)?.consumerAlive ? '在线' : '离线' }}</p>
          <p v-if="rtOf(q)?.lastError" class="mt-2 line-clamp-2 rounded bg-rose-50 p-2 text-[10px] text-rose-500 dark:bg-rose-900/20">{{ rtOf(q)?.lastError }}<span v-if="rtOf(q)?.cooldownLeft">（{{ rtOf(q)?.cooldownLeft }}s 后重试云端）</span></p>
        </div>
      </div>

      <!-- 趋势 -->
      <div class="site-card mb-6 p-5">
        <h2 class="mb-4 flex items-center gap-2 text-base font-semibold"><Activity class="h-4 w-4 text-primary-brand" />近 30 分钟消费趋势
          <span class="ml-auto flex gap-3 text-[11px] font-normal text-slate-400"><span v-for="q in queueKeys" :key="q" class="flex items-center gap-1"><i class="h-2 w-2 rounded-sm" :style="{ backgroundColor: colorOf(q) }" />{{ rtOf(q)?.meta?.label || q }}</span></span>
        </h2>
        <div class="flex h-24 items-end gap-1">
          <div v-for="(r, i) in overview.trend" :key="i" class="group relative flex min-w-0 flex-1 items-end justify-center gap-px" :title="`${r.time} · Rabbit ${r.rabbitmq} / Kafka ${r.kafka} / Rocket ${r.rocketmq}`">
            <div v-for="q in queueKeys" :key="q" class="w-1/4 rounded-t transition-all" :style="{ height: barHeight(r, q), backgroundColor: colorOf(q) }" />
          </div>
        </div>
        <p class="mt-2 text-[10px] text-slate-400">{{ overview.trend[0]?.time }} — {{ overview.trend[overview.trend.length - 1]?.time }}（每分钟成功消费数，UTC）</p>
      </div>

      <!-- 事件流水 -->
      <div class="site-card mb-6 p-5">
        <h2 class="mb-3 flex items-center gap-2 text-base font-semibold"><Clock class="h-4 w-4 text-primary-brand" />最近事件流水<span class="text-xs font-normal text-slate-400">（共 {{ total }} 条）</span></h2>
        <div v-if="!events.length" class="py-8 text-center text-sm text-slate-400">还没有演示事件，点上方「发送演示事件」立即跑一遍完整流程</div>
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[860px] text-left text-xs">
            <thead class="border-b border-slate-200 text-slate-400 dark:border-slate-700"><tr><th class="py-2 pr-3">时间</th><th class="pr-3">Trace</th><th class="pr-3">队列</th><th class="pr-3">事件 / 订单</th><th class="pr-3">状态</th><th class="pr-3">模式</th><th class="pr-3">延迟</th><th>路由 / 说明</th></tr></thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-700/60">
              <tr v-for="e in events" :key="e.id" class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                <td class="whitespace-nowrap py-2 pr-3 font-mono text-[11px] text-slate-400">{{ fmtTime(e.publishedAt) }}</td>
                <td class="pr-3 font-mono text-[11px] text-slate-500">{{ e.traceId }}</td>
                <td class="pr-3"><span class="rounded px-1.5 py-0.5 text-[10px] text-white" :style="{ backgroundColor: colorOfKey(e.queue) }">{{ e.queue }}</span></td>
                <td class="pr-3"><span class="font-mono">{{ e.eventType }}</span><span class="ml-1 text-slate-400">{{ e.orderId }}</span></td>
                <td class="pr-3"><span class="rounded px-1.5 py-0.5 text-[10px]" :class="statusClass(e.status)">{{ e.status }}</span></td>
                <td class="pr-3 text-[11px]" :class="e.mode === 'cloud' ? 'text-emerald-500' : 'text-slate-400'">{{ e.mode }}</td>
                <td class="pr-3 font-mono text-[11px]">{{ e.latencyMs !== null ? `${e.latencyMs}ms` : '—' }}</td>
                <td class="max-w-[240px] truncate text-[11px] text-slate-400" :title="e.error || e.routing">{{ e.error || e.routing || '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 接入提示 -->
      <div class="site-card p-5">
        <h2 class="mb-3 flex items-center gap-2 text-base font-semibold"><Server class="h-4 w-4 text-primary-brand" />云队列接入提示</h2>
        <div class="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div v-for="q in queueKeys" :key="q" class="rounded-lg bg-slate-50 p-3 text-[11px] dark:bg-slate-700/50">
            <p class="mb-1.5 font-semibold">{{ rtOf(q)?.meta?.label || q }}</p>
            <p v-for="line in configLines(q)" :key="line" class="font-mono text-slate-500 dark:text-slate-400">{{ line }}</p>
          </div>
        </div>
        <p class="text-[11px] leading-5 text-slate-400">
          参数写在服务器 <code class="font-mono text-slate-500">/opt/yuxm-site/deploy/.env</code>（模板见仓库根目录 <code class="font-mono text-slate-500">.env.example</code> 末尾），Jenkins 部署时 cp 到工作区并由 compose 的 env_file 注入 api 容器，改完重新构建或在部署目录执行 <code class="font-mono text-slate-500">docker compose up -d api</code> 生效。
          取值位置：RabbitMQ →「集群列表 → 集群详情」内网接入点 +「用户与权限」账号密码；CKafka →「基本信息 → 接入方式」VPC 内网 host:9092，并先在「Topic 管理 / Consumer Group」建好 Topic 与消费组；RocketMQ 5.x →「集群详情 → 内网接入地址」:8080，并先在「Topic 管理 / Group 管理」建好资源。
          RabbitMQ Serverless 无需建集群、无需 AK/SK（CAM 策略提示只影响子账号登录控制台）；CKafka 只在开启 SASL/ACL 时需要账号密码；RocketMQ 只在「集群权限」启用 ACL 时才需要角色 AK/SK。三款实例需与 CVM 同地域同 VPC、安全组放通。连不上时本页自动降级为内存模拟并给出原因，30 秒后自动重试云端。
        </p>
      </div>
    </template>
  </div>
</template>
