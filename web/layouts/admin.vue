<script setup lang="ts">
// 管理端布局：侧边栏 + 顶栏（参考主流中后台 / 文档站控制台风格）
import { Activity, ArrowLeft, ExternalLink, FileText, Inbox, LayoutDashboard, MessageSquare, Settings, Users } from 'lucide-vue-next'

const route = useRoute()
const { user, logout } = useAuth()

const menus = [
  { path: '/admin', label: '数据看板', icon: LayoutDashboard, exact: true },
  { path: '/admin/articles', label: '文章管理', icon: FileText, exact: false },
  { path: '/admin/comments', label: '评论管理', icon: MessageSquare, exact: false },
  { path: '/admin/mq', label: '消息队列', icon: Inbox, exact: false },
  { path: '/admin/settings', label: '站点设置', icon: Settings, exact: false },
  { path: '/admin/users', label: '用户管理', icon: Users, exact: false },
  { path: '/admin/system', label: '系统监控', icon: Activity, exact: false }
]

const isActive = (menu: { path: string; exact: boolean }) =>
  menu.exact ? route.path === menu.path : route.path.startsWith(menu.path)

const currentTitle = computed(() =>
  menus.find(m => isActive(m))?.label || '管理后台'
)
</script>

<template>
  <div class="flex min-h-screen bg-slate-50 dark:bg-slate-900">
    <!-- 侧边栏 -->
    <aside class="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div class="relative flex h-16 items-center gap-2.5 overflow-hidden border-b border-slate-200 px-4 dark:border-slate-700">
        <div class="pointer-events-none absolute -left-8 -top-10 h-24 w-24 rounded-full bg-primary-brand/10 blur-2xl" />
        <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-brand to-cyan-400 font-mono text-xs font-bold text-white shadow-sm">Y</span>
        <span>
          <span class="block text-sm font-semibold leading-tight">管理后台</span>
          <span class="block text-[10px] uppercase tracking-wider text-slate-400">Content Studio</span>
        </span>
      </div>

      <div class="doc-nav-title px-5 pt-5">内容管理</div>
      <nav class="flex-1 space-y-1 p-3">
        <NuxtLink
          v-for="menu in menus"
          :key="menu.path"
          :to="menu.path"
          class="relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors"
          :class="isActive(menu)
            ? 'bg-primary-brand/10 font-semibold text-primary-brand dark:bg-primary-brand/15'
            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'"
        >
          <span v-if="isActive(menu)" class="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary-brand" />
          <component :is="menu.icon" class="h-4 w-4" />
          {{ menu.label }}
        </NuxtLink>
      </nav>

      <div class="border-t border-slate-200 p-3 dark:border-slate-700">
        <NuxtLink
          to="/"
          class="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <ArrowLeft class="h-4 w-4" />返回前台<ExternalLink class="ml-auto h-3.5 w-3.5 opacity-50" />
        </NuxtLink>
        <div class="mb-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-700/50">
          <span class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary-brand to-cyan-400 text-xs font-bold text-white">{{ (user?.nickname || 'U').slice(0, 1) }}</span>
          <span class="min-w-0 flex-1 truncate text-xs text-slate-600 dark:text-slate-300">{{ user?.nickname }}</span>
        </div>
        <button
          class="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
          @click="logout()"
        >
          退出登录
        </button>
      </div>
    </aside>

    <!-- 内容区 -->
    <main class="min-w-0 flex-1">
      <div class="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/85 px-6 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/85">
        <div class="flex items-center gap-2 text-sm">
          <span class="text-slate-400">管理后台</span>
          <span class="text-slate-300 dark:text-slate-600">/</span>
          <span class="font-semibold">{{ currentTitle }}</span>
        </div>
        <NuxtLink to="/series" class="text-xs text-slate-500 hover:text-primary-brand dark:text-slate-400">前台学习路径 →</NuxtLink>
      </div>
      <div class="p-6">
        <slot />
      </div>
    </main>
  </div>
</template>
