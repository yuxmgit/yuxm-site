<script setup lang="ts">
// 模块一演示：技术选型加权评分器 —— 换权重看排名变化，理解「结论绑定场景」
interface RankRow { name: string; dims: Record<string, number>; weighted: number; missing: string[] }
interface ScoreResp { weights: Record<string, number>; ranking: RankRow[]; winner: string | null; note: string }

const DIMENSIONS = ['性能吞吐', '生态成熟', '团队熟悉', '运维成本', '扩展弹性'] as const
type Dim = typeof DIMENSIONS[number]

// 三套预设场景权重：一键切换，直观看到同一组候选排名翻转
const SCENARIOS: Array<{ name: string; weights: Record<Dim, number> }> = [
  { name: '内容型站点（本站）', weights: { '性能吞吐': 2, '生态成熟': 3, '团队熟悉': 4, '运维成本': 4, '扩展弹性': 2 } },
  { name: '高并发秒杀', weights: { '性能吞吐': 5, '生态成熟': 2, '团队熟悉': 2, '运维成本': 1, '扩展弹性': 5 } },
  { name: '企业管理后台', weights: { '性能吞吐': 1, '生态成熟': 4, '团队熟悉': 3, '运维成本': 2, '扩展弹性': 2 } }
]

const scenarioIdx = ref(0)
const weights = ref<Record<string, number>>({ ...SCENARIOS[0].weights })
const candidates = ref([
  { name: 'MySQL', scores: { '性能吞吐': 7, '生态成熟': 9, '团队熟悉': 8, '运维成本': 8, '扩展弹性': 6 } },
  { name: 'MongoDB', scores: { '性能吞吐': 8, '生态成熟': 7, '团队熟悉': 6, '运维成本': 6, '扩展弹性': 8 } },
  { name: 'PostgreSQL', scores: { '性能吞吐': 7, '生态成熟': 8, '团队熟悉': 5, '运维成本': 7, '扩展弹性': 7 } },
  { name: 'TiDB', scores: { '性能吞吐': 8, '生态成熟': 6, '团队熟悉': 3, '运维成本': 3, '扩展弹性': 9 } }
])

const config = useRuntimeConfig()
const result = ref<ScoreResp | null>(null)
const loading = ref(false)
const errMsg = ref('')

const pickScenario = (i: number) => {
  scenarioIdx.value = i
  weights.value = { ...SCENARIOS[i].weights }
  result.value = null
}

const run = async () => {
  loading.value = true
  errMsg.value = ''
  try {
    const res = await $fetch<{ code: number; data: ScoreResp }>('/api/interview/architecture/score', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { weights: weights.value, candidates: candidates.value }
    })
    result.value = res.data
  } catch {
    errMsg.value = '调用失败：请确认后端已启动（cd api && uvicorn app.main:app --reload --port 8000）'
  } finally {
    loading.value = false
  }
}

const maxWeighted = computed(() => Math.max(...(result.value?.ranking || []).map(r => r.weighted), 1))
</script>

<template>
  <div class="site-card p-5">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 class="font-semibold">技术选型加权评分器</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400">选同一组数据库候选，切换场景权重，看排名如何翻转</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="(s, i) in SCENARIOS" :key="s.name"
          class="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
          :class="scenarioIdx === i ? 'bg-primary-brand text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300'"
          @click="pickScenario(i)"
        >{{ s.name }}</button>
        <button
          class="cursor-pointer rounded-lg bg-primary-brand px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark disabled:opacity-50"
          :disabled="loading"
          @click="run"
        >{{ loading ? '评分中…' : '运行评分' }}</button>
      </div>
    </div>

    <!-- 权重条 -->
    <div class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
      <label v-for="d in DIMENSIONS" :key="d" class="text-xs">
        <span class="mb-1 block text-slate-500 dark:text-slate-400">{{ d }}（权重 {{ weights[d] }}）</span>
        <input v-model.number="weights[d]" type="range" min="0" max="5" class="w-full accent-[color:var(--color-primary-brand,#e11d48)]">
      </label>
    </div>

    <p v-if="errMsg" class="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ errMsg }}</p>

    <!-- 结果：加权排名条形图 -->
    <div v-if="result" class="space-y-2">
      <div v-for="r in result.ranking" :key="r.name" class="flex items-center gap-3">
        <span class="w-24 shrink-0 truncate text-sm font-medium">{{ r.name }}</span>
        <div class="h-6 flex-1 overflow-hidden rounded-md bg-slate-100 dark:bg-slate-700">
          <div
            class="flex h-full items-center justify-end rounded-md px-2 text-[11px] font-bold text-white transition-all"
            :class="r.name === result.winner ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-500'"
            :style="{ width: `${Math.max(12, (r.weighted / maxWeighted) * 100)}%` }"
          >{{ r.weighted }}</div>
        </div>
        <span v-if="r.name === result.winner" class="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">该场景最优</span>
        <span v-if="r.missing.length" class="shrink-0 text-[11px] text-amber-500">未评：{{ r.missing.join('/') }}</span>
      </div>
      <p class="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{{ result.note }}</p>
    </div>
    <p v-else class="rounded-lg bg-slate-50 px-3 py-6 text-center text-xs text-slate-400 dark:bg-slate-800">调整权重或直接点「运行评分」—— 换个场景再跑一次，体会「没有全局最优只有场景最优」</p>
  </div>
</template>
