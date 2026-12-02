<script setup lang="ts">
// 首页：Hero（个人简介+架构亮点+开源入口）→ 精选分类 → 学习路径 → 最新文章
import { ArrowRight, Book, Container, Database, GitBranch, KeyRound, Server, ShieldCheck, Sparkles, Workflow } from 'lucide-vue-next'
import type { ArticleMeta, DbArticleRow } from '~/composables/useArticleMeta'

const config = useRuntimeConfig()

// 站点设置：站点名 / Hero 简介 / SEO 描述后台可改，未配置时用下面的默认文案
const siteSettings = useSiteSettings()
const siteName = computed(() => siteSettings.value.site_name || config.public.siteName)
const heroIntro = computed(() => siteSettings.value.hero_intro ||
  '你正在访问的这个网站，就是我的架构实践：Nuxt3 SSR/SSG + FastAPI + MySQL + Redis + ' +
  'JWT 黑名单踢下线 + OAuth2 + Docker Compose + Jenkins 流水线。' +
  '每一篇教程标注「本站实际使用的方案」，代码全部开源；消息队列等大章还配了 Python + Docker 一键实验。')
const seoDescription = computed(() => siteSettings.value.seo_description ||
  '零基础技术教程站：Redis 集群、MySQL 主从、Jenkins 流水线、Docker、消息队列（RabbitMQ/Kafka/RocketMQ）、JWT、OAuth2、Python 框架实战。本站自身架构即教程的最佳示例。')

// 最新文章：content 目录静态文章 + 后台在线文章合并，日期倒序取 6 篇
const { data: latestDocs } = await useAsyncData('latest-posts', () =>
  queryCollection('content')
    .select('title', 'description', 'category', 'series', 'seriesOrder', 'tags', 'date', 'path')
    .order('date', 'DESC')
    .limit(6)
    .all()
)

// 后台在线文章（已发布），失败静默为空
const { data: dbLatest } = await useAsyncData('latest-posts-db', async () => {
  try {
    const res = await $fetch<{ code: number; data: { items: DbArticleRow[] } }>('/api/posts', {
      baseURL: config.public.apiBase,
      query: { size: 6 }
    })
    return (res.data?.items || []).map(toDbArticleMeta)
  } catch {
    return []
  }
})

// 各分类文章数（分类卡片徽标）
const { data: allDocs } = await useAsyncData('index-category-counts', () =>
  queryCollection('content').select('category').all()
)
const catCounts = computed(() => {
  const counts = new Map<string, number>()
  for (const d of (allDocs.value || []) as Array<{ category?: string }>) {
    const key = d.category || ''
    if (key) counts.set(key, (counts.get(key) || 0) + 1)
  }
  return counts
})

const latestArticles = computed<ArticleMeta[]>(() => {
  const staticList = (latestDocs.value || []).map(doc => toArticleMeta(doc as never)).filter((a): a is ArticleMeta => a !== null)
  const dbList = dbLatest.value || []
  const seen = new Set(dbList.map(a => a.slug))
  return [...dbList, ...staticList.filter(a => !seen.has(a.slug))]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 6)
})

// 架构亮点：网站自身的实践
const highlights = [
  { icon: Server, title: 'FastAPI 后端', desc: '本站 API 即 FastAPI 实现，异步 SQLAlchemy + Pydantic' },
  { icon: Database, title: 'MySQL + Redis', desc: '双 token 校验走 Redis O(1) 读，无查询热点' },
  { icon: KeyRound, title: 'JWT 踢下线', desc: 'jti 黑名单 + token_version，实时强制下线' },
  { icon: ShieldCheck, title: 'OAuth2 登录', desc: 'GitHub / Gitee 授权码模式接入' },
  { icon: Container, title: 'Docker Compose', desc: 'nginx/web/api/mysql/redis 五容器编排' },
  { icon: Workflow, title: 'Jenkins CI/CD', desc: '流水线构建镜像并部署，健康检查' },
  { icon: GitBranch, title: '整站开源', desc: '代码与教程同仓库，实践可直接查看' },
  { icon: Book, title: 'SSG 静态化', desc: 'Nuxt Content 构建期索引，SEO 友好' }
]

useSeoMeta({
  title: () => `${siteName.value} | Redis · MySQL · Docker · 消息队列 · JWT · OAuth2`,
  description: () => seoDescription.value
})
</script>

<template>
  <div>
    <!-- Hero 区 -->
    <section class="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-900">
      <!-- 背景光晕（文档站常见的柔和渐变装饰） -->
      <div class="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-primary-brand/10 blur-3xl" />
      <div class="pointer-events-none absolute -right-16 top-10 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
      <div class="mx-auto max-w-6xl px-4 py-16 text-center animate-fade-in-up">
        <span class="doc-chip mx-auto mb-5 w-fit"><Sparkles class="h-3.5 w-3.5" />零基础 · 可动手 · 全开源</span>
        <h1 class="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
          写教程，也在<span class="bg-gradient-to-r from-primary-brand to-cyan-500 bg-clip-text text-transparent">跑</span>教程
        </h1>
        <p class="mx-auto mb-8 max-w-2xl whitespace-pre-line text-base leading-relaxed text-slate-600 dark:text-slate-300">{{ heroIntro }}</p>
        <div class="mb-10 flex items-center justify-center gap-3">
          <a
            :href="config.public.githubUrl"
            target="_blank"
            rel="noopener"
            class="rounded-lg bg-primary-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark"
          >GitHub 仓库</a>
          <a
            :href="config.public.giteeUrl"
            target="_blank"
            rel="noopener"
            class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600"
          >Gitee 仓库</a>
          <NuxtLink
            to="/about"
            class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600"
          >关于我</NuxtLink>
        </div>

        <!-- 架构亮点卡片 -->
        <div class="grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="h in highlights" :key="h.title" class="site-card p-4">
            <component :is="h.icon" class="mb-2 h-5 w-5 text-primary-brand" />
            <h3 class="mb-1 text-sm font-semibold">{{ h.title }}</h3>
            <p class="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{{ h.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 精选分类 -->
    <section class="mx-auto max-w-6xl px-4 py-12">
      <div class="mb-6 flex items-end justify-between gap-4">
        <div>
          <p class="doc-nav-title mb-1">CATEGORIES</p>
          <h2 class="text-xl font-semibold">教程分类</h2>
        </div>
        <NuxtLink to="/series" class="inline-flex items-center gap-1 text-sm font-medium text-primary-brand hover:underline">按学习路径学<ArrowRight class="h-4 w-4" /></NuxtLink>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink v-for="cat in CATEGORIES" :key="cat.key" :to="`/category/${cat.key}`" class="site-card group relative overflow-hidden p-5">
          <span class="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-50 transition-transform duration-300 group-hover:scale-x-100" :style="{ background: `linear-gradient(90deg, ${cat.color}, transparent)` }" />
          <div class="mb-3 flex items-center justify-between">
            <span class="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white shadow-sm" :style="{ backgroundColor: cat.color }">
              {{ cat.name.slice(0, 1) }}
            </span>
            <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] tabular-nums text-slate-500 dark:bg-slate-700 dark:text-slate-300">{{ catCounts.get(cat.key) || 0 }} 篇</span>
          </div>
          <h3 class="mb-1 font-semibold transition-colors group-hover:text-primary-brand">{{ cat.name }}</h3>
          <p class="line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{{ cat.description }}</p>
        </NuxtLink>
      </div>
    </section>

    <!-- 学习路径入口 -->
    <section class="mx-auto max-w-6xl px-4 pb-4">
      <NuxtLink to="/series" class="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary-brand/20 bg-gradient-to-r from-primary-brand/5 via-cyan-400/5 to-transparent px-6 py-5 transition-all hover:border-primary-brand/40 hover:shadow-glow dark:border-primary-brand/30">
        <div>
          <p class="doc-nav-title mb-1">LEARNING PATHS</p>
          <h2 class="text-lg font-semibold">别东一篇西一篇，按章节系统学</h2>
          <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Redis、Docker、Jenkins、Git、消息队列……每个系列都有清晰的顺序与动手任务。</p>
        </div>
        <span class="inline-flex items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white transition-colors group-hover:bg-primary-brand-dark">查看全部学习路径<ArrowRight class="h-4 w-4" /></span>
      </NuxtLink>
    </section>

    <!-- 最新文章 -->
    <section class="mx-auto max-w-6xl px-4 py-12 pb-16">
      <div class="mb-6 flex items-end justify-between gap-4">
        <div>
          <p class="doc-nav-title mb-1">LATEST</p>
          <h2 class="text-xl font-semibold">最新文章</h2>
        </div>
      </div>
      <div v-if="latestArticles.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <ArticleCard v-for="a in latestArticles" :key="a.slug" :article="a" />
      </div>
      <div v-else class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600">
        文章将在内容迁移后展示（content/ 目录下的 Markdown 即文章）
      </div>
    </section>
  </div>
</template>
