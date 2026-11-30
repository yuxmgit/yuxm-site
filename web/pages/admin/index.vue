<script setup lang="ts">
// 数据看板：总览卡片、PV/UV 趋势、阅读 Top、搜索热词、内容健康度（纯 SVG/div 图表，无额外依赖）
import { BarChart, BookOpen, Eye, Flame, Heart, MessageSquare, Newspaper, Search, TriangleAlert, Users } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { authFetch } = useAuth()

interface Overview {
  total_views: number
  total_users: number
  total_comments: number
  total_likes: number
  total_favorites: number
  total_articles: number
  total_drafts: number
  subscribers: number
}
interface DailyRow { date: string; pv: number; uv: number }
interface HealthData {
  stale_articles: Array<{ slug: string; title: string; updatedAt: string | null }>
  zero_like_top: Array<{ slug: string; views: number }>
  drafts: number
}

const { data: overview, pending } = await useAsyncData('admin-dashboard', () =>
  authFetch<Overview>('/api/admin/analytics/overview'), { server: false })

const { data: daily } = await useAsyncData('admin-daily', () =>
  authFetch<DailyRow[]>('/api/admin/analytics/daily?days=14'), { server: false })

const { data: top } = await useAsyncData('admin-top', () =>
  authFetch<Array<{ slug: string; views: number }>>('/api/admin/analytics/top?limit=10'), { server: false })

const { data: hot } = await useAsyncData('admin-hot-search', () =>
  authFetch<Array<{ keyword: string; count: number }>>('/api/admin/analytics/hot-search?limit=12'), { server: false })

const { data: health } = await useAsyncData('admin-content-health', () =>
  authFetch<HealthData>('/api/admin/content-health'), { server: false })

const cards = computed(() => [
  { label: '总阅读量', value: overview.value?.total_views ?? '-', icon: Eye, color: '#2563EB' },
  { label: '注册用户', value: overview.value?.total_users ?? '-', icon: Users, color: '#10B981' },
  { label: '评论数', value: overview.value?.total_comments ?? '-', icon: MessageSquare, color: '#8B5CF6' },
  { label: '点赞数', value: overview.value?.total_likes ?? '-', icon: Heart, color: '#EF4444' },
  { label: '在线文章', value: overview.value?.total_articles ?? '-', icon: BookOpen, color: '#F59E0B' },
  { label: '邮件订阅', value: overview.value?.subscribers ?? '-', icon: Newspaper, color: '#0EA5E9' }
])

const maxPv = computed(() => Math.max(1, ...(daily.value || []).map(d => d.pv)))
const maxTopViews = computed(() => Math.max(1, ...(top.value || []).map(d => d.views)))
</script>

<template>
  <div class="animate-fade-in">
    <h1 class="mb-6 text-xl font-semibold">数据看板</h1>

    <div v-if="pending" class="text-sm text-slate-400">加载中…</div>
    <template v-else>
      <!-- 总览卡片 -->
      <div class="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <div v-for="s in cards" :key="s.label" class="site-card p-4">
          <div class="flex items-center justify-between">
            <span class="text-xs text-slate-500 dark:text-slate-400">{{ s.label }}</span>
            <component :is="s.icon" class="h-4 w-4" :style="{ color: s.color }" />
          </div>
          <p class="mt-1.5 text-2xl font-bold">{{ s.value }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <!-- PV/UV 趋势 -->
        <div class="site-card p-5">
          <h2 class="mb-4 flex items-center gap-2 text-base font-semibold">
            <BarChart class="h-4 w-4 text-primary-brand" />近 14 天 PV / UV
            <span class="ml-auto flex items-center gap-3 text-[11px] font-normal text-slate-400">
              <span class="flex items-center gap-1"><i class="h-2 w-2 rounded-sm bg-primary-brand" />PV</span>
              <span class="flex items-center gap-1"><i class="h-2 w-2 rounded-sm bg-cyan-400" />UV</span>
            </span>
          </h2>
          <div v-if="daily?.length" class="flex h-40 items-end gap-1.5">
            <div v-for="d in daily" :key="d.date" class="group relative flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5">
              <div class="flex w-full items-end justify-center gap-0.5">
                <div class="w-1/3 rounded-t bg-primary-brand transition-all" :style="{ height: `${Math.max((d.pv / maxPv) * 110, 2)}px` }" />
                <div class="w-1/3 rounded-t bg-cyan-400 transition-all" :style="{ height: `${Math.max((d.uv / maxPv) * 110, 2)}px` }" />
              </div>
              <span class="w-full truncate text-center text-[9px] text-slate-400">{{ d.date.slice(5) }}</span>
              <span class="pointer-events-none absolute -top-8 z-10 hidden whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-[10px] text-white group-hover:block dark:bg-slate-600">
                {{ d.date }} · PV {{ d.pv }} · UV {{ d.uv }}
              </span>
            </div>
          </div>
          <p v-else class="text-sm text-slate-400">暂无访问数据（访问几篇文章后再来看）</p>
        </div>

        <!-- 阅读 Top 10 -->
        <div class="site-card p-5">
          <h2 class="mb-4 flex items-center gap-2 text-base font-semibold"><Eye class="h-4 w-4 text-primary-brand" />阅读数 Top 10</h2>
          <div v-if="top?.length" class="space-y-2">
            <div v-for="item in top" :key="item.slug" class="flex items-center gap-3">
              <NuxtLink :to="`/posts/${item.slug}`" class="w-52 shrink-0 truncate font-mono text-xs text-slate-500 hover:text-primary-brand">{{ item.slug }}</NuxtLink>
              <div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                <div class="h-full rounded-full bg-primary-brand" :style="{ width: `${Math.max((item.views / maxTopViews) * 100, 4)}%` }" />
              </div>
              <span class="w-12 shrink-0 text-right text-xs text-slate-400">{{ item.views }}</span>
            </div>
          </div>
          <p v-else class="text-sm text-slate-400">暂无阅读数据</p>
        </div>

        <!-- 搜索热词 -->
        <div class="site-card p-5">
          <h2 class="mb-4 flex items-center gap-2 text-base font-semibold"><Flame class="h-4 w-4 text-orange-500" />搜索热词榜</h2>
          <div v-if="hot?.length" class="flex flex-wrap gap-2">
            <span
              v-for="w in hot"
              :key="w.keyword"
              class="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300"
            >{{ w.keyword }}<span class="ml-1 text-[10px] text-slate-400">{{ w.count }}</span></span>
          </div>
          <p v-else class="text-sm text-slate-400">暂无搜索记录（前台 Ctrl+K 搜索后会自动统计）</p>
        </div>

        <!-- 内容健康度 -->
        <div class="site-card p-5">
          <h2 class="mb-4 flex items-center gap-2 text-base font-semibold"><TriangleAlert class="h-4 w-4 text-amber-500" />内容健康度</h2>
          <div class="space-y-3 text-sm">
            <p><span class="text-slate-500">草稿待发布：</span><span class="font-medium">{{ health?.drafts ?? 0 }} 篇</span></p>
            <div>
              <p class="mb-1.5 text-slate-500">90 天未更新：</p>
              <p v-if="!health?.stale_articles?.length" class="text-xs text-slate-400">没有久未更新的在线文章</p>
              <ul v-else class="space-y-1">
                <li v-for="a in health.stale_articles.slice(0, 5)" :key="a.slug" class="flex items-center justify-between gap-2 text-xs">
                  <NuxtLink :to="`/posts/${a.slug}`" class="min-w-0 flex-1 truncate text-slate-600 hover:text-primary-brand dark:text-slate-300">{{ a.title || a.slug }}</NuxtLink>
                  <span class="shrink-0 text-slate-400">{{ a.updatedAt?.slice(0, 10) }}</span>
                </li>
              </ul>
            </div>
            <div>
              <p class="mb-1.5 text-slate-500">阅读高但 0 点赞（可能标题党/内容待改进）：</p>
              <p v-if="!health?.zero_like_top?.length" class="text-xs text-slate-400">暂无</p>
              <ul v-else class="space-y-1">
                <li v-for="a in health.zero_like_top.slice(0, 5)" :key="a.slug" class="flex items-center justify-between gap-2 text-xs">
                  <NuxtLink :to="`/posts/${a.slug}`" class="min-w-0 flex-1 truncate text-slate-600 hover:text-primary-brand dark:text-slate-300">{{ a.slug }}</NuxtLink>
                  <span class="shrink-0 text-slate-400">{{ a.views }} 阅读</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
