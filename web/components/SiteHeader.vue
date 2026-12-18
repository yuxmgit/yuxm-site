<script setup lang="ts">
// 顶部导航：Logo、分类下拉、全站搜索(Ctrl+K)、暗色切换、登录按钮/用户菜单
// 搜索弹层借鉴 VitePress / Nextra 的文档站搜索体验
import { ChevronDown, FileText, LogOut, LogOut as LogOutAll, Moon, Search, Settings, Sun, User, UserCircle, X } from 'lucide-vue-next'

const { isDark, toggle } = useDarkMode()
const { open } = useLoginModal()
const { isLoggedIn, user, logout, logoutAll, isAdmin } = useAuth()
const config = useRuntimeConfig()
const interactionsEnabled = computed(
  () => config.public.interactionsEnabled === true || config.public.interactionsEnabled === 'true'
)
// 站点名称后台可改（site_name），未配置时用构建默认值
const siteSettings = useSiteSettings()
const siteName = computed(() => siteSettings.value.site_name || config.public.siteName)

const mobileOpen = ref(false)
const catOpen = ref(false)
const userMenuOpen = ref(false)
const route = useRoute()
const router = useRouter()

const loginVisible = computed(
  () => route.path.startsWith('/admin') === false && interactionsEnabled.value
)
const navClass = (prefix: string) =>
  route.path.startsWith(prefix)
    ? 'text-primary-brand bg-primary-brand/5 dark:bg-primary-brand/10'
    : 'hover:bg-slate-100 dark:hover:bg-slate-800'

watch(() => route.fullPath, () => {
  mobileOpen.value = false
  catOpen.value = false
  userMenuOpen.value = false
  searchOpen.value = false
})

const doLogout = async () => {
  await logout()
  userMenuOpen.value = false
}

const doLogoutAll = async () => {
  await logoutAll()
  userMenuOpen.value = false
}

// ---- 全站搜索 ----
const searchOpen = ref(false)
const keyword = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const { data: searchDocs } = await useAsyncData('header-search-docs', () =>
  queryCollection('content')
    .select('title', 'description', 'category', 'tags', 'path', 'date')
    .all()
)

type SearchRow = {
  title: string
  description?: string
  category?: string
  tags?: string[]
  path?: string
  date?: string
}

const searchResults = computed<SearchRow[]>(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return []
  return ((searchDocs.value || []) as SearchRow[])
    .filter(d => [d.title, d.description, d.category, ...(d.tags || [])]
      .filter(Boolean).join(' ').toLowerCase().includes(k))
    .slice(0, 8)
})

// 远端搜索：在线文章（MySQL）+ 搜索热词（Redis）
interface RemoteItem { slug: string; title: string; description: string; category: string; tags: string[] }
const remoteItems = ref<RemoteItem[]>([])
const hotWords = ref<Array<{ keyword: string; count: number }>>([])
let searchTimer: ReturnType<typeof setTimeout> | null = null

watch(keyword, (val) => {
  if (!import.meta.client) return
  if (searchTimer) clearTimeout(searchTimer)
  const kw = val.trim()
  if (kw.length < 2) {
    remoteItems.value = []
    return
  }
  searchTimer = setTimeout(async () => {
    try {
      const res = await $fetch<{ code: number; data: { items: RemoteItem[] } }>('/api/search', {
        baseURL: config.public.apiBase,
        query: { q: kw }
      })
      remoteItems.value = res.data?.items || []
    } catch {
      remoteItems.value = []
    }
  }, 300)
})

watch(searchOpen, async v => {
  if (v) {
    await nextTick()
    searchInput.value?.focus()
    if (import.meta.client && !hotWords.value.length) {
      try {
        const res = await $fetch<{ code: number; data: Array<{ keyword: string; count: number }> }>('/api/search/hot', {
          baseURL: config.public.apiBase
        })
        hotWords.value = res.data || []
      } catch {
        hotWords.value = []
      }
    }
  } else {
    keyword.value = ''
    remoteItems.value = []
  }
})

// 本地（静态内容）+ 远端（在线文章）合并去重
interface MergedRow extends SearchRow { remote?: boolean }
const mergedResults = computed<MergedRow[]>(() => {
  const local = searchResults.value.map(r => ({ ...r, remote: false }) as MergedRow)
  const seen = new Set(local.map(r => (r.path || '').replace(/^\//, '')))
  const remote = remoteItems.value
    .filter(r => !seen.has(r.slug))
    .map(r => ({ title: r.title, description: r.description, category: r.category, tags: r.tags, path: r.slug, remote: true }) as MergedRow)
  return [...local, ...remote].slice(0, 10)
})

const isEditable = (target: EventTarget | null) => {
  const el = target as HTMLElement | null
  return !!el && (['INPUT', 'TEXTAREA'].includes(el.tagName) || el.isContentEditable)
}

const onKeydown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    searchOpen.value = !searchOpen.value
  } else if (e.key === '/' && !isEditable(e.target) && !searchOpen.value) {
    e.preventDefault()
    searchOpen.value = true
  } else if (e.key === 'Escape') {
    searchOpen.value = false
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <header class="fixed inset-x-0 top-0 z-50 h-16 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/85">
    <nav class="mx-auto flex h-full max-w-6xl items-center justify-between px-4">
      <NuxtLink to="/" class="flex items-center gap-2">
        <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-brand to-cyan-400 font-mono text-sm font-bold text-white shadow-sm">Y</span>
        <span class="text-lg font-semibold">{{ siteName }}</span>
      </NuxtLink>

      <!-- 桌面端导航 -->
      <div class="hidden items-center gap-1 md:flex">
        <div
          class="relative"
          @mouseenter="catOpen = true"
          @mouseleave="catOpen = false"
        >
          <button class="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
            分类
            <ChevronDown class="h-4 w-4 transition-transform" :class="catOpen ? 'rotate-180' : ''" />
          </button>
          <transition name="fade">
            <div
              v-if="catOpen"
              class="absolute left-0 top-full w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-soft dark:border-slate-700 dark:bg-slate-800"
            >
              <NuxtLink
                v-for="cat in CATEGORIES"
                :key="cat.key"
                :to="`/category/${cat.key}`"
                class="flex items-start gap-3 rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <span class="mt-1 h-2 w-2 shrink-0 rounded-full" :style="{ backgroundColor: cat.color }" />
                <span>
                  <span class="block text-sm font-medium">{{ cat.name }}</span>
                  <span class="block text-xs text-slate-500 dark:text-slate-400">{{ cat.description }}</span>
                </span>
              </NuxtLink>
            </div>
          </transition>
        </div>

        <NuxtLink to="/practice" class="rounded-lg px-3 py-2 text-sm font-medium transition-colors" :class="navClass('/practice')">后端进阶</NuxtLink>
        <NuxtLink to="/series" class="rounded-lg px-3 py-2 text-sm font-medium transition-colors" :class="navClass('/series')">学习路径</NuxtLink>
        <NuxtLink v-if="interactionsEnabled" to="/guestbook" class="rounded-lg px-3 py-2 text-sm font-medium transition-colors" :class="navClass('/guestbook')">留言板</NuxtLink>
        <NuxtLink to="/about" class="rounded-lg px-3 py-2 text-sm font-medium transition-colors" :class="navClass('/about')">关于</NuxtLink>
      </div>

      <div class="flex items-center gap-1">
        <button
          class="group flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-700"
          aria-label="搜索"
          title="搜索（Ctrl+K 或 /）"
          @click="searchOpen = true"
        >
          <Search class="h-4 w-4" />
          <span class="hidden lg:inline">搜索教程</span>
          <kbd class="hidden rounded border border-slate-200 px-1 font-mono text-[10px] lg:inline dark:border-slate-600">Ctrl K</kbd>
        </button>
        <button
          class="cursor-pointer rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="切换暗色模式"
          @click="toggle"
        >
          <Sun v-if="isDark" class="h-5 w-5" />
          <Moon v-else class="h-5 w-5" />
        </button>
        <!-- 已登录：用户菜单 -->
        <div v-if="isLoggedIn && loginVisible" class="relative">
          <button
            class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
            @click="userMenuOpen = !userMenuOpen"
          >
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary-brand to-cyan-400 text-xs font-bold text-white">
              {{ (user?.nickname || 'U').slice(0, 1) }}
            </span>
            <span class="hidden text-sm font-medium sm:block">{{ user?.nickname }}</span>
            <ChevronDown class="h-3.5 w-3.5" />
          </button>
          <transition name="fade">
            <div
              v-if="userMenuOpen"
              class="absolute right-0 top-full mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-soft dark:border-slate-700 dark:bg-slate-800"
            >
              <button
                class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                @click="router.push('/profile')"
              >
                <UserCircle class="h-4 w-4" />个人中心
              </button>
              <button
                v-if="isAdmin"
                class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                @click="router.push('/admin')"
              >
                <Settings class="h-4 w-4" />管理后台
              </button>
              <button
                class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                @click="doLogout"
              >
                <LogOut class="h-4 w-4" />退出登录
              </button>
              <button
                class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
                @click="doLogoutAll"
              >
                <LogOutAll class="h-4 w-4" />退出所有设备
              </button>
            </div>
          </transition>
        </div>
        <button
          v-else-if="loginVisible"
          class="ml-1 cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark"
          @click="open()"
        >
          <span class="flex items-center gap-1.5"><User class="h-4 w-4" />登录</span>
        </button>
        <!-- 移动端菜单按钮 -->
        <button
          class="cursor-pointer rounded-lg p-2 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800"
          aria-label="菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path v-if="!mobileOpen" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </nav>

    <!-- 移动端下拉菜单 -->
    <transition name="fade">
      <div v-if="mobileOpen" class="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-700 dark:bg-slate-900">
        <NuxtLink to="/" class="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">首页</NuxtLink>
        <NuxtLink to="/practice" class="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">后端进阶</NuxtLink>
        <NuxtLink to="/series" class="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">学习路径</NuxtLink>
        <NuxtLink v-if="interactionsEnabled" to="/guestbook" class="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">留言板</NuxtLink>
        <NuxtLink to="/about" class="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800">关于</NuxtLink>
        <div class="mt-1 border-t border-slate-200 pt-2 dark:border-slate-700">
          <NuxtLink
            v-for="cat in CATEGORIES"
            :key="cat.key"
            :to="`/category/${cat.key}`"
            class="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {{ cat.name }}
          </NuxtLink>
        </div>
      </div>
    </transition>
  </header>

  <!-- 全站搜索弹层 -->
  <Teleport to="body">
    <transition name="fade">
      <div v-if="searchOpen" class="fixed inset-0 z-[60] flex items-start justify-center bg-slate-900/40 px-4 pt-24 backdrop-blur-sm" @click.self="searchOpen = false">
        <div class="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800">
          <div class="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <Search class="h-5 w-5 shrink-0 text-primary-brand" />
            <input
              ref="searchInput"
              v-model="keyword"
              type="text"
              placeholder="搜索教程标题、分类或标签…"
              class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            <button class="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="关闭搜索" @click="searchOpen = false"><X class="h-4 w-4" /></button>
          </div>

          <div class="max-h-80 overflow-y-auto p-2">
            <!-- 空关键词：展示搜索热词榜 -->
            <div v-if="!keyword" class="px-2 py-2">
              <p class="doc-nav-title">大家在搜</p>
              <div class="flex flex-wrap gap-2 pb-2">
                <button
                  v-for="w in hotWords"
                  :key="w.keyword"
                  class="cursor-pointer rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:bg-primary-brand/10 hover:text-primary-brand dark:bg-slate-700 dark:text-slate-300"
                  @click="keyword = w.keyword"
                >{{ w.keyword }}<span class="ml-1 text-[10px] opacity-60">{{ w.count }}</span></button>
                <span v-if="!hotWords.length" class="py-4 text-center text-sm text-slate-400">暂无热词，输入关键词开始搜索，例如：消息队列、Redis、Docker</span>
              </div>
            </div>
            <template v-else>
              <p v-if="!mergedResults.length" class="px-3 py-8 text-center text-sm text-slate-400">没有找到「{{ keyword }}」相关的教程</p>
              <NuxtLink
                v-for="r in mergedResults"
                :key="r.path"
                :to="`/posts/${(r.path || '').replace(/^\//, '')}`"
                class="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
                @click="searchOpen = false"
              >
                <FileText class="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-medium">{{ r.title }}</span>
                  <span class="block truncate text-xs text-slate-500 dark:text-slate-400">{{ r.description }}</span>
                </span>
                <span
                  v-if="r.remote"
                  class="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-600 dark:bg-sky-900/30 dark:text-sky-400"
                >在线</span>
                <span
                  v-if="getCategory(r.category || '')"
                  class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
                  :style="{ backgroundColor: getCategory(r.category || '')?.color }"
                >{{ getCategory(r.category || '')?.name }}</span>
              </NuxtLink>
            </template>
          </div>

          <div class="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-[11px] text-slate-400 dark:border-slate-700">
            <span>{{ keyword ? `共 ${mergedResults.length} 条结果` : 'Ctrl+K 打开 · 输入关键词后回车搜索' }}</span>
            <span><kbd class="rounded border border-slate-200 px-1 font-mono dark:border-slate-600">Esc</kbd> 关闭 · <kbd class="rounded border border-slate-200 px-1 font-mono dark:border-slate-600">Ctrl K</kbd> 打开</span>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
