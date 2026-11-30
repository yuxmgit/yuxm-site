<script setup lang="ts">
// API 文档页：读取 FastAPI openapi.json，按标签分组展示；GET 接口支持在线调试
import { Play, Send, Server } from 'lucide-vue-next'

const config = useRuntimeConfig()
const { isLoggedIn, authFetch } = useAuth()

interface Operation { path: string; method: string; summary: string; operationId: string }
interface Spec { paths: Record<string, Record<string, { summary?: string; tags?: string[]; operationId?: string }>> }

const { data: spec, error: specError } = await useFetch<Spec>('/openapi.json', {
  baseURL: config.public.apiBase,
  server: false
})

const METHOD_COLORS: Record<string, string> = {
  get: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  post: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  put: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  patch: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  delete: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
}

const groups = computed<Array<{ tag: string; ops: Operation[] }>>(() => {
  if (!spec.value?.paths) return []
  const map = new Map<string, Operation[]>()
  for (const [path, methods] of Object.entries(spec.value.paths)) {
    for (const method of Object.keys(methods)) {
      if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue
      const op = methods[method]
      const tag = op.tags?.[0] || 'other'
      if (!map.has(tag)) map.set(tag, [])
      map.get(tag)!.push({ path, method, summary: op.summary || '', operationId: op.operationId || '' })
    }
  }
  return [...map.entries()].map(([tag, ops]) => ({ tag, ops }))
})

const keyword = ref('')
const filteredGroups = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return groups.value
  return groups.value
    .map(g => ({ tag: g.tag, ops: g.ops.filter(o => `${o.path} ${o.summary}`.toLowerCase().includes(k)) }))
    .filter(g => g.ops.length)
})

// 在线调试（仅无路径参数的 GET 接口）
const trying = ref<string | null>(null)
const tryResult = ref<{ key: string; status: string; body: string } | null>(null)

const tryGet = async (op: Operation) => {
  const key = `${op.method} ${op.path}`
  if (op.path.includes('{')) return
  trying.value = key
  tryResult.value = null
  try {
    const res = await authFetch<{ code?: number; message?: string }>(`/api${op.path}`)
    tryResult.value = { key, status: '200 OK', body: JSON.stringify(res, null, 2) }
  } catch (err: unknown) {
    const e = err as { data?: unknown; message?: string }
    tryResult.value = { key, status: 'error', body: JSON.stringify(e?.data ?? { message: e?.message }, null, 2) }
  } finally {
    trying.value = null
  }
}

useSeoMeta({
  title: 'API 文档 | 虞先森的技术站',
  description: '本站后端（FastAPI）的 OpenAPI 接口文档，登录后可在线调试 GET 接口。'
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-8 animate-fade-in">
    <header class="doc-hero mb-8 animate-fade-in-up">
      <div class="relative z-10">
        <div class="mb-3 flex items-center gap-2">
          <span class="doc-chip"><Server class="h-3.5 w-3.5" />FastAPI</span>
          <span class="doc-chip">OpenAPI 3.1</span>
        </div>
        <h1 class="mb-2 text-3xl font-bold tracking-tight">API <span class="text-primary-brand">文档</span></h1>
        <p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          本站自身的后端接口（教程与实现互相印证）。数据来自 FastAPI 自动生成的 OpenAPI 规范；登录管理员可在页内调试 GET 接口。
        </p>
        <div class="mt-4 max-w-md">
          <input
            v-model="keyword"
            type="text"
            placeholder="搜索接口路径或说明…"
            class="w-full rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm outline-none backdrop-blur-sm focus:border-primary-brand dark:border-slate-600 dark:bg-slate-800/70"
          />
        </div>
      </div>
    </header>

    <div v-if="specError" class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600">
      无法读取 OpenAPI 规范（{{ config.public.apiBase }}/openapi.json），请确认后端已启动。
    </div>

    <section v-for="g in filteredGroups" :key="g.tag" class="mb-8">
      <h2 class="mb-3 flex items-center gap-2 text-lg font-semibold">
        <Send class="h-4 w-4 text-primary-brand" />{{ g.tag }}
        <span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">{{ g.ops.length }}</span>
      </h2>
      <div class="site-card divide-y divide-slate-100 overflow-hidden dark:divide-slate-700/60">
        <div v-for="op in g.ops" :key="op.method + op.path" class="flex flex-wrap items-center gap-3 px-4 py-3">
          <span class="w-16 shrink-0 rounded px-2 py-0.5 text-center font-mono text-[11px] font-bold uppercase" :class="METHOD_COLORS[op.method]">{{ op.method }}</span>
          <code class="min-w-0 flex-1 truncate font-mono text-sm text-slate-700 dark:text-slate-200">/api{{ op.path }}</code>
          <span class="hidden text-xs text-slate-400 sm:block">{{ op.summary }}</span>
          <button
            v-if="op.method === 'get' && !op.path.includes('{')"
            class="flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-500 transition-colors hover:border-primary-brand hover:text-primary-brand disabled:opacity-50 dark:border-slate-600 dark:text-slate-400"
            :disabled="trying === op.method + op.path"
            @click="tryGet(op)"
          >
            <Play class="h-3 w-3" />{{ trying === op.method + op.path ? '请求中…' : '调试' }}
          </button>
        </div>
      </div>
    </section>

    <!-- 调试结果 -->
    <div v-if="tryResult" class="site-card mb-8 overflow-hidden p-0">
      <div class="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-700">
        <span class="font-mono text-xs">{{ tryResult.key }}</span>
        <span class="text-xs" :class="tryResult.status === '200 OK' ? 'text-emerald-500' : 'text-red-500'">{{ tryResult.status }}</span>
      </div>
      <pre class="max-h-80 overflow-auto bg-slate-50 p-4 font-mono text-xs leading-relaxed dark:bg-slate-800">{{ tryResult.body }}</pre>
    </div>
  </div>
</template>
