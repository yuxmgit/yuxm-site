<script setup lang="ts">
// 后端进阶实战模块页：上半是核心考点手册（content/practice/<key>.md 渲染），下半是可运行演示面板
// 演示组件显式导入映射（演示组件位于 components/practice/，与 usePracticeModules.ts 的 demoComponent 对应）
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical, Zap } from 'lucide-vue-next'
import PracticeArchDemo from '~/components/practice/PracticeArchDemo.vue'
import PracticeApiDemo from '~/components/practice/PracticeApiDemo.vue'
import PracticeDbCacheDemo from '~/components/practice/PracticeDbCacheDemo.vue'
import PracticeAuthDemo from '~/components/practice/PracticeAuthDemo.vue'
import PracticeOpsDemo from '~/components/practice/PracticeOpsDemo.vue'
import PracticePerfDemo from '~/components/practice/PracticePerfDemo.vue'

const DEMO_COMPONENTS: Record<string, unknown> = {
  PracticeArchDemo,
  PracticeApiDemo,
  PracticeDbCacheDemo,
  PracticeAuthDemo,
  PracticeOpsDemo,
  PracticePerfDemo
}

const route = useRoute()
const moduleKey = computed(() => String(route.params.module || ''))
const moduleMeta = computed(() => getPracticeModule(moduleKey.value))

if (!moduleMeta.value) {
  throw createError({ statusCode: 404, statusMessage: '模块不存在', fatal: true })
}

// 手册正文：content/practice/<key>.md
const { data: doc, error } = await useAsyncData(`practice-${moduleKey.value}`, () =>
  queryCollection('content').path(`/practice/${moduleKey.value}`).first()
)

if (error.value || !doc.value) {
  throw createError({ statusCode: 404, statusMessage: '手册不存在', fatal: true })
}

const demoComp = computed(() => DEMO_COMPONENTS[moduleMeta.value!.demoComponent] || null)

// ---- 学习进度（与 /practice 总览页共享同一 localStorage 键）----
const PROGRESS_KEY = 'yuxm-practice-progress'
const done = ref(false)
onMounted(() => {
  try {
    const list: string[] = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]')
    done.value = list.includes(moduleKey.value)
  } catch { done.value = false }
})
const toggleDone = () => {
  done.value = !done.value
  try {
    const list: string[] = JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]')
    const next = done.value ? [...new Set([...list, moduleKey.value])] : list.filter(k => k !== moduleKey.value)
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next))
  } catch { /* 忽略隐私模式写入失败 */ }
}

// 系列导航：六模块顺序上一/下一
const idx = computed(() => PRACTICE_MODULES.findIndex(m => m.key === moduleKey.value))
const prevModule = computed(() => idx.value > 0 ? PRACTICE_MODULES[idx.value - 1] : null)
const nextModule = computed(() => idx.value < PRACTICE_MODULES.length - 1 ? PRACTICE_MODULES[idx.value + 1] : null)

useSeoMeta({
  title: `${moduleMeta.value.name} | 后端进阶实战`,
  description: moduleMeta.value.description
})
</script>

<template>
  <div v-if="moduleMeta && doc" class="mx-auto max-w-6xl px-4 py-8 animate-fade-in">
    <!-- 面包屑 + 模块头 -->
    <nav class="mb-4 flex items-center gap-1 text-xs text-slate-400">
      <NuxtLink to="/practice" class="flex items-center gap-1 hover:text-primary-brand"><ArrowLeft class="h-3.5 w-3.5" />后端进阶实战</NuxtLink>
      <span>/</span>
      <span class="text-slate-600 dark:text-slate-300">{{ moduleMeta.name }}</span>
    </nav>

    <header
      class="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 p-6 dark:border-slate-700"
      :style="{ background: `linear-gradient(135deg, ${moduleMeta.color}14, transparent 60%)` }"
    >
      <div class="flex items-start gap-4">
        <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white" :style="{ backgroundColor: moduleMeta.color }">
          <Zap class="h-6 w-6" />
        </span>
        <div>
          <h1 class="text-2xl font-bold tracking-tight">{{ moduleMeta.name }}</h1>
          <p class="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-300">{{ moduleMeta.description }}</p>
          <div class="mt-2 flex flex-wrap gap-1.5">
            <span v-for="t in moduleMeta.topics" :key="t" class="rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">{{ t }}</span>
          </div>
        </div>
      </div>
      <button
        class="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
        :class="done
          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
          : 'bg-slate-900 text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900'"
        @click="toggleDone"
      >
        <CheckCircle2 class="h-4 w-4" />{{ done ? '已标记学习' : '标记已学' }}
      </button>
    </header>

    <!-- 手册正文 -->
    <div class="prose-nuxt mb-10 transition-[font-size]">
      <ContentRenderer :value="doc" />
    </div>

    <!-- 可运行演示 -->
    <section v-if="demoComp" class="mb-10">
      <div class="mb-4 flex items-center gap-2">
        <FlaskConical class="h-5 w-5 text-primary-brand" />
        <h2 class="text-lg font-semibold">可运行演示</h2>
        <span class="text-xs text-slate-400">数据来自本站 API（/api/practice/*），启动后端即可真实执行</span>
      </div>
      <component :is="demoComp" />
    </section>

    <!-- 模块导航 -->
    <nav class="flex items-center justify-between border-t border-slate-200 pt-6 dark:border-slate-700">
      <NuxtLink v-if="prevModule" :to="`/practice/${prevModule.key}`" class="flex items-center gap-2 text-sm text-slate-500 hover:text-primary-brand dark:text-slate-400">
        <ArrowLeft class="h-4 w-4" />{{ prevModule.name }}
      </NuxtLink>
      <span v-else />
      <NuxtLink v-if="nextModule" :to="`/practice/${nextModule.key}`" class="flex items-center gap-2 text-sm font-medium text-primary-brand hover:underline">
        {{ nextModule.name }}<ArrowRight class="h-4 w-4" />
      </NuxtLink>
    </nav>
  </div>
</template>
