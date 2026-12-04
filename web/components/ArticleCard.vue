<script setup lang="ts">
// 文章卡片：参考 VitePress / MkDocs Material 的课程卡片
// ——分类色条 + 章节编号 + 悬停箭头 + 开始阅读 CTA
import { ArrowUpRight, Calendar, Eye } from 'lucide-vue-next'
import type { ArticleMeta } from '~/composables/useArticleMeta'

const props = defineProps<{
  article: ArticleMeta
  views?: number
}>()

const category = computed(() => getCategory(props.article.category))
const chapterNo = computed(() =>
  props.article.series && props.article.seriesOrder != null
    ? String(props.article.seriesOrder).padStart(2, '0')
    : ''
)
const accent = computed(() =>
  `linear-gradient(90deg, ${category.value?.color || '#2563EB'} 0%, transparent 85%)`
)
</script>

<template>
  <NuxtLink :to="`/posts/${article.slug}`" class="site-card group relative block overflow-hidden p-5">
    <!-- 分类色条：鼠标悬停时由 3px 展开，视觉上更灵动 -->
    <span
      class="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-75 transition-transform duration-300 group-hover:scale-x-100"
      :style="{ background: accent }"
    />

    <div class="mb-3 flex items-start justify-between gap-2">
      <div class="flex flex-wrap items-center gap-1.5">
        <span
          v-if="category"
          class="rounded-full px-2.5 py-0.5 text-xs font-medium text-white shadow-sm"
          :style="{ backgroundColor: category.color }"
        >{{ category.name }}</span>
        <span
          v-if="chapterNo"
          class="rounded-full border border-primary-brand/20 bg-primary-brand/5 px-2.5 py-0.5 text-xs font-medium text-primary-brand dark:border-primary-brand/30"
        >第 {{ chapterNo }} 章</span>
      </div>
      <ArrowUpRight class="h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-brand dark:text-slate-600" />
    </div>

    <h3 class="mb-1.5 text-lg font-semibold leading-snug transition-colors group-hover:text-primary-brand">
      {{ article.title }}
    </h3>
    <p class="mb-4 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-slate-500 dark:text-slate-400">
      {{ article.description }}
    </p>

    <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
      <span class="flex items-center gap-1"><Calendar class="h-3.5 w-3.5" />{{ article.date }}</span>
      <span v-if="views !== undefined" class="flex items-center gap-1"><Eye class="h-3.5 w-3.5" />{{ views }} 阅读</span>
      <span v-for="tag in article.tags.slice(0, 2)" :key="tag" class="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500 dark:bg-slate-700 dark:text-slate-300">#{{ tag }}</span>
      <span class="ml-auto font-medium text-primary-brand opacity-0 transition-opacity group-hover:opacity-100">开始阅读 →</span>
    </div>
  </NuxtLink>
</template>
