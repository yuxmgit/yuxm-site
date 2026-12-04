<script setup lang="ts">
// 模块六演示：串行 vs 并发 IO 计时 + N+1 vs JOIN 对比 + 慢接口瀑布分解
interface IoResult { tasks: number; latencyMs: number; serialMs: number; parallelMs: number; speedup: number | null; theory: string }
interface NpResult { authors: number; naive: { queries: number; ms: number }; eager: { queries: number; ms: number }; queryReduction: string; conclusion: string }
interface TraceSeg { name: string; ms: number; color: string; pct: number }
interface TraceResult { totalMs: number; segments: TraceSeg[]; bottleneck: string; advice: string[]; method: string }

const config = useRuntimeConfig()

// ---- 串行 vs 并发 ----
const ioTasks = ref(6)
const ioLatency = ref(200)
const ioResult = ref<IoResult | null>(null)
const ioLoading = ref(false)
const ioErrMsg = ref('')

const runIo = async () => {
  ioLoading.value = true
  ioErrMsg.value = ''
  try {
    const res = await $fetch<{ code: number; data: IoResult }>('/api/interview/perf/io', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { tasks: ioTasks.value, latency_ms: ioLatency.value }
    })
    ioResult.value = res.data
  } catch {
    ioErrMsg.value = '调用失败：请确认后端已启动'
  } finally {
    ioLoading.value = false
  }
}

// ---- N+1 ----
const npAuthors = ref(30)
const npResult = ref<NpResult | null>(null)
const npLoading = ref(false)

const runNp = async () => {
  npLoading.value = true
  try {
    const res = await $fetch<{ code: number; data: NpResult }>(`/api/interview/perf/n-plus-one?authors=${npAuthors.value}&posts_per_author=10`, { baseURL: config.public.apiBase })
    npResult.value = res.data
  } catch { /* 演示容错 */ } finally {
    npLoading.value = false
  }
}

// ---- 瀑布分解 ----
const trace = ref<TraceResult | null>(null)
const traceLoading = ref(false)
const segInputs = ref({ db_ms: 420, cache_ms: 2, downstream_ms: 180, render_ms: 15 })

const runTrace = async () => {
  traceLoading.value = true
  try {
    const res = await $fetch<{ code: number; data: TraceResult }>('/api/interview/troubleshoot/trace', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: segInputs.value
    })
    trace.value = res.data
  } catch { /* 演示容错 */ } finally {
    traceLoading.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- 串行 vs 并发 -->
    <div class="site-card p-5">
      <h3 class="font-semibold">串行 vs 并发 IO（真实计时）</h3>
      <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">N 个无依赖的下游调用各 L ms：串行 ≈ N×L，gather 并发 ≈ L</p>
      <div class="mb-3 flex flex-wrap items-end gap-4 text-xs">
        <label><span class="mb-1 block text-slate-500 dark:text-slate-400">下游调用数：{{ ioTasks }}</span>
          <input v-model.number="ioTasks" type="range" min="1" max="15" class="w-36"></label>
        <label><span class="mb-1 block text-slate-500 dark:text-slate-400">单次延迟：{{ ioLatency }}ms</span>
          <input v-model.number="ioLatency" type="range" min="50" max="600" step="50" class="w-36"></label>
        <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="ioLoading" @click="runIo">{{ ioLoading ? '计时中…' : '跑一次对比' }}</button>
      </div>
      <p v-if="ioErrMsg" class="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ ioErrMsg }}</p>
      <div v-if="ioResult" class="space-y-2 text-xs">
        <div class="flex items-center gap-2">
          <span class="w-12 shrink-0">串行</span>
          <div class="h-6 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-700">
            <div class="h-full bg-red-400 dark:bg-red-600" :style="{ width: '100%' }" />
          </div>
          <span class="w-20 text-right font-mono font-bold text-red-600">{{ ioResult.serialMs }}ms</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-12 shrink-0">并发</span>
          <div class="h-6 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-700">
            <div class="h-full bg-emerald-400 dark:bg-emerald-600" :style="{ width: ioResult.serialMs > 0 ? `${Math.max(4, (ioResult.parallelMs / ioResult.serialMs) * 100)}%` : '100%' }" />
          </div>
          <span class="w-20 text-right font-mono font-bold text-emerald-600">{{ ioResult.parallelMs }}ms</span>
        </div>
        <p class="text-slate-600 dark:text-slate-300">加速比 <strong class="text-primary-brand">{{ ioResult.speedup }}x</strong> · {{ ioResult.theory }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <!-- N+1 -->
      <div class="site-card p-5">
        <h3 class="font-semibold">N+1 查询 vs 一次 JOIN</h3>
        <p class="mb-3 text-xs text-slate-500 dark:text-slate-400">查 N 个作者的文章数：循环逐个查 vs 一次 JOIN 分组</p>
        <div class="mb-3 flex items-end gap-3 text-xs">
          <label class="flex-1"><span class="mb-1 block text-slate-500 dark:text-slate-400">作者数：{{ npAuthors }}（查询数 = 1 + {{ npAuthors }}）</span>
            <input v-model.number="npAuthors" type="range" min="10" max="80" step="10" class="w-full"></label>
          <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="npLoading" @click="runNp">{{ npLoading ? '执行中…' : '对比' }}</button>
        </div>
        <div v-if="npResult" class="space-y-2 text-xs">
          <div class="grid grid-cols-2 gap-2">
            <div class="rounded-lg border border-red-200 bg-red-50 p-2.5 dark:border-red-800 dark:bg-red-900/20">
              <p class="font-medium text-red-600 dark:text-red-400">循环逐个查（N+1）</p>
              <p class="mt-1 font-mono">{{ npResult.naive.queries }} 条 SQL · {{ npResult.naive.ms }}ms</p>
            </div>
            <div class="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 dark:border-emerald-700 dark:bg-emerald-900/20">
              <p class="font-medium text-emerald-600 dark:text-emerald-400">一次 JOIN</p>
              <p class="mt-1 font-mono">{{ npResult.eager.queries }} 条 SQL · {{ npResult.eager.ms }}ms</p>
            </div>
          </div>
          <p class="text-slate-600 dark:text-slate-300">查询数 <strong class="text-primary-brand">{{ npResult.queryReduction }}</strong> · {{ npResult.conclusion }}</p>
        </div>
      </div>

      <!-- 瀑布分解 -->
      <div class="site-card p-5">
        <h3 class="font-semibold">慢接口耗时瀑布分解</h3>
        <p class="mb-3 text-xs text-slate-500 dark:text-slate-400">输入各段耗时，自动定位瓶颈段并给出针对性优化建议</p>
        <div class="mb-3 grid grid-cols-2 gap-2 text-xs">
          <label><span class="mb-1 block text-slate-500 dark:text-slate-400">DB 查询 (ms)</span>
            <input v-model.number="segInputs.db_ms" type="number" min="0" class="w-full rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 dark:border-slate-600"></label>
          <label><span class="mb-1 block text-slate-500 dark:text-slate-400">下游 RPC (ms)</span>
            <input v-model.number="segInputs.downstream_ms" type="number" min="0" class="w-full rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 dark:border-slate-600"></label>
          <label><span class="mb-1 block text-slate-500 dark:text-slate-400">缓存读写 (ms)</span>
            <input v-model.number="segInputs.cache_ms" type="number" min="0" class="w-full rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 dark:border-slate-600"></label>
          <label><span class="mb-1 block text-slate-500 dark:text-slate-400">渲染 (ms)</span>
            <input v-model.number="segInputs.render_ms" type="number" min="0" class="w-full rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 dark:border-slate-600"></label>
        </div>
        <button class="mb-3 w-full cursor-pointer rounded-lg bg-primary-brand py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="traceLoading" @click="runTrace">{{ traceLoading ? '分析中…' : '分解耗时' }}</button>
        <div v-if="trace" class="text-xs">
          <div class="mb-2 flex h-6 overflow-hidden rounded">
            <div v-for="s in trace.segments" :key="s.name" :style="{ width: `${s.pct}%`, backgroundColor: s.color }" class="flex items-center justify-center text-[10px] font-bold text-white" :title="`${s.name} ${s.ms}ms`">
              {{ s.pct >= 12 ? s.name : '' }}
            </div>
          </div>
          <p class="mb-1 text-slate-600 dark:text-slate-300">总耗时 <strong class="font-mono">{{ trace.totalMs }}ms</strong> · 瓶颈：<strong :style="{ color: trace.segments[0].color }">{{ trace.bottleneck }}</strong></p>
          <ul class="space-y-0.5 text-slate-500 dark:text-slate-400">
            <li v-for="a in trace.advice" :key="a" class="flex gap-1.5"><span class="text-primary-brand">→</span>{{ a }}</li>
          </ul>
          <p class="mt-2 rounded bg-slate-50 px-2 py-1.5 text-slate-500 dark:bg-slate-800">{{ trace.method }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
