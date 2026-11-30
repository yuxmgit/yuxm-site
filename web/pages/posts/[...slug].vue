<script setup lang="ts">
// 文章详情页：借鉴 VitePress / Nextra 的阅读体验
// 顶部阅读进度条 + Hero 头图 + 高亮目录(TOC) + 系列章节导航 + 上下篇 + 阅读数
import { Calendar, ChevronLeft, ChevronRight, Clock, Eye, ListTree, Tag } from 'lucide-vue-next'

const route = useRoute()
const config = useRuntimeConfig()

// 路径如 /posts/redis-cluster/01-intro，取 redis-cluster/01-intro 作为内容路径
const contentPath = computed(() =>
  (route.params.slug as string[]).join('/')
)

// ① 优先查在线文章库（后台新建/编辑的文章），查不到回退 content/ 静态 Markdown
interface DbArticleData {
  id: number
  slug: string
  title: string
  description: string
  category: string
  tags: string[]
  date: string | null
  series: string
  seriesOrder: number | null
  sourceRepo: string
  contentMd: string
}

const { data: dbResp } = await useAsyncData(`post-db-${contentPath.value}`, async () => {
  try {
    const res = await $fetch<{ code: number; data: DbArticleData }>(`/api/posts/${contentPath.value}`, {
      baseURL: config.public.apiBase
    })
    return res.code === 0 ? res.data : null
  } catch {
    return null // 404/网络错误都视为"无在线文章"，走静态回退
  }
})

const dbArticle = computed(() => dbResp.value as DbArticleData | null)

const { data: doc, error } = await useAsyncData(`post-${contentPath.value}`, () =>
  queryCollection('content').path(`/${contentPath.value}`).first()
)

if (!dbArticle.value && (error.value || !doc.value)) {
  throw createError({ statusCode: 404, statusMessage: '文章不存在', fatal: true })
}

const article = computed<ArticleMeta | null>(() => {
  if (dbArticle.value) {
    return {
      title: dbArticle.value.title,
      description: dbArticle.value.description,
      category: dbArticle.value.category,
      series: dbArticle.value.series || undefined,
      seriesOrder: dbArticle.value.seriesOrder ?? undefined,
      tags: dbArticle.value.tags,
      date: (dbArticle.value.date || '').slice(0, 10),
      sourceRepo: dbArticle.value.sourceRepo || undefined,
      slug: dbArticle.value.slug
    }
  }
  return toArticleMeta(doc.value as never)
})

// 在线文章：Markdown -> 安全 HTML（sanitize-html 白名单过滤）+ 目录提取
const dbHtml = computed(() => (dbArticle.value ? renderMarkdown(dbArticle.value.contentMd) : ''))
const category = computed(() => getCategory(article.value?.category || ''))
const series = computed(() => article.value?.series ? getSeries(article.value.series) : undefined)

// 预计阅读时长（中文按 ~400 字/分钟估算）
const readingMinutes = computed(() => {
  const text = dbArticle.value?.contentMd || JSON.stringify(doc.value?.body || '')
  return Math.max(1, Math.ceil(text.length / 400))
})

// 同系列上下篇（按 seriesOrder 排序）+ 相关文章推荐（分类/系列/tag 重合度）
const { data: siblings } = await useAsyncData(`post-siblings-${contentPath.value}`, () =>
  queryCollection('content')
    .where('series', '=', article.value?.series || '__none__')
    .select('title', 'path', 'seriesOrder', 'date')
    .order('seriesOrder', 'ASC')
    .order('date', 'ASC')
    .all()
)

const { data: relatedDocs } = await useAsyncData(`related-${contentPath.value}`, () =>
  queryCollection('content')
    .select('title', 'description', 'category', 'series', 'seriesOrder', 'tags', 'date', 'path')
    .all()
)

const relatedArticles = computed<ArticleMeta[]>(() => {
  const cur = article.value
  if (!cur) return []
  const docs = (relatedDocs.value || []).map(d => toArticleMeta(d as never)).filter((a): a is ArticleMeta => a !== null)
  return docs
    .filter(a => a.slug !== cur.slug)
    .map(a => {
      let score = 0
      if (a.category === cur.category) score += 2
      if (a.series && a.series === cur.series) score += 3
      score += a.tags.filter(t => cur.tags.includes(t)).length
      return { a, score }
    })
    .filter(x => x.score > 0)
    .sort((x, y) => y.score - x.score || (y.a.date || '').localeCompare(x.a.date || ''))
    .slice(0, 3)
    .map(x => x.a)
})

/** 系列总章节数（学习进度组件算徽章用） */
const seriesTotal = computed(() =>
  article.value?.series
    ? ((relatedDocs.value || []) as Array<{ series?: string }>).filter(d => d.series === article.value?.series).length
    : undefined
)

// 阅读偏好：字号缩放（localStorage 持久化）
const READING_SCALES = [0.9, 1, 1.15]
const readingScale = ref(1)
onMounted(() => {
  const saved = Number(localStorage.getItem('yuxm-reading-scale'))
  if (READING_SCALES.includes(saved)) readingScale.value = saved
})
const setReadingScale = (v: number) => {
  readingScale.value = v
  if (import.meta.client) localStorage.setItem('yuxm-reading-scale', String(v))
}

const siblingList = computed(() => (siblings.value || []).map(d => toArticleMeta(d as never)).filter(Boolean))
const currentIndex = computed(() => siblingList.value.findIndex(a => a?.slug === article.value?.slug))
const prevArticle = computed(() => currentIndex.value > 0 ? siblingList.value[currentIndex.value - 1] : null)
const nextArticle = computed(() => currentIndex.value >= 0 && currentIndex.value < siblingList.value.length - 1 ? siblingList.value[currentIndex.value + 1] : null)

// 目录锚点：在线文章用 extractToc 从 Markdown 提取；静态文章用 body.toc.links
const toc = computed(() => {
  if (dbArticle.value) return extractToc(dbArticle.value.contentMd)
  interface TocLinkLike { id: string; text: string; depth: number; children?: TocLinkLike[] }
  const links = (doc.value as unknown as { body?: { toc?: { links?: TocLinkLike[] } } } | null)?.body?.toc?.links || []
  const items: Array<{ id: string; text: string; level: number }> = []
  const walk = (ls: TocLinkLike[]) => {
    for (const l of ls) {
      items.push({ id: l.id, text: l.text, level: l.depth >= 3 ? 3 : 2 })
      if (l.children?.length) walk(l.children)
    }
  }
  walk(links)
  return items
})

// 阅读进度 + 当前章节高亮（IntersectionObserver）
const progress = ref(0)
const activeId = ref('')
let headingObserver: IntersectionObserver | null = null

const onScroll = () => {
  const total = document.documentElement.scrollHeight - window.innerHeight
  progress.value = total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0
}

// 阅读数：上报到 FastAPI（失败静默，不影响阅读）
const views = ref<number | null>(null)
onMounted(async () => {
  try {
    const res = await $fetch<{ code: number; data: { views: number } }>(`/api/stats/views/${encodeURIComponent(contentPath.value)}`, {
      method: 'POST',
      baseURL: config.public.apiBase
    })
    views.value = res.data.views
  } catch (err) {
    console.error('阅读数上报失败', err)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  const headings = toc.value
    .map(i => document.getElementById(i.id))
    .filter((el): el is HTMLElement => Boolean(el))
  if (headings.length && 'IntersectionObserver' in window) {
    headingObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeId.value = entry.target.id
      }
    }, { rootMargin: '-88px 0px -70% 0px', threshold: 0 })
    headings.forEach(el => headingObserver!.observe(el))
    activeId.value = headings[0].id
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  headingObserver?.disconnect()
})

useSeoMeta({
  title: () => `${article.value?.title} | 虞先森的技术站`,
  description: () => article.value?.description || ''
})
</script>

<template>
  <div class="relative mx-auto flex max-w-6xl gap-8 px-4 py-8 animate-fade-in">
    <!-- 顶部阅读进度条（固定在导航栏下方） -->
    <div class="fixed inset-x-0 top-16 z-40 h-0.5 bg-transparent">
      <div
        class="h-full bg-gradient-to-r from-primary-brand to-cyan-400 transition-[width] duration-150 ease-out"
        :style="{ width: `${progress}%` }"
      />
    </div>

    <!-- 正文 -->
    <article class="min-w-0 flex-1">
      <!-- Hero 标题区 -->
      <div class="doc-hero mb-8 animate-fade-in-up">
        <div class="relative z-10">
          <nav class="mb-4 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <NuxtLink to="/" class="hover:text-primary-brand">首页</NuxtLink>
            <ChevronRight class="h-3.5 w-3.5" />
            <NuxtLink v-if="category" :to="`/category/${category.key}`" class="hover:text-primary-brand">{{ category.name }}</NuxtLink>
            <template v-if="series">
              <ChevronRight class="h-3.5 w-3.5" />
              <NuxtLink :to="`/series/${series.key}`" class="hover:text-primary-brand">{{ series.title }}</NuxtLink>
            </template>
          </nav>
          <div class="mb-3 flex flex-wrap items-center gap-2">
            <span
              v-if="dbArticle"
              class="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-600 dark:bg-sky-900/30 dark:text-sky-400"
            >在线文章</span>
            <span
              v-else
              class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
              title="本站自身的技术实践"
            >本站实际使用的方案</span>
            <span v-if="series" class="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              {{ series.title }} #{{ article?.seriesOrder }}
            </span>
          </div>
          <h1 class="mb-3 text-2xl font-bold leading-snug md:text-3xl">{{ article?.title }}</h1>
          <p v-if="article?.description" class="mb-4 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{{ article.description }}</p>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span class="flex items-center gap-1"><Calendar class="h-3.5 w-3.5" />{{ article?.date }}</span>
            <span class="flex items-center gap-1"><Clock class="h-3.5 w-3.5" />约 {{ readingMinutes }} 分钟</span>
            <span v-if="views !== null" class="flex items-center gap-1"><Eye class="h-3.5 w-3.5" />{{ views }} 阅读</span>
            <span class="flex items-center gap-1.5">
              字号
              <button
                v-for="(s, i) in READING_SCALES"
                :key="s"
                class="cursor-pointer rounded border px-1.5 py-0.5 transition-colors"
                :class="readingScale === s
                  ? 'border-primary-brand text-primary-brand'
                  : 'border-slate-200 text-slate-400 hover:text-slate-600 dark:border-slate-600 dark:hover:text-slate-200'"
                @click="setReadingScale(s)"
              >{{ ['小', '中', '大'][i] }}</button>
            </span>
            <LearningProgress :slug="contentPath" :series="article?.series" :series-total="seriesTotal" />
            <span v-if="article?.tags?.length" class="flex flex-wrap items-center gap-1">
              <Tag class="h-3.5 w-3.5" />
              <span v-for="t in article.tags" :key="t" class="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-300">#{{ t }}</span>
            </span>
            <a v-if="article?.sourceRepo" :href="article.sourceRepo" target="_blank" rel="noopener" class="text-primary-brand hover:underline">配套仓库 →</a>
          </div>
        </div>
      </div>

      <!-- 正文：在线文章用过滤后的 HTML，静态文章走 @nuxt/content（Shiki 高亮） -->
      <div class="prose-nuxt transition-[font-size]" :style="{ fontSize: `${readingScale}rem` }">
        <ContentRenderer v-if="!dbArticle" :value="doc" />
        <!-- 在线文章正文已经 sanitize-html 白名单过滤，无脚本注入风险 -->
        <div v-else v-html="dbHtml" />
      </div>

      <!-- 上下篇 -->
      <div v-if="prevArticle || nextArticle" class="mt-10 grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-700">
        <NuxtLink v-if="prevArticle" :to="`/posts/${prevArticle.slug}`" class="site-card group p-4">
          <span class="flex items-center gap-1 text-xs text-slate-400"><ChevronLeft class="h-3.5 w-3.5" />上一篇</span>
          <span class="mt-1 block text-sm font-medium group-hover:text-primary-brand">{{ prevArticle.title }}</span>
        </NuxtLink>
        <NuxtLink v-if="nextArticle" :to="`/posts/${nextArticle.slug}`" class="site-card group p-4 sm:text-right">
          <span class="flex items-center gap-1 text-xs text-slate-400 sm:justify-end">下一篇<ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="mt-1 block text-sm font-medium group-hover:text-primary-brand">{{ nextArticle.title }}</span>
        </NuxtLink>
      </div>

      <!-- 互动区：点赞 / 收藏 / 笔记 / 评论 -->
      <PostInteractive :slug="contentPath" />

      <!-- 相关文章推荐 -->
      <section v-if="relatedArticles.length" class="mt-10 border-t border-slate-200 pt-8 dark:border-slate-700">
        <h2 class="mb-4 text-lg font-semibold">相关文章</h2>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <ArticleCard v-for="a in relatedArticles" :key="a.slug" :article="a" />
        </div>
      </section>
    </article>

    <!-- 右侧：目录 + 系列章节（VitePress / Nextra 风格） -->
    <aside class="hidden w-60 shrink-0 xl:block">
      <div class="sticky top-24 max-h-[calc(100vh-7rem)] space-y-6 overflow-y-auto pl-4">
        <div v-if="toc.length">
          <p class="doc-nav-title flex items-center gap-1.5"><ListTree class="h-3.5 w-3.5" />本页目录</p>
          <div class="mb-2 h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div class="h-full rounded-full bg-primary-brand transition-[width] duration-150" :style="{ width: `${progress}%` }" />
          </div>
          <ul class="space-y-0.5 border-l border-slate-200 dark:border-slate-700">
            <li v-for="item in toc" :key="item.id">
              <a
                :href="`#${item.id}`"
                class="relative block py-1 text-xs leading-relaxed transition-colors hover:text-primary-brand"
                :class="[
                  item.level === 3 ? 'pl-6' : 'pl-3',
                  activeId === item.id ? 'font-semibold text-primary-brand' : 'text-slate-500 dark:text-slate-400'
                ]"
              >
                <span
                  v-if="activeId === item.id"
                  class="absolute -left-px inset-y-0.5 w-[2px] rounded-full bg-primary-brand"
                />
                {{ item.text }}
              </a>
            </li>
          </ul>
        </div>

        <div v-if="series && siblingList.length">
          <p class="doc-nav-title">系列章节 · {{ siblingList.length }}</p>
          <ol class="space-y-0.5">
            <li v-for="(s, idx) in siblingList" :key="s?.slug">
              <NuxtLink
                :to="`/posts/${s?.slug}`"
                class="flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs leading-relaxed transition-colors"
                :class="s?.slug === article?.slug
                  ? 'bg-primary-brand/5 font-semibold text-primary-brand dark:bg-primary-brand/10'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-primary-brand dark:text-slate-400 dark:hover:bg-slate-800'"
              >
                <span class="shrink-0 tabular-nums opacity-60">{{ String(idx + 1).padStart(2, '0') }}</span>
                <span class="line-clamp-2">{{ s?.title }}</span>
              </NuxtLink>
            </li>
          </ol>
          <NuxtLink :to="`/series/${series.key}`" class="mt-2 block px-2 text-xs text-primary-brand hover:underline">查看完整系列 →</NuxtLink>
        </div>
      </div>
    </aside>
  </div>
</template>

<style>
/* @nuxt/content 渲染的正文排版（Shiki 代码块适配暗色模式） */
.prose-nuxt {
  line-height: 1.85;
}
.prose-nuxt h1 {
  margin: 2.5rem 0 1.25rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid rgb(226 232 240);
  font-size: 1.6rem;
  font-weight: 700;
  scroll-margin-top: 5rem;
}
.dark .prose-nuxt h1 { border-color: rgb(51 65 85); }
.prose-nuxt h2 {
  margin: 2.25rem 0 1rem;
  padding-left: 0.75rem;
  border-left: 3px solid #2563eb;
  font-size: 1.4rem;
  font-weight: 600;
  scroll-margin-top: 5rem;
}
.prose-nuxt h3 {
  margin: 1.5rem 0 0.75rem;
  font-size: 1.15rem;
  font-weight: 600;
  scroll-margin-top: 5rem;
}
.prose-nuxt p {
  margin: 0.8rem 0;
  color: rgb(71 85 105);
}
.dark .prose-nuxt p { color: rgb(203 213 225); }
.prose-nuxt ul,
.prose-nuxt ol {
  margin: 0.8rem 0;
  padding-left: 1.5rem;
  color: rgb(71 85 105);
}
.dark .prose-nuxt ul,
.dark .prose-nuxt ol { color: rgb(203 213 225); }
.prose-nuxt ul { list-style: disc; }
.prose-nuxt ol { list-style: decimal; }
.prose-nuxt li { margin: 0.35rem 0; }
.prose-nuxt a {
  color: #2563eb;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.prose-nuxt blockquote {
  margin: 1.25rem 0;
  border-left: 3px solid #0ea5e9;
  border-radius: 0 0.75rem 0.75rem 0;
  padding: 0.75rem 1rem;
  color: rgb(51 65 85);
  background: rgb(240 249 255);
}
.dark .prose-nuxt blockquote {
  color: rgb(186 230 253);
  background: rgb(12 42 66 / 0.6);
}
.prose-nuxt blockquote p { margin: 0.35rem 0; color: inherit; }
.prose-nuxt pre {
  margin: 1.25rem 0;
  padding: 1rem;
  border: 1px solid rgb(226 232 240);
  border-radius: 0.75rem;
  overflow-x: auto;
  font-size: 0.85rem;
  line-height: 1.6;
  box-shadow: 0 4px 16px -8px rgb(15 23 42 / 0.25);
}
.dark .prose-nuxt pre { border-color: rgb(51 65 85); }
.prose-nuxt code {
  font-family: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
}
.prose-nuxt :not(pre) > code {
  padding: 0.15rem 0.4rem;
  border-radius: 0.375rem;
  background: rgb(241 245 249);
  font-size: 0.85em;
  color: #be185d;
}
.dark .prose-nuxt :not(pre) > code {
  background: rgb(30 41 59);
  color: rgb(244 114 182);
}
.prose-nuxt table {
  display: block;
  width: 100%;
  margin: 1.25rem 0;
  border-collapse: collapse;
  overflow-x: auto;
  font-size: 0.88rem;
}
.prose-nuxt th,
.prose-nuxt td {
  border: 1px solid rgb(226 232 240);
  padding: 0.55rem 0.8rem;
  text-align: left;
}
.prose-nuxt th {
  background: rgb(248 250 252);
  font-weight: 600;
  white-space: nowrap;
}
.dark .prose-nuxt th,
.dark .prose-nuxt td { border-color: rgb(51 65 85); }
.dark .prose-nuxt th { background: rgb(30 41 59); }
.prose-nuxt tbody tr:hover { background: rgb(37 99 235 / 0.04); }
.prose-nuxt img {
  margin: 1rem 0;
  border-radius: 0.75rem;
  box-shadow: 0 8px 24px -12px rgb(15 23 42 / 0.35);
}
.prose-nuxt hr {
  margin: 2rem 0;
  border: 0;
  border-top: 1px dashed rgb(203 213 225);
}
.dark .prose-nuxt hr { border-color: rgb(51 65 85); }
</style>
