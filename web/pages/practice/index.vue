<script setup lang="ts">
// 后端进阶实战总览页：六大模块卡片 + 学习进度（localStorage 持久化）
// 与 /series 学习路径页同构，但以「核心考点 + 可运行演示」为单位组织
import { ArrowRight, BookMarked, CheckCircle2, Circle, Database, Gauge, GraduationCap, Network, Plug, Rocket, Shield, Zap } from 'lucide-vue-next'

// 模块图标名 -> 组件（lucide 图标不参与自动导入，需显式映射）
const ICONS: Record<string, unknown> = { Network, Plug, Database, Shield, Rocket, Gauge }
const iconOf = (name: string) => ICONS[name] || GraduationCap

const { data: docs } = await useAsyncData('practice-index-docs', () =>
  queryCollection('content')
    .select('title', 'description', 'category', 'series', 'path', 'date')
    .where('category', '=', 'practice')
    .all()
)

const articleCount = computed(() => (docs.value || []).length)

// ---- 学习进度：localStorage 键 yuxm-practice-progress ----
const PROGRESS_KEY = 'yuxm-practice-progress'
const doneKeys = ref<string[]>([])
const isClient = ref(false)

onMounted(() => {
  isClient.value = true
  try {
    doneKeys.value = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]')
  } catch { doneKeys.value = [] }
})

const isDone = (key: string) => doneKeys.value.includes(key)
const progressPct = computed(() =>
  Math.round((PRACTICE_MODULES.filter(m => isDone(m.key)).length / PRACTICE_MODULES.length) * 100)
)

// 供模块页同步进度（同窗口监听 storage 之外的直接变更）
watch(doneKeys, v => {
  if (isClient.value) localStorage.setItem(PROGRESS_KEY, JSON.stringify(v))
}, { deep: true })

useSeoMeta({
  title: '后端进阶实战 | 虞先森的技术站',
  description: '后端核心考点按六大模块组织：架构选型、接口设计、数据库缓存、鉴权安全、部署运维、性能排查，每个考点配可运行的在线演示，原理 + 实操一体。'
})
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-8 animate-fade-in">
    <!-- Hero -->
    <header class="doc-hero mb-10 animate-fade-in-up">
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-6">
        <div>
          <div class="mb-3 flex items-center gap-2">
            <span class="doc-chip"><GraduationCap class="h-3.5 w-3.5" />后端进阶实战</span>
            <span class="doc-chip">原理 + 可运行演示</span>
          </div>
          <h1 class="mb-2 text-3xl font-bold tracking-tight">后端<span class="text-primary-brand">核心考点</span>实战</h1>
          <p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            零散看文章容易看过就忘。这里把后端核心考点组织成六大模块，每个模块 = 原理手册 + 一个真跑得起来的在线演示：
            亲手把热 key 打穿、篡改 JWT 提权被拦截、看金丝雀自动回滚——讲出来的都是你亲手跑过的东西。
          </p>
          <div class="mt-5 flex items-center gap-6 text-sm">
            <span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">{{ PRACTICE_MODULES.length }}</strong><span class="text-slate-500 dark:text-slate-400">个模块</span></span>
            <span class="h-5 w-px bg-slate-200 dark:bg-slate-700" />
            <span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">{{ PRACTICE_MODULES.reduce((n, m) => n + m.topics.length, 0) }}</strong><span class="text-slate-500 dark:text-slate-400">个考点</span></span>
            <span class="h-5 w-px bg-slate-200 dark:bg-slate-700" />
            <span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">{{ articleCount }}</strong><span class="text-slate-500 dark:text-slate-400">篇手册</span></span>
          </div>
        </div>
        <!-- 学习进度 -->
        <div v-if="isClient" class="hidden rounded-xl border border-slate-200 bg-white/70 p-4 shadow-soft backdrop-blur-sm sm:block dark:border-slate-700 dark:bg-slate-800/70">
          <p class="mb-2 flex items-center gap-1.5 text-sm font-semibold"><Zap class="h-4 w-4 text-primary-brand" />学习进度</p>
          <div class="mb-2 h-2 w-56 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            <div class="h-full rounded-full bg-gradient-to-r from-primary-brand to-cyan-400 transition-all" :style="{ width: `${progressPct}%` }" />
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">{{ doneKeys.length }} / {{ PRACTICE_MODULES.length }} 个模块已标记学习（{{ progressPct }}%）</p>
        </div>
      </div>
    </header>

    <!-- 模块卡片 -->
    <section class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="(m, idx) in PRACTICE_MODULES" :key="m.key" class="site-card flex flex-col p-5">
        <div class="mb-3 flex items-start justify-between gap-2">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl text-white" :style="{ backgroundColor: m.color }">
            <component :is="iconOf(m.icon)" class="h-5 w-5" />
          </span>
          <button
            v-if="isClient"
            class="flex cursor-pointer items-center gap-1 rounded-full px-2 py-1 text-[11px] transition-colors"
            :class="isDone(m.key)
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
              : 'bg-slate-100 text-slate-400 hover:text-slate-600 dark:bg-slate-700'"
            @click="isDone(m.key) ? doneKeys = doneKeys.filter(k => k !== m.key) : doneKeys.push(m.key)"
          >
            <CheckCircle2 v-if="isDone(m.key)" class="h-3.5 w-3.5" />
            <Circle v-else class="h-3.5 w-3.5" />
            {{ isDone(m.key) ? '已学习' : '标记学习' }}
          </button>
        </div>
        <p class="mb-1 font-mono text-[11px] text-slate-400">MODULE {{ String(idx + 1).padStart(2, '0') }}</p>
        <h2 class="mb-1.5 font-semibold leading-snug">{{ m.name }}</h2>
        <p class="mb-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{{ m.description }}</p>
        <ul class="mb-4 flex-1 space-y-1">
          <li v-for="t in m.topics" :key="t" class="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span class="h-1 w-1 shrink-0 rounded-full" :style="{ backgroundColor: m.color }" />{{ t }}
          </li>
        </ul>
        <div class="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700">
          <span class="flex items-center gap-1 text-[11px] text-slate-400"><Zap class="h-3 w-3" />含在线演示</span>
          <NuxtLink
            :to="`/practice/${m.key}`"
            class="inline-flex items-center gap-1 rounded-lg bg-primary-brand px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark"
          ><BookMarked class="h-3.5 w-3.5" />开始学习<ArrowRight class="h-3.5 w-3.5" /></NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
