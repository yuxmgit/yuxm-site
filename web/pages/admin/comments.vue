<script setup lang="ts">
// 评论管理：全站评论检索（按内容/文章过滤）+ 删除（软删除，审计留痕）
import { Loader2, MessageSquare, Search, Trash2 } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { authFetch } = useAuth()

interface AdminComment {
  id: number
  slug: string
  parentId: number | null
  content: string
  isDeleted: boolean
  createdAt: string
  user: { id: number; nickname: string }
}

const items = ref<AdminComment[]>([])
const total = ref(0)
const page = ref(1)
const size = 20
const q = ref('')
const slugFilter = ref('')
const loading = ref(false)
const deleting = ref<number | null>(null)

const load = async () => {
  loading.value = true
  try {
    const res = await authFetch<{ total: number; items: AdminComment[] }>(`/api/admin/comments?page=${page.value}&size=${size}&q=${encodeURIComponent(q.value)}&slug=${encodeURIComponent(slugFilter.value)}`)
    items.value = res.items
    total.value = res.total
  } catch (err) {
    console.error('评论列表加载失败', err)
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch([page, slugFilter], load)

let searchTimer: ReturnType<typeof setTimeout> | null = null
watch(q, () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => { page.value = 1; load() }, 300)
})

const removeComment = async (c: AdminComment) => {
  if (!window.confirm(`确定删除这条评论？\n${c.content.slice(0, 60)}`)) return
  deleting.value = c.id
  try {
    await authFetch(`/api/admin/comments/${c.id}`, { method: 'DELETE' })
    c.isDeleted = true
    total.value = Math.max(0, total.value - 1)
  } catch (err) {
    console.error('删除失败', err)
  } finally {
    deleting.value = null
  }
}

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / size)))
const fmtTime = (iso: string) => new Date(iso).toLocaleString('zh-CN', { hour12: false })
</script>

<template>
  <div class="animate-fade-in">
    <h1 class="mb-6 text-xl font-semibold">评论管理</h1>

    <!-- 过滤器 -->
    <div class="site-card mb-4 flex flex-wrap items-center gap-3 p-4">
      <div class="relative min-w-56 flex-1">
        <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
        <input
          v-model="q"
          type="text"
          placeholder="搜索评论内容…"
          class="w-full rounded-lg border border-slate-300 bg-transparent py-2 pl-8 pr-3 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
        />
      </div>
      <input
        v-model="slugFilter"
        type="text"
        placeholder="按文章 slug 过滤（如 guestbook）"
        class="w-64 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
      />
      <span class="text-xs text-slate-400">共 {{ total }} 条</span>
    </div>

    <div v-if="loading" class="py-12 text-center text-slate-400"><Loader2 class="mx-auto h-6 w-6 animate-spin" /></div>
    <div v-else-if="!items.length" class="site-card p-12 text-center text-sm text-slate-400">没有符合条件的评论</div>

    <ul v-else class="space-y-2">
      <li
        v-for="c in items"
        :key="c.id"
        class="site-card flex flex-wrap items-start gap-3 p-4"
        :class="c.isDeleted ? 'opacity-50' : ''"
      >
        <div class="min-w-0 flex-1">
          <div class="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span class="font-medium text-slate-600 dark:text-slate-300">{{ c.user.nickname }}</span>
            <span v-if="c.parentId" class="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-700">回复 #{{ c.parentId }}</span>
            <NuxtLink :to="`/posts/${c.slug}`" class="text-primary-brand hover:underline">{{ c.slug }}</NuxtLink>
            <span>{{ fmtTime(c.createdAt) }}</span>
            <span v-if="c.isDeleted" class="rounded bg-rose-100 px-1.5 py-0.5 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">已删除</span>
          </div>
          <p class="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">{{ c.content }}</p>
        </div>
        <button
          class="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-50 dark:border-slate-600"
          :disabled="c.isDeleted || deleting === c.id"
          @click="removeComment(c)"
        ><Trash2 class="h-3.5 w-3.5" />删除</button>
      </li>
    </ul>

    <!-- 分页 -->
    <div v-if="totalPages > 1" class="mt-4 flex items-center justify-center gap-3 text-sm">
      <button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs disabled:opacity-40 dark:border-slate-600" :disabled="page <= 1" @click="page--">上一页</button>
      <span class="text-xs text-slate-400">{{ page }} / {{ totalPages }}</span>
      <button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs disabled:opacity-40 dark:border-slate-600" :disabled="page >= totalPages" @click="page++">下一页</button>
    </div>
  </div>
</template>
