<script setup lang="ts">
// 分类页：借鉴 VitePress / Nextra 三栏文档布局 + mdBook 章节学习路径
// 左：全部分类导航 | 右：分类 Hero + 系列学习路径 + 文章卡片流
import { ArrowRight, BookOpen, Layers, LibraryBig } from 'lucide-vue-next'
import type { ArticleMeta, DbArticleRow } from '~/composables/useArticleMeta'

const route = useRoute()
const categoryKey = computed(() => route.params.name as string)
const category = computed(() => getCategory(categoryKey.value))

if (!category.value) {
  throw createError({ statusCode: 404, statusMessage: '分类不存在', fatal: true })
}

const { data: docs } = await useAsyncData(`category-${categoryKey.value}`, () =>
  queryCollection('content')
    .where('category', '=', categoryKey.value)
    .select('title', 'description', 'category', 'series', 'seriesOrder', 'tags', 'date', 'path')
    .order('date', 'DESC')
    .all()
)

// 全站各分类文章数（侧栏徽标用）
const { data: allDocs } = await useAsyncData('category-counts', () =>
  queryCollection('content').select('category', 'series').all()
)
const catCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const d of (allDocs.value || []) as Array<{ category?: string }>) {
    const key = d.category || ''
    if (key) counts.set(key, (counts.get(key) || 0) + 1)
  }
  return counts
})

// 该分类下的后台在线文章（已发布），失败静默为空
const { data: dbDocs } = await useAsyncData(`category-db-${categoryKey.value}`, async () => {
  const config = useRuntimeConfig()
  try {
    const res = await $fetch<{ code: number; data: { items: DbArticleRow[] } }>('/api/posts', {
      baseURL: config.public.apiBase,
      query: { category: categoryKey.value, size: 100 }
    })
    return (res.data?.items || []).map(toDbArticleMeta)
  } catch {
    return [] as ArticleMeta[]
  }
})

const articles = computed<ArticleMeta[]>(() => {
  const staticList = (docs.value || []).map(d => toArticleMeta(d as never)).filter((a): a is ArticleMeta => a !== null)
  const dbList = dbDocs.value || []
  const seen = new Set(dbList.map(a => a.slug))
  const all = [...dbList, ...staticList.filter(a => !seen.has(a.slug))]
  // 系列感知排序：同系列章节按 seriesOrder 连续成块，块与块之间按组内最新日期倒序；
  // 无系列文章自成一个"块"，按自身日期参与排序。
  const groups = new Map<string, ArticleMeta[]>()
  for (const a of all) {
    const key = a.series || `__solo__${a.slug}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(a)
  }
  const sortedGroups = [...groups.values()].sort((g1, g2) => {
    const d1 = g1.map(x => x.date || '').sort().at(-1) || ''
    const d2 = g2.map(x => x.date || '').sort().at(-1) || ''
    return d2.localeCompare(d1)
  })
  return sortedGroups.flatMap(group =>
    group[0]?.series
      ? group.sort((x, y) => (x.seriesOrder ?? 999) - (y.seriesOrder ?? 999))
      : group.sort((x, y) => (y.date || '').localeCompare(x.date || ''))
  )
})

// 当前分类下的系列（去重）
const seriesInCategory = computed(() => {
  const keys = new Set(articles.value.map(a => a.series).filter((s): s is string => Boolean(s)))
  return SERIES.filter(s => keys.has(s.key))
})

// mdBook 风格：每个系列的章节清单（按 seriesOrder 排好）
const chaptersOf = (seriesKey: string) =>
  articles.value
    .filter(a => a.series === seriesKey)
    .sort((x, y) => (x.seriesOrder ?? 999) - (y.seriesOrder ?? 999))

useSeoMeta({
  title: () => `${category.value?.name}教程 | 虞先森的技术站`,
  description: () => category.value?.description || ''
})
</script>

<template>
  <div class="mx-auto flex max-w-6xl gap-8 px-4 py-8 animate-fade-in">
    <!-- 侧栏：VitePress 风格分类导航 -->
    <aside class="hidden w-56 shrink-0 lg:block">
      <div class="sticky top-24 space-y-6">
        <div>
          <p class="doc-nav-title">全部分类</p>
          <ul class="space-y-0.5">
            <li v-for="cat in CATEGORIES" :key="cat.key">
              <NuxtLink
                :to="`/category/${cat.key}`"
                class="group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                :class="cat.key === categoryKey ? 'bg-primary-brand/5 font-semibold text-primary-brand dark:bg-primary-brand/10' : 'text-slate-600 dark:text-slate-300'"
              >
                <span
                  v-if="cat.key === categoryKey"
                  class="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary-brand"
                />
                <span class="h-2 w-2 shrink-0 rounded-full" :style="{ backgroundColor: cat.color }" />
                <span class="flex-1">{{ cat.name }}</span>
                <span class="text-[11px] tabular-nums text-slate-400">{{ catCounts.get(cat.key) || 0 }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
        <div v-if="seriesInCategory.length">
          <p class="doc-nav-title">本栏系列</p>
          <ul class="space-y-0.5">
            <li v-for="s in seriesInCategory" :key="s.key">
              <NuxtLink
                :to="`/series/${s.key}`"
                class="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-primary-brand dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Layers class="h-3.5 w-3.5 shrink-0" />{{ s.title }}
              </NuxtLink>
            </li>
          </ul>
        </div>
        <NuxtLink
          to="/series"
          class="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-2.5 py-2 text-xs text-slate-500 transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600 dark:text-slate-400"
        >
          <LibraryBig class="h-3.5 w-3.5" />查看全部学习路径
        </NuxtLink>
      </div>
    </aside>

    <!-- 主内容 -->
    <div class="min-w-0 flex-1">
      <!-- Hero -->
      <header class="doc-hero mb-8 animate-fade-in-up">
        <div class="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div>
            <div class="mb-3 flex flex-wrap items-center gap-2">
              <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: category?.color }" />
              <span class="doc-chip">教程分类</span>
              <span class="doc-chip">零基础友好</span>
            </div>
            <h1 class="mb-2 text-3xl font-bold tracking-tight">{{ category?.name }}<span class="text-primary-brand">教程</span></h1>
            <p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{{ category?.description }}</p>
            <div class="mt-5 flex items-center gap-6 text-sm">
              <span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">{{ articles.length }}</strong><span class="text-slate-500 dark:text-slate-400">篇文章</span></span>
              <span class="h-5 w-px bg-slate-200 dark:bg-slate-700" />
              <span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">{{ seriesInCategory.length }}</strong><span class="text-slate-500 dark:text-slate-400">个系列</span></span>
            </div>
          </div>
          <NuxtLink
            v-if="articles.length"
            :to="`/posts/${articles[0].slug}`"
            class="inline-flex items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white shadow-glow transition-colors hover:bg-primary-brand-dark"
          >
            <BookOpen class="h-4 w-4" />从第一篇开始<ArrowRight class="h-4 w-4" />
          </NuxtLink>
        </div>
      </header>

      <!-- 学习路径：mdBook 风格章节清单 -->
      <section v-if="seriesInCategory.length" class="mb-10">
        <div class="mb-4 flex items-center gap-2">
          <h2 class="text-lg font-semibold">学习路径</h2>
          <span class="text-xs text-slate-400">按章节顺序学，不迷路</span>
        </div>
        <div class="space-y-4">
          <div v-for="s in seriesInCategory" :key="s.key" class="site-card p-5">
            <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
              <h3 class="font-semibold">{{ s.title }}</h3>
              <NuxtLink :to="`/series/${s.key}`" class="text-xs font-medium text-primary-brand hover:underline">系列详情 →</NuxtLink>
            </div>
            <p class="mb-4 text-xs text-slate-500 dark:text-slate-400">{{ s.description }}</p>
            <ol class="learning-line relative space-y-0.5">
              <li v-for="(a, idx) in chaptersOf(s.key)" :key="a.slug" class="relative flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <span class="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold tabular-nums text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {{ String(idx + 1).padStart(2, '0') }}
                </span>
                <NuxtLink :to="`/posts/${a.slug}`" class="min-w-0 flex-1 truncate text-sm hover:text-primary-brand">{{ a.title }}</NuxtLink>
                <span class="hidden shrink-0 text-xs text-slate-400 sm:block">{{ a.date }}</span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <!-- 文章卡片流 -->
      <section>
        <div class="mb-4 flex items-center gap-2">
          <h2 class="text-lg font-semibold">全部文章</h2>
          <span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">{{ articles.length }}</span>
        </div>
        <div v-if="articles.length" class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ArticleCard v-for="a in articles" :key="a.slug" :article="a" />
        </div>
        <div v-else class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600">
          该分类下的文章正在迁移中
        </div>
      </section>
    </div>
  </div>
</template>
