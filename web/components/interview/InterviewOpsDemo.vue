<script setup lang="ts">
// 模块五演示：金丝雀（灰度）发布模拟器 —— 逐步放量、观测错误率、超阈值自动回滚
interface StepResult { trafficPct: number; requests: number; observedErrorPct: number; p99Ms: number; decision: string }
interface CanaryResult { steps: number[]; thresholdPct: number; rolledBack: boolean; finalState: string; timeline: StepResult[]; takeaways: string[] }

const config = useRuntimeConfig()
const errorRate = ref(3)       // 新版本真实错误率 %
const threshold = ref(1)       // 回滚阈值 %
const result = ref<CanaryResult | null>(null)
const errMsg = ref('')
const loading = ref(false)

const run = async () => {
  loading.value = true
  errMsg.value = ''
  try {
    const res = await $fetch<{ code: number; data: CanaryResult }>('/api/interview/ops/canary', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { steps: [5, 20, 50, 100], error_rate_pct: errorRate.value, threshold_pct: threshold.value, requests_per_step: 2000 }
    })
    result.value = res.data
  } catch {
    errMsg.value = '调用失败：请确认后端已启动（uvicorn app.main:app --reload）'
  } finally {
    loading.value = false
  }
}

const stepState = (s: StepResult, i: number) => {
  if (!result.value) return ''
  return s.observedErrorPct <= result.value!.thresholdPct ? 'passed' : 'failed'
}
</script>

<template>
  <div class="site-card p-5">
    <h3 class="font-semibold">金丝雀发布模拟器</h3>
    <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">放量 5% → 20% → 50% → 100%，每步观测错误率与 p99；错误率超阈值即自动回滚——把新版本错误率调高试试</p>

    <div class="mb-4 grid grid-cols-2 gap-4 text-xs">
      <label><span class="mb-1 block text-slate-500 dark:text-slate-400">新版本真实错误率：{{ errorRate }}%</span>
        <input v-model.number="errorRate" type="range" min="0" max="10" step="0.5" class="w-full"></label>
      <label><span class="mb-1 block text-slate-500 dark:text-slate-400">回滚阈值：{{ threshold }}%</span>
        <input v-model.number="threshold" type="range" min="0.5" max="5" step="0.5" class="w-full"></label>
    </div>
    <button class="mb-4 w-full cursor-pointer rounded-lg bg-primary-brand py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50 sm:w-auto sm:px-8" :disabled="loading" @click="run">{{ loading ? '发布中…' : '开始灰度发布' }}</button>
    <p v-if="errMsg" class="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ errMsg }}</p>

    <div v-if="result" class="space-y-3">
      <!-- 发布时间线 -->
      <div class="space-y-2">
        <div
          v-for="(s, i) in result.timeline" :key="i"
          class="flex flex-wrap items-center gap-3 rounded-lg border px-3 py-2.5 text-xs"
          :class="stepState(s, i) === 'failed' ? 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20' : 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/20'"
        >
          <span class="w-14 shrink-0 font-bold" :class="stepState(s, i) === 'failed' ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'">{{ s.trafficPct }}% 流量</span>
          <span class="text-slate-600 dark:text-slate-300">{{ s.requests.toLocaleString() }} 次请求</span>
          <span>观测错误率 <strong :class="s.observedErrorPct > result!.thresholdPct ? 'text-red-600' : 'text-emerald-600'">{{ s.observedErrorPct }}%</strong>（阈值 {{ result.thresholdPct }}%）</span>
          <span>p99 <strong>{{ s.p99Ms }}ms</strong></span>
          <span
            class="ml-auto rounded-full px-2.5 py-0.5 font-bold"
            :class="stepState(s, i) === 'failed' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'"
          >{{ s.decision }}</span>
        </div>
      </div>

      <!-- 结果横幅 -->
      <div class="rounded-lg p-3 text-xs font-medium" :class="result.rolledBack ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400'">
        发布结果：{{ result.finalState }}
        <span v-if="result.rolledBack" class="ml-1">—— 小流量阶段就刹住了车，爆炸半径只有已放量那部分用户</span>
      </div>

      <ul class="space-y-1 text-xs text-slate-500 dark:text-slate-400">
        <li v-for="t in result.takeaways" :key="t" class="flex gap-2"><span class="text-primary-brand">•</span>{{ t }}</li>
      </ul>
    </div>
  </div>
</template>
