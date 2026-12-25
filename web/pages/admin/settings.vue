<script setup lang="ts">
// 站点设置：基础信息 / 备案信息 / 开源链接（保存后前台立即生效）
import { KeyRound, Save, ShieldCheck } from 'lucide-vue-next'
import type { BeianFields } from '~/composables/useBeian'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const { authFetch } = useAuth()

type Field = { key: string; label: string; group: string; type?: string; help?: string; placeholder?: string }

const groups = ['基础信息', '功能开关', '备案信息', '开源链接']
const fieldsOf = (group: string) => fields.filter(f => f.group === group)

const fields: Field[] = [
  { key: 'interactions_enabled', label: '开启前台互动', group: '功能开关', type: 'switch', help: '控制前台登录、评论、留言、点赞、收藏、笔记等入口；关闭后全部隐藏，保存立即生效' },
  { key: 'site_name', label: '站点名称', group: '基础信息' },
  { key: 'seo_description', label: 'SEO 描述', group: '基础信息', type: 'textarea' },
  { key: 'hero_intro', label: '首页 Hero 简介', group: '基础信息', type: 'textarea' },
  { key: 'announcement', label: '全站公告', group: '基础信息', help: '留空则不展示' },
  { key: 'icp', label: 'ICP 备案号', group: '备案信息', placeholder: '粤ICP备XXXXXXXX号-1', help: '填本网站的「网站备案号」（带 -N 后缀，如 ...号-2），不是备案页顶部的主体备案号「粤ICP备XXXXXXXX号」；首页底部自动链接到工信部 beian.miit.gov.cn' },
  { key: 'police', label: '公安网备号', group: '备案信息', placeholder: '京公网安备 11010802036736号', help: '完整展示文案；首页底部自动链接到公安部备案查询' },
  { key: 'police_code', label: '公安备案查询编号', group: '备案信息', placeholder: '11010802036736', help: '备案号中的数字；留空会自动从上面的文案提取' },
  { key: 'github_url', label: 'GitHub 主页', group: '开源链接' },
  { key: 'gitee_url', label: 'Gitee 主页', group: '开源链接' }
]

// 页脚备案实时预览（与前台 SiteFooter 共用 useBeian 的链接解析逻辑）
const previewFields = computed<BeianFields>(() => ({
  icp: form.value.icp || '',
  police: form.value.police || '',
  police_code: form.value.police_code || ''
}))
const previewPoliceUrl = computed(() => policeBeianUrl(previewFields.value))

// ---- 友情链接管理（保存接口即时生效，页脚直接展示） ----
interface LinkRow { id: number; name: string; url: string; logo: string; sort: number; enabled: boolean }
const links = ref<LinkRow[]>([])
const linkForm = reactive({ name: '', url: '', logo: '', sort: 0, enabled: true })
const linkSaving = ref(false)

const loadLinks = async () => {
  try {
    links.value = await authFetch<LinkRow[]>('/api/admin/links')
  } catch (err) {
    console.error('友链加载失败', err)
  }
}
onMounted(loadLinks)

const addLink = async () => {
  if (!linkForm.name.trim() || !linkForm.url.trim()) return
  linkSaving.value = true
  try {
    await authFetch('/api/admin/links', {
      method: 'POST',
      body: { name: linkForm.name.trim(), url: linkForm.url.trim(), logo: linkForm.logo.trim(), sort: linkForm.sort, enabled: true }
    })
    linkForm.name = ''
    linkForm.url = ''
    linkForm.logo = ''
    linkForm.sort = 0
    await loadLinks()
  } catch (err) {
    console.error('友链添加失败', err)
  } finally {
    linkSaving.value = false
  }
}

const toggleLink = async (l: LinkRow) => {
  try {
    await authFetch(`/api/admin/links/${l.id}`, {
      method: 'PUT',
      body: { name: l.name, url: l.url, logo: l.logo, sort: l.sort, enabled: !l.enabled }
    })
    l.enabled = !l.enabled
  } catch (err) {
    console.error('友链更新失败', err)
  }
}

const deleteLink = async (l: LinkRow) => {
  if (!window.confirm(`删除友链「${l.name}」？`)) return
  try {
    await authFetch(`/api/admin/links/${l.id}`, { method: 'DELETE' })
    links.value = links.value.filter(x => x.id !== l.id)
  } catch (err) {
    console.error('友链删除失败', err)
  }
}

const form = ref<Record<string, string>>({})
const loaded = ref(false)
const saving = ref(false)
const saved = ref(false)
const errorMsg = ref('')
const onSwitch = (key: string, e: Event) => {
  form.value[key] = (e.target as HTMLInputElement).checked ? 'true' : 'false'
}

onMounted(async () => {
  try {
    const data = await authFetch<Record<string, string>>('/api/admin/settings')
    form.value = Object.fromEntries(fields.map(f => [f.key, String(data[f.key] ?? '')]))
    loaded.value = true
  } catch (err) {
    console.error('读取站点设置失败', err)
    errorMsg.value = '读取设置失败'
  }
})

const save = async () => {
  saving.value = true
  errorMsg.value = ''
  try {
    await authFetch('/api/admin/settings', { method: 'PUT', body: { values: form.value } })
    saved.value = true
    setTimeout(() => { saved.value = false }, 1500)
  } catch (err) {
    console.error('保存站点设置失败', err)
    errorMsg.value = '保存失败'
  } finally {
    saving.value = false
  }
}

// 修改密码
const oldPwd = ref('')
const newPwd = ref('')
const pwdMsg = ref('')
const pwdError = ref('')
const changing = ref(false)

const changePassword = async () => {
  pwdError.value = ''
  pwdMsg.value = ''
  if (newPwd.value.length < 8) {
    pwdError.value = '新密码至少 8 位'
    return
  }
  changing.value = true
  try {
    await authFetch('/api/admin/change-password', {
      method: 'POST',
      body: { old_password: oldPwd.value, new_password: newPwd.value }
    })
    pwdMsg.value = '密码已修改，所有设备已下线，请用新密码重新登录'
  } catch (err: unknown) {
    const e = err as { data?: { message?: string } }
    pwdError.value = e?.data?.message || '修改失败'
  } finally {
    changing.value = false
  }
}
</script>

<template>
  <div class="animate-fade-in">
    <h1 class="mb-6 text-xl font-semibold">站点设置</h1>

    <div v-if="!loaded" class="site-card mb-8 p-6 text-sm">
      <span v-if="errorMsg" class="text-red-500">{{ errorMsg }}</span>
      <span v-else class="text-slate-400">加载中…</span>
    </div>
    <template v-else>
      <!-- 按分组配置：基础信息 / 备案信息 / 开源链接 -->
      <div v-for="g in groups" :key="g" class="site-card mb-6 p-6">
        <h2 class="mb-4 text-base font-semibold">{{ g }}</h2>
        <div class="max-w-xl space-y-4">
          <div v-for="f in fieldsOf(g)" :key="f.key">
            <label class="mb-1.5 block text-sm font-medium">{{ f.label }}</label>
            <input
              v-if="f.type === 'switch'"
              :checked="form[f.key] === 'true'"
              type="checkbox"
              class="h-4 w-4 cursor-pointer accent-[color:var(--color-primary-brand)]"
              @change="onSwitch(f.key, $event)"
            />
            <textarea
              v-if="f.type === 'textarea'"
              v-model="form[f.key]"
              rows="3"
              class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
            />
            <input
              v-else
              v-model="form[f.key]"
              type="text"
              :placeholder="f.placeholder"
              class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
            />
            <p v-if="f.help" class="mt-1 text-xs text-slate-400">{{ f.help }}</p>
          </div>
        </div>
      </div>

      <!-- 页脚备案实时预览：与前台 SiteFooter 共用链接解析逻辑 -->
      <div class="site-card mb-6 p-6">
        <h2 class="mb-1 text-base font-semibold">页脚备案预览</h2>
        <p class="mb-4 text-xs text-slate-400">保存后首页底部按此样式展示；未填写时前台显示占位提示</p>
        <div class="max-w-xl space-y-2 rounded-lg border border-dashed border-slate-300 p-4 text-sm dark:border-slate-600">
          <div class="flex flex-wrap items-center gap-2">
            <span class="w-20 shrink-0 text-xs text-slate-400">ICP 备案</span>
            <a :href="ICP_BEIAN_URL" target="_blank" rel="noopener" class="text-primary-brand hover:underline">
              {{ previewFields.icp || 'ICP 备案号（备案通过后在后台配置）' }}
            </a>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="w-20 shrink-0 text-xs text-slate-400">公安网备</span>
            <ShieldCheck class="h-4 w-4 shrink-0 text-slate-400" />
            <a :href="previewPoliceUrl" target="_blank" rel="noopener" class="text-primary-brand hover:underline">
              {{ previewFields.police || '公安网备号（备案通过后在后台配置）' }}
            </a>
          </div>
        </div>
        <p class="mt-3 break-all text-xs text-slate-400">
          官方链接：工信部 {{ ICP_BEIAN_URL }} · 公安备案查询 {{ previewPoliceUrl }}
        </p>
      </div>

      <!-- 友情链接管理：即时生效，页脚直接展示 -->
      <div class="site-card mb-6 p-6">
        <h2 class="mb-1 text-base font-semibold">友情链接</h2>
        <p class="mb-4 text-xs text-slate-400">增删改即时生效，首页底部自动展示启用的链接</p>
        <ul class="mb-4 space-y-2">
          <li v-for="l in links" :key="l.id" class="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-700/50">
            <span class="font-medium">{{ l.name }}</span>
            <a :href="l.url" target="_blank" rel="noopener" class="min-w-0 flex-1 truncate font-mono text-xs text-slate-400 hover:text-primary-brand">{{ l.url }}</a>
            <span class="shrink-0 text-xs text-slate-400">排序 {{ l.sort }}</span>
            <button
              class="shrink-0 cursor-pointer text-xs"
              :class="l.enabled ? 'text-emerald-500' : 'text-slate-400'"
              @click="toggleLink(l)"
            >{{ l.enabled ? '启用中' : '已停用' }}</button>
            <button class="shrink-0 cursor-pointer text-xs text-slate-400 hover:text-rose-500" @click="deleteLink(l)">删除</button>
          </li>
          <li v-if="!links.length" class="text-sm text-slate-400">暂无友链，在下方添加</li>
        </ul>
        <div class="flex flex-wrap items-center gap-2">
          <input
            v-model="linkForm.name"
            type="text"
            placeholder="站点名称"
            class="w-36 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
          />
          <input
            v-model="linkForm.url"
            type="text"
            placeholder="https://example.com"
            class="min-w-48 flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 font-mono text-sm outline-none focus:border-primary-brand dark:border-slate-600"
          />
          <input
            v-model.number="linkForm.sort"
            type="number"
            min="0"
            placeholder="排序"
            class="w-20 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
          />
          <button
            class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50"
            :disabled="linkSaving || !linkForm.name.trim() || !linkForm.url.trim()"
            @click="addLink"
          >{{ linkSaving ? '添加中…' : '添加友链' }}</button>
        </div>
      </div>

      <div class="mb-8 flex items-center gap-3">
        <button
          class="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="saving"
          @click="save"
        >
          <Save class="h-4 w-4" />{{ saving ? '保存中…' : saved ? '已保存' : '保存设置' }}
        </button>
        <span v-if="errorMsg" class="text-sm text-red-500">{{ errorMsg }}</span>
      </div>
    </template>

    <!-- 修改密码 -->
    <div class="site-card p-6">
      <h2 class="mb-1 flex items-center gap-2 text-base font-semibold">
        <KeyRound class="h-4 w-4 text-primary-brand" />修改管理员密码
      </h2>
      <p class="mb-4 text-xs text-slate-400">上线后首次登录请立即修改默认密码；改密后所有设备将被踢下线</p>
      <div class="flex max-w-xl flex-col gap-3 sm:flex-row">
        <input
          v-model="oldPwd"
          type="password"
          placeholder="原密码"
          class="flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
        />
        <input
          v-model="newPwd"
          type="password"
          placeholder="新密码（至少 8 位）"
          class="flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"
        />
        <button
          class="shrink-0 cursor-pointer rounded-lg border border-primary-brand px-4 py-2 text-sm text-primary-brand hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-700"
          :disabled="changing"
          @click="changePassword"
        >{{ changing ? '修改中…' : '修改密码' }}</button>
      </div>
      <p v-if="pwdMsg" class="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">{{ pwdMsg }}</p>
      <p v-if="pwdError" class="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">{{ pwdError }}</p>
    </div>
  </div>
</template>
