<script setup lang="ts">
// 文章编辑器：新建/编辑在线文章，支持 分屏预览 / 图片上传插入 / 定时发布 / 版本历史回滚
import { ArrowLeft, CalendarClock, Columns2, Eye, History, ImagePlus, Loader2, PencilLine, Save, Trash2, X } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const route = useRoute()
const router = useRouter()
const { authFetch } = useAuth()

const editId = computed(() => (route.query.id ? Number(route.query.id) : null))

const form = reactive({
  slug: '',
  title: '',
  description: '',
  category: 'docker',
  tags: '',
  date: new Date().toISOString().slice(0, 10),
  series: '',
  seriesOrder: null as number | null,
  sourceRepo: '',
  contentMd: '',
  status: 'draft',
  featured: false,
  pinned: false
})

const viewMode = ref<'write' | 'split' | 'preview'>('write')
const saving = ref(false)
const errorMsg = ref('')
const okMsg = ref('')
const loaded = ref(!editId.value)

const notify = (msg: string) => { okMsg.value = msg; setTimeout(() => { okMsg.value = '' }, 2000) }

// 编辑态：拉全文回填
if (editId.value) {
  try {
    const res = await authFetch<{ id: number; slug: string; title: string; description: string; category: string; tags: string[]; date: string | null; series: string; seriesOrder: number | null; sourceRepo: string; contentMd: string; status: string; featured: boolean; pinned: boolean }>(`/api/admin/posts/${editId.value}`, { method: 'GET' })
    Object.assign(form, {
      slug: res.slug,
      title: res.title,
      description: res.description,
      category: res.category,
      tags: (res.tags || []).join(', '),
      date: res.date || new Date().toISOString().slice(0, 10),
      series: res.series,
      seriesOrder: res.seriesOrder,
      sourceRepo: res.sourceRepo,
      contentMd: res.contentMd,
      status: res.status,
      featured: res.featured,
      pinned: res.pinned
    })
    loaded.value = true
  } catch (err) {
    console.error('加载文章失败', err)
    errorMsg.value = '文章加载失败'
  }
}

// 标题 -> slug 建议（英文标题直接转，中文回退日期路径）
const suggestSlug = () => {
  const s = form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-')
  form.slug = s || `post-${form.date}`
}

const wordCount = computed(() => form.contentMd.length)

const save = async () => {
  errorMsg.value = ''
  if (!form.title.trim()) { errorMsg.value = '标题不能为空'; return }
  if (!form.slug.trim()) { errorMsg.value = 'slug 不能为空'; return }
  if (!form.contentMd.trim()) { errorMsg.value = '正文不能为空'; return }
  saving.value = true
  try {
    const body = {
      slug: form.slug.trim(),
      title: form.title.trim(),
      description: form.description,
      category: form.category,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      date: form.date,
      series: form.series,
      seriesOrder: form.seriesOrder,
      sourceRepo: form.sourceRepo,
      contentMd: form.contentMd,
      status: form.status,
      featured: form.featured,
      pinned: form.pinned
    }
    if (editId.value) {
      await authFetch(`/api/admin/posts/${editId.value}`, { method: 'PUT', body })
      notify('已保存（旧正文已存为历史版本）')
      loadVersions()
    } else {
      const res = await authFetch<{ id: number }>('/api/admin/posts', { method: 'POST', body })
      notify('创建成功')
      router.replace(`/admin/posts-edit?id=${res.id}`)
    }
  } catch (err: unknown) {
    const e = err as { data?: { message?: string }; message?: string }
    errorMsg.value = e.data?.message || e.message || '保存失败'
  } finally {
    saving.value = false
  }
}

const remove = async () => {
  if (!editId.value) return
  if (!window.confirm('确定删除这篇文章？前台立即不可见，不可恢复。')) return
  await authFetch(`/api/admin/posts/${editId.value}`, { method: 'DELETE' })
  router.push('/admin/articles')
}

// ---- 图片/附件上传（原始字节流，无需 multipart 依赖） ----
const config = useRuntimeConfig()
const fileInput = ref<HTMLInputElement | null>(null)
const editorRef = ref<HTMLTextAreaElement | null>(null)
const uploading = ref(false)

const pickFile = () => fileInput.value?.click()

const onFileChange = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  uploading.value = true
  errorMsg.value = ''
  try {
    const res = await authFetch<{ url: string }>(`/api/admin/upload?filename=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      body: file
    })
    const url = res.url.startsWith('http') ? res.url : `${config.public.apiBase}${res.url}`
    insertAtCursor(file.name.match(/\.(png|jpe?g|gif|webp|svg|ico)$/i) ? `![${file.name}](${url})` : `[${file.name}](${url})`)
    notify('上传成功，Markdown 已插入光标处')
  } catch (err: unknown) {
    const er = err as { data?: { message?: string } }
    errorMsg.value = er.data?.message || '上传失败'
  } finally {
    uploading.value = false
  }
}

const insertAtCursor = (text: string) => {
  const ta = editorRef.value
  if (!ta) {
    form.contentMd += text
    return
  }
  const start = ta.selectionStart ?? form.contentMd.length
  const end = ta.selectionEnd ?? start
  form.contentMd = form.contentMd.slice(0, start) + text + form.contentMd.slice(end)
  nextTick(() => {
    ta.focus()
    ta.selectionStart = ta.selectionEnd = start + text.length
  })
}

// ---- 定时发布 ----
interface ScheduleRow { id: number; articleId: number; articleTitle: string; publishAt: string; done: boolean }
const scheduleAt = ref('')
const scheduleRow = ref<ScheduleRow | null>(null)
const scheduleSaving = ref(false)

const loadSchedule = async () => {
  if (!editId.value) return
  try {
    const rows = await authFetch<ScheduleRow[]>(`/api/admin/schedules?article_id=${editId.value}`)
    scheduleRow.value = rows.find(r => !r.done) || null
  } catch {
    scheduleRow.value = null
  }
}

const setSchedule = async () => {
  if (!editId.value || !scheduleAt.value) return
  scheduleSaving.value = true
  errorMsg.value = ''
  try {
    const res = await authFetch<ScheduleRow>('/api/admin/schedules', {
      method: 'POST',
      body: { article_id: editId.value, publish_at: scheduleAt.value }
    })
    scheduleRow.value = res
    scheduleAt.value = ''
    notify(`定时发布已设置：${res.publishAt.replace('T', ' ')}`)
  } catch (err: unknown) {
    const er = err as { data?: { message?: string } }
    errorMsg.value = er.data?.message || '设置失败'
  } finally {
    scheduleSaving.value = false
  }
}

const cancelSchedule = async () => {
  if (!scheduleRow.value) return
  await authFetch(`/api/admin/schedules/${scheduleRow.value.id}`, { method: 'DELETE' })
  scheduleRow.value = null
  notify('已取消定时发布')
}

// ---- 版本历史 ----
interface VersionRow { id: number; title: string; editor: string; createdAt: string; size: number }
const versions = ref<VersionRow[]>([])
const versionsLoading = ref(false)

const loadVersions = async () => {
  if (!editId.value || !form.slug) return
  versionsLoading.value = true
  try {
    versions.value = await authFetch<VersionRow[]>(`/api/admin/articles/${form.slug}/versions`)
  } catch {
    versions.value = []
  } finally {
    versionsLoading.value = false
  }
}

const restoreVersion = async (v: VersionRow) => {
  if (!window.confirm(`确定回滚到 ${v.createdAt.slice(0, 19).replace('T', ' ')} 的版本？当前内容会先自动存为新版本。`)) return
  try {
    await authFetch(`/api/admin/articles/${form.slug}/restore`, { method: 'POST', body: { version_id: v.id } })
    // 重新拉取正文
    const res = await authFetch<{ contentMd: string }>(`/api/admin/posts/${editId.value}`, { method: 'GET' })
    form.contentMd = res.contentMd
    notify('已回滚，正文已恢复')
    loadVersions()
  } catch (err: unknown) {
    const er = err as { data?: { message?: string } }
    errorMsg.value = er.data?.message || '回滚失败'
  }
}

onMounted(() => {
  loadSchedule()
  loadVersions()
})
</script>
<template>
  <div class="animate-fade-in">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-3">
        <button class="cursor-pointer rounded-lg border border-slate-300 p-2 dark:border-slate-600" title="返回列表" @click="router.push('/admin/articles')">
          <ArrowLeft class="h-4 w-4" />
        </button>
        <h1 class="text-xl font-semibold">{{ editId ? '编辑文章' : '新增文章' }}</h1>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="okMsg" class="rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">{{ okMsg }}</span>
        <button v-if="editId" class="cursor-pointer rounded-lg border border-rose-300 px-3 py-2 text-xs text-rose-500 hover:bg-rose-50 dark:border-rose-800" @click="remove">
          <Trash2 class="inline h-3.5 w-3.5" /> 删除
        </button>
        <!-- 视图模式：编辑 / 分屏 / 预览 -->
        <div class="flex overflow-hidden rounded-lg border border-slate-300 text-xs dark:border-slate-600">
          <button
            v-for="m in [{ k: 'write', label: '编辑', icon: PencilLine }, { k: 'split', label: '分屏', icon: Columns2 }, { k: 'preview', label: '预览', icon: Eye }]"
            :key="m.k"
            class="flex cursor-pointer items-center gap-1 px-2.5 py-2 transition-colors"
            :class="viewMode === m.k ? 'bg-primary-brand text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-700'"
            @click="viewMode = m.k as 'write' | 'split' | 'preview'"
          >
            <component :is="m.icon" class="h-3.5 w-3.5" />{{ m.label }}
          </button>
        </div>
        <button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-600" :disabled="uploading" @click="pickFile">
          <ImagePlus class="inline h-3.5 w-3.5" /> {{ uploading ? '上传中…' : '传图' }}
        </button>
        <input ref="fileInput" type="file" class="hidden" @change="onFileChange" />
        <select v-model="form.status" class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-600 dark:bg-slate-800">
          <option value="draft">草稿</option>
          <option value="published">发布</option>
        </select>
        <button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50" :disabled="saving" @click="save">
          <Save class="inline h-3.5 w-3.5" /> {{ saving ? '保存中…' : '保存' }}
        </button>
      </div>
    </div>

    <p v-if="errorMsg" class="mb-3 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">{{ errorMsg }}</p>
    <p v-if="!loaded" class="text-sm text-slate-400">加载中…</p>

    <div v-else class="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
      <!-- 主编辑区 -->
      <div class="site-card p-4">
        <input v-model="form.title" type="text" placeholder="文章标题" @blur="!form.slug && suggestSlug()"
          class="mb-3 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 text-lg font-semibold outline-none focus:border-primary-brand dark:border-slate-600" />

        <!-- 编辑 / 分屏 / 预览 三态 -->
        <div :class="viewMode === 'split' ? 'grid grid-cols-1 gap-3 md:grid-cols-2' : ''">
          <textarea
            v-show="viewMode !== 'preview'"
            ref="editorRef"
            v-model="form.contentMd"
            placeholder="用 Markdown 写正文……"
            class="min-h-[480px] w-full resize-y rounded-lg border border-slate-300 bg-transparent p-3 font-mono text-sm leading-relaxed outline-none focus:border-primary-brand dark:border-slate-600"
          />
          <div v-if="viewMode !== 'write'" class="prose-nuxt min-h-[480px] rounded-lg border border-slate-200 p-3 dark:border-slate-700" v-html="renderMarkdown(form.contentMd)" />
        </div>
        <p class="mt-1 text-right text-xs text-slate-400">{{ wordCount }} 字符 · {{ form.contentMd.split('\n').length }} 行</p>
      </div>

      <!-- 侧栏元信息 -->
      <div class="space-y-4">
        <div class="site-card p-4">
          <p class="mb-2 text-xs font-semibold text-slate-500">发布设置</p>
          <label class="mb-1 block text-xs text-slate-400">Slug（URL 路径，创建后改动会影响已有链接）</label>
          <div class="flex gap-1.5">
            <input v-model="form.slug" type="text" placeholder="blog/hello-world" @change="loadVersions"
              class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 font-mono text-xs outline-none focus:border-primary-brand dark:border-slate-600" />
            <button class="shrink-0 cursor-pointer rounded-md border border-slate-300 px-2 text-xs dark:border-slate-600" title="从标题生成" @click="suggestSlug">生成</button>
          </div>
          <label class="mb-1 mt-3 block text-xs text-slate-400">分类</label>
          <select v-model="form.category" class="w-full cursor-pointer rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800">
            <option v-for="c in CATEGORIES" :key="c.key" :value="c.key">{{ c.name }}</option>
          </select>
          <label class="mb-1 mt-3 block text-xs text-slate-400">标签（英文逗号分隔）</label>
          <input v-model="form.tags" type="text" placeholder="Docker, 部署"
            class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-primary-brand dark:border-slate-600" />
          <label class="mb-1 mt-3 block text-xs text-slate-400">发布日期</label>
          <input v-model="form.date" type="date"
            class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-primary-brand dark:border-slate-600" />
        </div>

        <!-- 定时发布 -->
        <div class="site-card p-4">
          <p class="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500"><CalendarClock class="h-3.5 w-3.5" />定时发布</p>
          <template v-if="scheduleRow">
            <p class="rounded-lg bg-sky-50 px-2.5 py-2 text-xs text-sky-600 dark:bg-sky-900/30 dark:text-sky-300">
              将于 {{ scheduleRow.publishAt.replace('T', ' ') }} 自动发布
            </p>
            <button class="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border border-slate-300 px-2 py-1.5 text-xs text-slate-500 hover:border-rose-300 hover:text-rose-500 dark:border-slate-600" @click="cancelSchedule">
              <X class="h-3 w-3" />取消定时
            </button>
          </template>
          <template v-else>
            <input v-model="scheduleAt" type="datetime-local"
              class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-xs outline-none focus:border-primary-brand dark:border-slate-600" />
            <button
              class="mt-2 w-full cursor-pointer rounded-md bg-primary-brand px-2 py-1.5 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50"
              :disabled="!editId || !scheduleAt || scheduleSaving"
              :title="editId ? '' : '请先保存文章'"
              @click="setSchedule"
            >{{ scheduleSaving ? '设置中…' : '设定发布时间' }}</button>
          </template>
        </div>

        <!-- 版本历史 -->
        <div class="site-card p-4">
          <p class="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span class="flex items-center gap-1.5"><History class="h-3.5 w-3.5" />版本历史</span>
            <button class="cursor-pointer text-slate-400 hover:text-primary-brand" title="刷新" @click="loadVersions">刷新</button>
          </p>
          <p v-if="versionsLoading" class="flex items-center gap-1.5 text-xs text-slate-400"><Loader2 class="h-3 w-3 animate-spin" />加载中…</p>
          <p v-else-if="!versions.length" class="text-xs text-slate-400">暂无历史版本（每次修改正文并保存会自动快照）</p>
          <ul v-else class="max-h-52 space-y-1.5 overflow-y-auto">
            <li v-for="v in versions" :key="v.id" class="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-2 py-1.5 text-xs dark:bg-slate-700/50">
              <span class="min-w-0 flex-1">
                <span class="block text-slate-600 dark:text-slate-300">{{ v.createdAt.slice(0, 19).replace('T', ' ') }}</span>
                <span class="block text-[10px] text-slate-400">{{ v.editor }} · {{ v.size }} 字符</span>
              </span>
              <button class="shrink-0 cursor-pointer text-primary-brand hover:underline" @click="restoreVersion(v)">恢复</button>
            </li>
          </ul>
        </div>

        <div class="site-card p-4">
          <p class="mb-2 text-xs font-semibold text-slate-500">可选字段</p>
          <label class="mb-1 block text-xs text-slate-400">系列（如 auth-state-lab）</label>
          <input v-model="form.series" type="text"
            class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 font-mono text-xs outline-none focus:border-primary-brand dark:border-slate-600" />
          <label class="mb-1 mt-3 block text-xs text-slate-400">系列序号</label>
          <input v-model.number="form.seriesOrder" type="number" min="1"
            class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-primary-brand dark:border-slate-600" />
          <label class="mb-1 mt-3 block text-xs text-slate-400">摘要/描述（SEO 与卡片展示）</label>
          <textarea v-model="form.description" rows="3"
            class="w-full resize-y rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-xs outline-none focus:border-primary-brand dark:border-slate-600" />
          <label class="mb-1 mt-3 block text-xs text-slate-400">配套仓库 URL</label>
          <input v-model="form.sourceRepo" type="text" placeholder="https://github.com/..."
            class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 font-mono text-xs outline-none focus:border-primary-brand dark:border-slate-600" />
          <div class="mt-3 flex gap-4 text-sm">
            <label class="flex cursor-pointer items-center gap-1.5"><input v-model="form.featured" type="checkbox" /> 精选</label>
            <label class="flex cursor-pointer items-center gap-1.5"><input v-model="form.pinned" type="checkbox" /> 置顶</label>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
