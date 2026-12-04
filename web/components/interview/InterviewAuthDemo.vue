<script setup lang="ts">
// 模块四演示：JWT 签发 → 篡改提权 → 验签拦截 + 口令哈希方案对比
interface JwtIssued { token: string; header: Record<string, string>; payload: Record<string, unknown>; structure: string }
interface VerifyResult { tampered: boolean; tamperedRole: string | null; result: { valid: boolean; reason?: string; detail: string; payload?: Record<string, unknown> }; conclusion: string }
interface HashRow { scheme: string; digest: string; ms: number; note: string; crackEstimate: string }

const config = useRuntimeConfig()

// ---- JWT ----
const issued = ref<JwtIssued | null>(null)
const verifyResult = ref<VerifyResult | null>(null)
const jwtErr = ref('')
const jwtLoading = ref(false)

const issueJwt = async () => {
  jwtLoading.value = true
  jwtErr.value = ''
  verifyResult.value = null
  try {
    const res = await $fetch<{ code: number; data: JwtIssued }>('/api/interview/auth/jwt/issue', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { sub: 'user-42', role: 'user', ttl_sec: 900 }
    })
    issued.value = res.data
  } catch {
    jwtErr.value = '调用失败：请确认后端已启动（uvicorn app.main:app --reload）'
  } finally {
    jwtLoading.value = false
  }
}

const verifyJwt = async (tamper: boolean) => {
  if (!issued.value) return
  jwtLoading.value = true
  jwtErr.value = ''
  try {
    const res = await $fetch<{ code: number; data: VerifyResult }>('/api/interview/auth/jwt/verify', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { token: issued.value.token, tamper }
    })
    verifyResult.value = res.data
  } catch {
    jwtErr.value = '调用失败：请确认后端已启动'
  } finally {
    jwtLoading.value = false
  }
}

const segs = computed(() => issued.value ? issued.value.token.split('.') : [])

// ---- 口令哈希 ----
const password = ref('P@ssw0rd123')
const hashRows = ref<HashRow[]>([])
const hashErr = ref('')
const hashLoading = ref(false)

const runHash = async () => {
  hashLoading.value = true
  hashErr.value = ''
  try {
    const res = await $fetch<{ code: number; data: { rows: HashRow[] } }>('/api/interview/auth/password', {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { password: password.value }
    })
    hashRows.value = res.data.rows
  } catch {
    hashErr.value = '调用失败：请确认后端已启动'
  } finally {
    hashLoading.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- JWT 实验室 -->
    <div class="site-card p-5">
      <h3 class="font-semibold">JWT 实验室：签发 → 篡改提权 → 验签拦截</h3>
      <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">三步攻防闭环：先签一枚普通用户 token，把 role 改成 admin 试试能不能过验签</p>
      <div class="mb-3 flex flex-wrap gap-2">
        <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="jwtLoading" @click="issueJwt">① 签发 JWT（role=user）</button>
        <button class="cursor-pointer rounded-lg bg-slate-100 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-700 dark:text-slate-300" :disabled="!issued || jwtLoading" @click="verifyJwt(false)">② 正常验签</button>
        <button class="cursor-pointer rounded-lg bg-red-500 px-4 py-2 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-50" :disabled="!issued || jwtLoading" @click="verifyJwt(true)">③ 篡改 role=admin 再验签</button>
      </div>
      <p v-if="jwtErr" class="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ jwtErr }}</p>

      <div v-if="issued" class="mb-3 space-y-2 text-xs">
        <!-- 三段结构可视化 -->
        <div class="flex flex-wrap gap-1 font-mono">
          <span class="max-w-full break-all rounded bg-sky-100 px-2 py-1 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">header: {{ segs[0] }}</span>
          <span class="max-w-full break-all rounded bg-violet-100 px-2 py-1 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">payload: {{ segs[1] }}</span>
          <span class="max-w-full break-all rounded bg-slate-200 px-2 py-1 text-slate-600 dark:bg-slate-700 dark:text-slate-300">signature: {{ segs[2] }}</span>
        </div>
        <p class="text-slate-500 dark:text-slate-400">{{ issued.structure }}</p>
        <p class="font-mono text-slate-600 dark:text-slate-300">payload 明文：{{ JSON.stringify(issued.payload) }} ← 前两段只是 Base64URL 编码，明文可见</p>
      </div>

      <div v-if="verifyResult" class="rounded-lg border p-4 text-xs" :class="verifyResult.result.valid ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-900/20' : 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20'">
        <p class="mb-1 font-bold" :class="verifyResult.result.valid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'">
          {{ verifyResult.result.valid ? '✓ 验签通过' : '✗ 验签失败（401）' }} —— {{ verifyResult.result.detail }}
        </p>
        <p v-if="verifyResult.tampered" class="text-slate-600 dark:text-slate-300">攻击者把 role 从 <code class="font-mono">user</code> 改成 <code class="font-mono text-red-500">{{ verifyResult.tamperedRole }}</code>，但没改签名 → HMAC 校验立即拦截。改一个字节都不行。</p>
        <p class="mt-1 text-slate-500 dark:text-slate-400">{{ verifyResult.conclusion }}</p>
      </div>
    </div>

    <!-- 口令哈希 -->
    <div class="site-card p-5">
      <h3 class="font-semibold">口令哈希方案对比（真实计时）</h3>
      <p class="mb-3 text-xs text-slate-500 dark:text-slate-400">MD5 / SHA-1+盐 / PBKDF2-12万轮 的单次耗时与 GPU 集群破解成本估算</p>
      <div class="mb-3 flex gap-2">
        <input v-model="password" type="text" class="flex-1 rounded-lg border border-slate-200 bg-transparent px-3 py-2 text-xs outline-none focus:border-primary-brand dark:border-slate-600" placeholder="输入测试口令">
        <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="hashLoading" @click="runHash">{{ hashLoading ? '计算中…' : '对比三种方案' }}</button>
      </div>
      <p v-if="hashErr" class="mb-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ hashErr }}</p>
      <div v-if="hashRows.length" class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="text-slate-400">
            <tr><th class="py-1.5 pr-3">方案</th><th class="py-1.5 pr-3">单次耗时</th><th class="py-1.5 pr-3">64 位熵口令破解估算*</th><th class="py-1.5">点评</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in hashRows" :key="r.scheme" class="border-t border-slate-100 dark:border-slate-700">
              <td class="py-2 pr-3 font-medium">{{ r.scheme }}</td>
              <td class="py-2 pr-3 font-mono">{{ r.ms }}ms</td>
              <td class="py-2 pr-3" :class="r.scheme.startsWith('PBKDF2') ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'">{{ r.crackEstimate }}</td>
              <td class="py-2 text-slate-500 dark:text-slate-400">{{ r.note }}</td>
            </tr>
          </tbody>
        </table>
        <p class="mt-2 text-[11px] text-slate-400">* 量级估算：按 8 卡 GPU 集群 ~1000 亿次/秒（快哈希）推算期望耗时，仅用于体感对比，实际取决于口令熵值。</p>
      </div>
    </div>
  </div>
</template>
