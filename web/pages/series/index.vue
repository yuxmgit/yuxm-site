<script setup lang="ts">
// 学习路径总览页：mdBook / MkDocs Material 的「课程目录」布局
// 把每个系列做成一张带章节清单的课程卡，按分类分组
import { ArrowRight, BookMarked, GraduationCap, Layers } from 'lucide-vue-next'

const { data: allDocs } = await useAsyncData('series-index-docs', () =>
  queryCollection('content')
    .select('title', 'description', 'category', 'series', 'seriesOrder', 'path')
    .all()
)

type DocRow = { title: string; series?: string; seriesOrder?: number; path?: string }
const chaptersOf = (key: string) =>
  ((allDocs.value || []) as DocRow[])
    .filter(d => d.series === key)
    .sort((a, b) => (a.seriesOrder ?? 999) - (b.seriesOrder ?? 999))

const totalChapters = computed(() => SERIES.reduce((n, s) => n + chaptersOf(s.key).length, 0))

const groups = computed(() =>
  CATEGORIES
    .map(cat => ({ cat, list: SERIES.filter(s => s.category === cat.key) }))
    .filter(g => g.list.length > 0)
)

useSeoMeta({
  title: '学习路径 | 虞先森的技术站',
  description: '按系列组织的零基础教程路径：Redis、Docker、Jenkins、JWT、OAuth2、Git、消息队列等，按章节顺序学，不迷路。'
})
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-8 animate-fade-in">
    <!-- Hero -->
    <header class="doc-hero mb-10 animate-fade-in-up">
      <div class="relative z-10 flex flex-wrap items-center justify-between gap-6">
        <div>
          <div class="mb-3 flex items-center gap-2">
            <span class="doc-chip"><GraduationCap class="h-3.5 w-3.5" />系统学习</span>
            <span class="doc-chip">按章节顺序</span>
          </div>
          <h1 class="mb-2 text-3xl font-bold tracking-tight">学习<span class="text-primary-brand">路径</span></h1>
          <p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            零散看文章容易「学完就忘」。这里把同主题的文章串成一条线，从 0 基础到实战，一章一章往后走。
          </p>
          <div class="mt-5 flex items-center gap-6 text-sm">
            <span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">{{ SERIES.length }}</strong><span class="text-slate-500 dark:text-slate-400">条路径</span></span>
            <span class="h-5 w-px bg-slate-200 dark:bg-slate-700" />
            <span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">{{ totalChapters }}</strong><span class="text-slate-500 dark:text-slate-400">个章节</span></span>
          </div>
        </div>
        <div class="hidden rounded-xl border border-slate-200 bg-white/70 p-4 text-sm shadow-soft backdrop-blur-sm sm:block dark:border-slate-700 dark:bg-slate-800/70">
          <p class="mb-2 font-semibold">怎么使用这一页？</p>
          <ol class="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <li>挑一个你正在做的主题</li>
            <li>点「开始第 1 章」进入教程</li>
            <li>文章右侧目录可随时跳章节</li>
          </ol>
        </div>
      </div>
    </header>

    <!-- 按分类分组的课程卡 -->
    <section v-for="g in groups" :key="g.cat.key" class="mb-10">
      <div class="mb-4 flex items-center gap-2">
        <span class="h-2.5 w-2.5 rounded-full" :style="{ backgroundColor: g.cat.color }" />
        <h2 class="text-lg font-semibold">{{ g.cat.name }}</h2>
        <span class="text-xs text-slate-400">{{ g.list.length }} 条路径</span>
        <NuxtLink :to="`/category/${g.cat.key}`" class="ml-auto text-xs text-primary-brand hover:underline">进入分类 →</NuxtLink>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div v-for="s in g.list" :key="s.key" class="site-card flex flex-col p-5">
          <div class="mb-2 flex items-start justify-between gap-2">
            <h3 class="font-semibold leading-snug">{{ s.title }}</h3>
            <span class="shrink-0 rounded-full bg-primary-brand/5 px-2 py-0.5 text-[11px] font-medium text-primary-brand">{{ chaptersOf(s.key).length }} 章</span>
          </div>
          <p class="mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{{ s.description }}</p>

          <ol class="mb-4 flex-1 space-y-1">
            <li v-for="(ch, idx) in chaptersOf(s.key).slice(0, 3)" :key="ch.path" class="flex items-center gap-2 text-xs">
              <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-[10px] text-slate-500 dark:bg-slate-700 dark:text-slate-300">{{ String(idx + 1).padStart(2, '0') }}</span>
              <NuxtLink :to="`/posts/${(ch.path || '').replace(/^\//, '')}`" class="min-w-0 flex-1 truncate text-slate-600 hover:text-primary-brand dark:text-slate-300">{{ ch.title }}</NuxtLink>
            </li>
            <li v-if="chaptersOf(s.key).length > 3" class="pl-7 text-xs text-slate-400">还有 {{ chaptersOf(s.key).length - 3 }} 章…</li>
            <li v-if="!chaptersOf(s.key).length" class="text-xs text-slate-400">章节整理中</li>
          </ol>

          <div class="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700">
            <NuxtLink :to="`/series/${s.key}`" class="flex items-center gap-1 text-xs text-slate-500 hover:text-primary-brand dark:text-slate-400"><Layers class="h-3.5 w-3.5" />系列详情</NuxtLink>
            <NuxtLink
              v-if="chaptersOf(s.key).length"
              :to="`/posts/${(chaptersOf(s.key)[0].path || '').replace(/^\//, '')}`"
              class="inline-flex items-center gap-1 rounded-lg bg-primary-brand px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark"
            ><BookMarked class="h-3.5 w-3.5" />开始第 1 章<ArrowRight class="h-3.5 w-3.5" /></NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
