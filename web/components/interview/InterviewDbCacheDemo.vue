<script setup lang="ts">
// 模块三演示：缓存击穿对比 + 雪崩 TTL 直方图 + 深分页计时
interface StampedeDetail { seq: number; source: string; waitMs: number }
interface StampedeResult { concurrent: number; dbQueries: number; savedQueries: number; wallMs: number; emptyCacheGuard: boolean; detail: StampedeDetail[]; conclusion: string }
interface HistItem { fromSec: number; toSec: number; count: number }
interface AvalancheResult { keys: number; sameTtl: { expireAtSec: number; expireCount: number; histogram: HistItem[]; conclusion: string }; jitteredTtl: { histogram: HistItem[]; conclusion: string } }
interface PaginationResult { totalRows: number; page: number; size: number; offset: { skipped: number; ms: number; sql: string }; cursor: { cursorId: number; ms: number; sql: string }; speedup: number | null; conclusion: string }

const config = useRuntimeConfig()

// ---- 击穿模拟 ----
const concurrent = ref(20)
const dbLatency = ref(120)
const useSingleflight = ref(false)
const stampede = ref<StampedeResult | null>(null)
const stampedeErr = ref('')
const stampedeLoading = ref(false)

const runStampede = async () => {
  stampedeLoading.value = true
  stampedeErr.value = ''
  try {
    const res = await $fetch<{ code: number; data: StampedeResult }>('/api/interview/cache/stampede', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { concurrent: concurrent.value, db_latency_ms: dbLatency.value, use_singleflight: useSingleflight.value }
    })
    stampede.value = res.data
  } catch {
    stampedeErr.value = '调用失败：请确认后端已启动'
  } finally {
    stampedeLoading.value = false
  }
}

// ---- 雪崩 ----
const avalanche = ref<AvalancheResult | null>(null)
const avalancheLoading = ref(false)
const maxHist = computed(() => {
  const all = [...(avalanche.value?.jitteredTtl.histogram || [])]
  return Math.max(...all.map(h => h.count), 1)
})

const runAvalanche = async () => {
  avalancheLoading.value = true
  try {
    const res = await $fetch<{ code: number; data: AvalancheResult }>('/api/interview/cache/avalanche?keys=200&window_sec=60', { baseURL: config.public.apiBase })
    avalanche.value = res.data
  } catch { /* 演示容错 */ } finally {
    avalancheLoading.value = false
  }
}

// ---- 深分页 ----
const page = ref(5000)
const pagination = ref<PaginationResult | null>(null)
const paginationLoading = ref(false)

const runPagination = async () => {
  paginationLoading.value = true
  try {
    const res = await $fetch<{ code: number; data: PaginationResult }>(`/api/interview/cache/pagination?page=${page.value}`, { baseURL: config.public.apiBase })
    pagination.value = res.data
  } catch { /* 演示容错 */ } finally {
    paginationLoading.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- 击穿 -->
    <div class="site-card p-5">
      <h3 class="font-semibold">缓存击穿：热 key 失效瞬间的并发回源</h3>
      <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">先关掉单飞锁跑一次（并发全部打到 DB），再打开跑一次对比回源次数</p>
      <div class="mb-3 flex flex-wrap items-end gap-4 text-xs">
        <label><span class="mb-1 block text-slate-500 dark:text-slate-400">并发数：{{ concurrent }}</span>
          <input v-model.number="concurrent" type="range" min="1" max="50" class="w-40"></label>
        <label><span class="mb-1 block text-slate-500 dark:text-slate-400">DB 延迟：{{ dbLatency }}ms</span>
          <input v-model.number="dbLatency" type="range" min="20" max="400" step="20" class="w-40"></label>
        <label class="flex cursor-pointer items-center gap-2">
          <input v-model="useSingleflight" type="checkbox" class="h-4 w-4 accent-emerald-500">
          <span>开启单飞锁（只放一个请求回源）</span>
        </label>
        <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="stampedeLoading" @click="runStampede">{{ stampedeLoading ? '模拟中…' : '模拟并发请求' }}</button>
      </div>
      <p v-if="stampedeErr" class="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ stampedeErr }}</p>
      <div v-if="stampede" class="rounded-lg border p-4" :class="stampede.dbQueries > 1 ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20' : 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/20'">
        <div class="mb-2 flex flex-wrap gap-4 text-sm">
          <span>回源 DB 次数：<strong :class="stampede.dbQueries > 1 ? 'text-red-600' : 'text-emerald-600'">{{ stampede.dbQueries }}</strong></span>
          <span>节省回源：<strong class="text-emerald-600">{{ stampede.savedQueries }}</strong> 次</span>
          <span>总耗时：<strong>{{ stampede.wallMs }}ms</strong></span>
        </div>
        <!-- 每个请求的来源可视化 -->
        <div class="mb-2 flex flex-wrap gap-1">
          <span
            v-for="d in stampede.detail" :key="d.seq"
            class="h-6 w-6 rounded text-center text-[10px] leading-6 font-bold"
            :class="d.source === 'cache' ? 'bg-emerald-200 text-emerald-700 dark:bg-emerald-800 dark:text-emerald-300' : 'bg-red-200 text-red-700 dark:bg-red-800 dark:text-red-300'"
            :title="`请求#${d.seq} · ${d.source} · ${d.waitMs}ms`"
          >{{ d.seq }}</span>
        </div>
        <p class="text-xs" :class="stampede.dbQueries > 1 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'">{{ stampede.conclusion }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <!-- 雪崩 -->
      <div class="site-card p-5">
        <h3 class="font-semibold">缓存雪崩：TTL 抖动失效分布</h3>
        <p class="mb-3 text-xs text-slate-500 dark:text-slate-400">200 个 key 相同 TTL vs ±20% 随机抖动</p>
        <button class="mb-3 cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="avalancheLoading" @click="runAvalanche">{{ avalancheLoading ? '生成中…' : '生成失效直方图' }}</button>
        <div v-if="avalanche" class="space-y-3 text-xs">
          <div>
            <p class="mb-1 font-medium text-red-600 dark:text-red-400">相同 TTL（{{ avalanche.sameTtl.expireCount }} 个 key 同一秒失效）</p>
            <div class="flex h-16 items-end">
              <div class="h-full w-full rounded bg-red-400/80 dark:bg-red-600/60" :style="{ width: '100%' }" />
            </div>
            <p class="mt-1 text-slate-500 dark:text-slate-400">{{ avalanche.sameTtl.conclusion }}</p>
          </div>
          <div>
            <p class="mb-1 font-medium text-emerald-600 dark:text-emerald-400">TTL 加抖动（失效摊开在窗口内）</p>
            <div class="flex h-16 items-end gap-0.5">
              <div
                v-for="(h, i) in avalanche.jitteredTtl.histogram" :key="i"
                class="flex-1 rounded-t bg-emerald-400/80 dark:bg-emerald-600/60"
                :style="{ height: `${Math.max(8, (h.count / maxHist) * 100)}%` }"
                :title="`${h.fromSec}-${h.toSec}s: ${h.count} 个`"
              />
            </div>
            <p class="mt-1 text-slate-500 dark:text-slate-400">{{ avalanche.jitteredTtl.conclusion }}</p>
          </div>
        </div>
      </div>

      <!-- 深分页 -->
      <div class="site-card p-5">
        <h3 class="font-semibold">深分页：offset vs 游标成本对比</h3>
        <p class="mb-3 text-xs text-slate-500 dark:text-slate-400">10 万行数据，每页 20 条（耗时按 InnoDB 扫描成本模型估算）——把页码拉大看 offset 的扫描成本</p>
        <div class="mb-3 flex items-end gap-3 text-xs">
          <label class="flex-1"><span class="mb-1 block text-slate-500 dark:text-slate-400">页码：{{ page }}（skip {{ (page - 1) * 20 }} 行）</span>
            <input v-model.number="page" type="range" min="10" max="5000" step="10" class="w-full"></label>
          <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="paginationLoading" @click="runPagination">{{ paginationLoading ? '计时中…' : '对比两种分页' }}</button>
        </div>
        <div v-if="pagination" class="space-y-2 text-xs">
          <div class="flex items-center gap-2">
            <span class="w-14 shrink-0">offset</span>
            <div class="h-5 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-700">
              <div class="h-full bg-red-400 dark:bg-red-600" :style="{ width: pagination.cursor.ms > 0 ? `${Math.min(100, (pagination.offset.ms / Math.max(pagination.offset.ms, pagination.cursor.ms)) * 100)}%` : '100%' }" />
            </div>
            <span class="w-16 text-right font-mono">{{ pagination.offset.ms }}ms</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="w-14 shrink-0">游标</span>
            <div class="h-5 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-700">
              <div class="h-full bg-emerald-400 dark:bg-emerald-600" :style="{ width: pagination.offset.ms > 0 ? `${Math.max(4, (pagination.cursor.ms / Math.max(pagination.offset.ms, pagination.cursor.ms)) * 100)}%` : '100%' }" />
            </div>
            <span class="w-16 text-right font-mono">{{ pagination.cursor.ms }}ms</span>
          </div>
          <p v-if="pagination.speedup" class="font-medium text-emerald-600 dark:text-emerald-400">游标快 {{ pagination.speedup }} 倍 · {{ pagination.conclusion }}</p>
          <details class="text-slate-500 dark:text-slate-400">
            <summary class="cursor-pointer">查看对应 SQL</summary>
            <p class="mt-1 font-mono">{{ pagination.offset.sql }}</p>
            <p class="mt-1 font-mono">{{ pagination.cursor.sql }}</p>
          </details>
        </div>
      </div>
    </div>
  </div>
</template>
