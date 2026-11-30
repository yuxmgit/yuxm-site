<script setup lang="ts">
// 系列页：进度时间线 + 章节卡片 + 学习进度追踪（登录后可标记完成、查看百分比、续读）
import type { ArticleMeta } from '~/composables/useArticleMeta'
import { Award, BookOpen, CheckCircle2, Circle } from 'lucide-vue-next'

const route = useRoute()
const seriesKey = computed(() => route.params.name as string)
const series = computed(() => getSeries(seriesKey.value))      // getSeries 自动导入自 useCategories.ts

if (!series.value) {
  throw createError({ statusCode: 404, statusMessage: '系列不存在', fatal: true })
}

const { data: docs } = await useAsyncData(`series-${seriesKey.value}`, () =>
  queryCollection('content')
    .where('series', '=', seriesKey.value)
    .select('title', 'description', 'category', 'series', 'seriesOrder', 'tags', 'date', 'path')
    .order('seriesOrder', 'ASC')
    .order('date', 'ASC')
    .all())

const articles = computed<ArticleMeta[]>(() =>
  (docs.value || []).map(d => toArticleMeta(d as never)).filter((a): a is ArticleMeta => a !== null))

// ---- 学习进度（登录用户） ----
const { isLoggedIn, authFetch } = useAuth()
const progressRows = ref<ProgressRow[]>([])
const badgeMsg = ref('')
const progressLoading = ref(false)

const loadProgress = async () => {
  progressRows.value = []
  badgeMsg.value = ''
  if (!isLoggedIn.value) return
  progressLoading.value = true
  try {
    progressRows.value = await authFetch<ProgressRow[]>(LEARNING_API.progress)
  } catch (err) {
    console.error('学习进度加载失败', err)
  } finally {
    progressLoading.value = false
  }
}

onMounted(loadProgress)
watch(isLoggedIn, loadProgress)

const completedSlugs = computed(() =>
  new Set(progressRows.value.filter(r => r.completed).map(r => r.slug)))

const completedCount = computed(() =>
  articles.value.filter(a => completedSlugs.value.has(a.slug)).length)

const percent = computed(() =>
  articles.value.length ? Math.round((completedCount.value / articles.value.length) * 100) : 0)

/** 下一个未完成章节（续读入口） */
const nextChapter = computed(() =>
  articles.value.find(a => !completedSlugs.value.has(a.slug)) || null)

const onChapterChange = (slug: string, done: boolean) => {
  badgeMsg.value = ''
  // 本地乐观更新 completedSlugs
  const row = progressRows.value.find(r => r.slug === slug)
  if (row) {
    row.completed = done
  } else {
    progressRows.value.unshift({ slug, series: seriesKey.value, completed: done, position: 0, updatedAt: new Date().toISOString() })
  }
  if (done && completedCount.value >= articles.value.length && articles.value.length > 0) {
    const info = badgeInfoOf(badgeCodeOf(seriesKey.value))
    badgeMsg.value = info ? `恭喜！你已学完本系列，获得徽章「${info.title}」` : '恭喜！你已学完本系列'
  }
}

useSeoMeta({
  title: () => `${series.value?.title}系列 | 虞先森的技术站`,
  description: () => series.value?.description || ''
})
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
    <!-- Hero：系列信息 + 学习进度 -->
    <header class="doc-hero mb-8 animate-fade-in-up">
      <div class="relative z-10">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <span
            v-if="getCategory(series?.category || '')"
            class="rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
            :style="{ backgroundColor: getCategory(series?.category || '')?.color }"
          >{{ getCategory(series?.category || '')?.name }}</span>
          <span class="doc-chip">系列教程</span>
          <span class="doc-chip">{{ articles.length }} 章</span>
        </div>
        <h1 class="mb-2 text-3xl font-bold tracking-tight">{{ series?.title }}</h1>
        <p class="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{{ series?.description }}</p>

        <!-- 登录后显示进度条与续读入口 -->
        <div v-if="isLoggedIn" class="mt-5 max-w-xl rounded-xl border border-slate-200 bg-white/70 p-4 backdrop-blur-sm dark:border-slate-600 dark:bg-slate-800/70">
          <div class="mb-2 flex items-center justify-between text-sm">
            <span class="font-medium">学习进度</span>
            <span class="tabular-nums text-slate-500 dark:text-slate-400">{{ completedCount }}/{{ articles.length }} · {{ percent }}%</span>
          </div>
          <div class="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
            <div class="h-full rounded-full bg-gradient-to-r from-primary-brand to-cyan-400 transition-all duration-500" :style="{ width: `${percent}%` }" />
          </div>
          <div class="mt-3 flex flex-wrap items-center gap-3">
            <NuxtLink
              v-if="nextChapter && percent < 100"
              :to="`/posts/${nextChapter.slug}`"
              class="inline-flex items-center gap-1.5 rounded-lg bg-primary-brand px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark"
            ><BookOpen class="h-3.5 w-3.5" />继续学习：{{ nextChapter.title }}</NuxtLink>
            <span v-else-if="percent === 100" class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <Award class="h-3.5 w-3.5" />已全部学完
            </span>
            <span v-if="badgeMsg" class="text-xs text-amber-500">{{ badgeMsg }}</span>
          </div>
        </div>
        <p v-else class="mt-4 text-xs text-slate-400">登录后可标记章节完成、追踪学习进度并赢取系列徽章</p>
      </div>
    </header>

    <!-- 章节时间线 -->
    <div v-if="articles.length" class="space-y-4">
      <div
        v-for="(a, idx) in articles"
        :key="a.slug"
        class="site-card group relative flex items-start gap-4 p-5"
      >
        <span
          class="z-10 mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold tabular-nums transition-colors"
          :class="completedSlugs.has(a.slug)
            ? 'border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
            : 'border-slate-200 bg-white text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'"
        >
          <CheckCircle2 v-if="completedSlugs.has(a.slug)" class="h-5 w-5" />
          <template v-else>{{ String(idx + 1).padStart(2, '0') }}</template>
        </span>
        <div class="min-w-0 flex-1">
          <NuxtLink :to="`/posts/${a.slug}`" class="text-lg font-semibold leading-snug transition-colors hover:text-primary-brand">{{ a.title }}</NuxtLink>
          <p class="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{{ a.description }}</p>
          <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
            <span>{{ a.date }}</span>
            <span v-for="t in a.tags.slice(0, 3)" :key="t">#{{ t }}</span>
          </div>
        </div>
        <div class="shrink-0">
          <LearningProgress
            :slug="a.slug"
            :series="seriesKey"
            :series-total="articles.length"
            :initial="completedSlugs.has(a.slug)"
            compact
            @change="(done: boolean) => onChapterChange(a.slug, done)"
          />
        </div>
      </div>
    </div>
    <div v-else class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600">
      该系列文章正在迁移中
    </div>
  </div>
</template>
