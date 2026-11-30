<script setup lang="ts">
// 系统监控：MySQL/Redis 健康、运行时长、调度器状态 + 订阅者名单 + 审计日志
import { Activity, Clock, Database, Loader2, Mail, ShieldCheck, Trash2 } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { authFetch } = useAuth()

interface HealthData {
  mysql: { ok: boolean; error: string }
  redis: { ok: boolean; error: string }
  env: string
  uptimeSeconds: number
  scheduler: { lastRun: string | null; publishedTotal: number; lastReport: string; errors: number }
  counts: Record<string, number>
}
interface SubscriberRow { id: number; email: string; confirmed: boolean; createdAt: string }
interface AuditRow { id: number; username: string; action: string; target: string; detail: string; ip: string; createdAt: string }

const health = ref<HealthData | null>(null)
const healthLoading = ref(true)
const subscribers = ref<SubscriberRow[]>([])
const auditLogs = ref<AuditRow[]>([])

const loadHealth = async () => {
  healthLoading.value = true
  try {
    health.value = await authFetch<HealthData>('/api/admin/system/health')
  } catch (err) {
    console.error('健康检查失败', err)
  } finally {
    healthLoading.value = false
  }
}

const loadSubscribers = async () => {
  try {
    const res = await authFetch<{ items: SubscriberRow[] }>('/api/admin/subscribers?size=50')
    subscribers.value = res.items
  } catch {
    subscribers.value = []
  }
}

const loadAudit = async () => {
  try {
    const res = await authFetch<{ items: AuditRow[] }>('/api/admin/audit-logs?size=50')
    auditLogs.value = res.items
  } catch {
    auditLogs.value = []
  }
}

const deleteSubscriber = async (s: SubscriberRow) => {
  if (!window.confirm(`删除订阅者 ${s.email}？`)) return
  try {
    await authFetch(`/api/admin/subscribers/${s.id}`, { method: 'DELETE' })
    subscribers.value = subscribers.value.filter(x => x.id !== s.id)
  } catch (err) {
    console.error('删除订阅者失败', err)
  }
}

onMounted(() => {
  loadHealth()
  loadSubscribers()
  loadAudit()
})

const fmtDuration = (sec: number) => {
  const d = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  return d > 0 ? `${d} 天 ${h} 时 ${m} 分` : h > 0 ? `${h} 时 ${m} 分` : `${m} 分`
}
const fmtTime = (iso: string | null) => (iso ? iso.replace('T', ' ').slice(0, 19) : '尚未运行')
const ACTION_COLORS: Record<string, string> = {
  article_create: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  article_update: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  article_delete: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  comment_delete: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
}
</script>

<template>
  <div class="animate-fade-in">
    <h1 class="mb-6 text-xl font-semibold">系统监控</h1>

    <!-- 服务健康 -->
    <div v-if="healthLoading" class="site-card p-12 text-center text-slate-400"><Loader2 class="mx-auto h-6 w-6 animate-spin" /></div>
    <template v-else-if="health">
      <div class="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div class="site-card p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-500 dark:text-slate-400">MySQL</span>
            <Database class="h-4 w-4" :class="health.mysql.ok ? 'text-emerald-500' : 'text-rose-500'" />
          </div>
          <p class="mt-1.5 text-sm font-semibold" :class="health.mysql.ok ? 'text-emerald-500' : 'text-rose-500'">
            {{ health.mysql.ok ? '连接正常' : '连接异常' }}
          </p>
          <p v-if="health.mysql.error" class="mt-1 line-clamp-2 text-[10px] text-rose-400">{{ health.mysql.error }}</p>
        </div>
        <div class="site-card p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-500 dark:text-slate-400">Redis</span>
            <Activity class="h-4 w-4" :class="health.redis.ok ? 'text-emerald-500' : 'text-rose-500'" />
          </div>
          <p class="mt-1.5 text-sm font-semibold" :class="health.redis.ok ? 'text-emerald-500' : 'text-rose-500'">
            {{ health.redis.ok ? '连接正常' : '连接异常' }}
          </p>
          <p v-if="health.redis.error" class="mt-1 line-clamp-2 text-[10px] text-rose-400">{{ health.redis.error }}</p>
        </div>
        <div class="site-card p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-500 dark:text-slate-400">运行时长</span>
            <Clock class="h-4 w-4 text-primary-brand" />
          </div>
          <p class="mt-1.5 text-sm font-semibold">{{ fmtDuration(health.uptimeSeconds) }}</p>
          <p class="mt-1 text-[10px] text-slate-400">环境：{{ health.env }}</p>
        </div>
        <div class="site-card p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-500 dark:text-slate-400">调度器</span>
            <ShieldCheck class="h-4 w-4" :class="health.scheduler.errors ? 'text-amber-500' : 'text-emerald-500'" />
          </div>
          <p class="mt-1.5 text-sm font-semibold">已发布 {{ health.scheduler.publishedTotal }} 篇</p>
          <p class="mt-1 text-[10px] text-slate-400">最近：{{ fmtTime(health.scheduler.lastRun) }} · 异常 {{ health.scheduler.errors }} 次</p>
        </div>
      </div>

      <!-- 数据量 -->
      <div class="site-card mb-6 p-5">
        <h2 class="mb-3 text-base font-semibold">数据量</h2>
        <div class="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
          <div v-for="(v, k) in health.counts" :key="k" class="rounded-lg bg-slate-50 p-3 text-center dark:bg-slate-700/50">
            <p class="text-lg font-bold text-primary-brand">{{ v }}</p>
            <p class="text-xs text-slate-400">{{ k }}</p>
          </div>
        </div>
      </div>

      <!-- 订阅者 -->
      <div class="site-card mb-6 p-5">
        <h2 class="mb-3 flex items-center gap-2 text-base font-semibold"><Mail class="h-4 w-4 text-primary-brand" />邮件订阅者</h2>
        <p v-if="!subscribers.length" class="text-sm text-slate-400">暂无订阅（前台 /about 等处可预留订阅入口）</p>
        <ul v-else class="divide-y divide-slate-100 dark:divide-slate-700/60">
          <li v-for="s in subscribers" :key="s.id" class="flex items-center justify-between gap-3 py-2 text-sm">
            <span class="min-w-0 flex-1 truncate font-mono text-xs">{{ s.email }}</span>
            <span class="shrink-0 text-xs" :class="s.confirmed ? 'text-emerald-500' : 'text-slate-400'">{{ s.confirmed ? '已确认' : '已退订' }}</span>
            <span class="shrink-0 text-xs text-slate-400">{{ s.createdAt.slice(0, 10) }}</span>
            <button class="shrink-0 cursor-pointer text-slate-400 hover:text-rose-500" @click="deleteSubscriber(s)"><Trash2 class="h-3.5 w-3.5" /></button>
          </li>
        </ul>
      </div>

      <!-- 审计日志 -->
      <div class="site-card mb-6 p-5">
        <h2 class="mb-3 flex items-center gap-2 text-base font-semibold"><ShieldCheck class="h-4 w-4 text-primary-brand" />审计日志（最近 50 条）</h2>
        <p v-if="!auditLogs.length" class="text-sm text-slate-400">暂无记录（后台的增删改操作都会留痕）</p>
        <ul v-else class="space-y-1.5 font-mono text-xs">
          <li v-for="l in auditLogs" :key="l.id" class="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-700/50">
            <span class="shrink-0 text-slate-400">{{ l.createdAt.slice(0, 19).replace('T', ' ') }}</span>
            <span class="shrink-0 rounded px-1.5 py-0.5 font-sans" :class="ACTION_COLORS[l.action] || 'bg-slate-200 text-slate-600 dark:bg-slate-600 dark:text-slate-200'">{{ l.action }}</span>
            <span class="shrink-0 text-slate-600 dark:text-slate-300">{{ l.username }}</span>
            <span class="min-w-0 flex-1 truncate text-slate-500 dark:text-slate-400">{{ l.target }}<template v-if="l.detail"> · {{ l.detail }}</template></span>
            <span class="shrink-0 text-slate-400">{{ l.ip }}</span>
          </li>
        </ul>
      </div>
    </template>
  </div>
</template>
