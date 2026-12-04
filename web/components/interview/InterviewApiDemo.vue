<script setup lang="ts">
// 模块二演示：幂等键防重复提交 + 令牌桶限流可视化
interface IdemResult { orderId: string; amount: number; status: string; createdAt: string; replayed: boolean; note: string }
interface RateTimelineItem { seq: number; allowed: boolean; tokensLeft: number; retryAfterSec?: number }
interface RateResult { capacity: number; refillPerSec: number; allowed: number; rejected: number; timeline: RateTimelineItem[]; headers: Record<string, unknown> }

const config = useRuntimeConfig()

// ---- 幂等性 ----
const idemKey = ref('')
const idemResult = ref<IdemResult | null>(null)
const idemErr = ref('')
const idemLoading = ref(false)
const idemHistory = ref<Array<{ key: string; replayed: boolean; orderId: string }>>([])

const newKey = () => { idemKey.value = crypto.randomUUID().slice(0, 8) }

const submitOrder = async () => {
  if (!idemKey.value) newKey()
  idemLoading.value = true
  idemErr.value = ''
  try {
    const res = await $fetch<{ code: number; data: IdemResult }>('/api/interview/api-design/idempotency', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { key: idemKey.value, amount: 99.0 }
    })
    idemResult.value = res.data
    idemHistory.value.unshift({ key: idemKey.value, replayed: res.data.replayed, orderId: res.data.orderId })
    idemHistory.value = idemHistory.value.slice(0, 6)
  } catch {
    idemErr.value = '调用失败：请确认后端已启动（uvicorn app.main:app --reload）'
  } finally {
    idemLoading.value = false
  }
}

// ---- 令牌桶限流 ----
const capacity = ref(5)
const refill = ref(2)
const rateResult = ref<RateResult | null>(null)
const rateErr = ref('')
const rateLoading = ref(false)

const fireRequests = async () => {
  rateLoading.value = true
  rateErr.value = ''
  try {
    const res = await $fetch<{ code: number; data: RateResult }>('/api/interview/api-design/rate-limit', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { capacity: capacity.value, refill_per_sec: refill.value, burst_requests: 12 }
    })
    rateResult.value = res.data
  } catch {
    rateErr.value = '调用失败：请确认后端已启动'
  } finally {
    rateLoading.value = false
  }
}
</script>

<template>
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <!-- 幂等性 -->
    <div class="site-card p-5">
      <h3 class="font-semibold">幂等键防重复下单</h3>
      <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">同一 Idempotency-Key 重复提交：首次执行业务，后续直接回放结果（replayed = true）</p>
      <div class="mb-3 flex items-center gap-2">
        <code class="flex-1 truncate rounded-lg bg-slate-100 px-3 py-2 font-mono text-xs dark:bg-slate-800">{{ idemKey || '（点击下方按钮生成）' }}</code>
        <button class="cursor-pointer rounded-lg bg-slate-100 px-3 py-2 text-xs hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600" @click="newKey">新 key</button>
        <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="idemLoading" @click="submitOrder">{{ idemLoading ? '提交中…' : '提交订单' }}</button>
      </div>
      <p v-if="idemErr" class="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ idemErr }}</p>
      <div v-if="idemResult" class="mb-3 rounded-lg border p-3 text-xs" :class="idemResult.replayed ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-900/20' : 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/20'">
        <p class="mb-1 font-semibold" :class="idemResult.replayed ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'">
          {{ idemResult.replayed ? '↩ 重复请求 · 已回放首次结果（未重复扣款）' : '✓ 首次请求 · 订单已创建' }}
        </p>
        <p class="font-mono text-slate-600 dark:text-slate-300">{{ idemResult.orderId }} · ¥{{ idemResult.amount }} · {{ idemResult.createdAt }}</p>
        <p class="mt-1 text-slate-500 dark:text-slate-400">{{ idemResult.note }}</p>
      </div>
      <div v-if="idemHistory.length" class="text-xs">
        <p class="mb-1 text-slate-400">提交历史（观察：同 key 多次提交 → 同一订单号）</p>
        <p v-for="h in idemHistory" :key="h.key" class="font-mono text-slate-500 dark:text-slate-400">
          key=<span class="text-primary-brand">{{ h.key }}</span> → {{ h.orderId }} {{ h.replayed ? '(replayed)' : '(first)' }}
        </p>
      </div>
    </div>

    <!-- 令牌桶限流 -->
    <div class="site-card p-5">
      <h3 class="font-semibold">令牌桶限流可视化</h3>
      <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">突发 12 个请求打进令牌桶：容量内放行，令牌耗尽后拒绝并返回 Retry-After</p>
      <div class="mb-3 grid grid-cols-2 gap-3 text-xs">
        <label><span class="mb-1 block text-slate-500 dark:text-slate-400">桶容量：{{ capacity }}</span>
          <input v-model.number="capacity" type="range" min="1" max="12" class="w-full"></label>
        <label><span class="mb-1 block text-slate-500 dark:text-slate-400">补充速率：{{ refill }}/秒</span>
          <input v-model.number="refill" type="range" min="0.5" max="6" step="0.5" class="w-full"></label>
      </div>
      <button class="mb-3 w-full cursor-pointer rounded-lg bg-primary-brand py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="rateLoading" @click="fireRequests">{{ rateLoading ? '发送中…' : '突发 12 个请求' }}</button>
      <p v-if="rateErr" class="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ rateErr }}</p>
      <template v-if="rateResult">
        <div class="mb-2 flex gap-1.5">
          <span
            v-for="t in rateResult.timeline" :key="t.seq"
            class="flex h-8 flex-1 flex-col items-center justify-center rounded text-[10px] font-bold"
            :class="t.allowed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'"
            :title="t.allowed ? '放行' : `拒绝，${t.retryAfterSec}s 后重试`"
          >{{ t.seq }}</span>
        </div>
        <p class="text-xs text-slate-600 dark:text-slate-300">放行 <strong class="text-emerald-600">{{ rateResult.allowed }}</strong> / 拒绝 <strong class="text-red-500">{{ rateResult.rejected }}</strong>；响应头：<code class="font-mono">X-RateLimit-Remaining: {{ rateResult.headers['X-RateLimit-Remaining'] }}</code></p>
      </template>
    </div>
  </div>
</template>
