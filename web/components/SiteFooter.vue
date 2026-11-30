<script setup lang="ts">
// 页脚：分类速览 → 开源链接/版权 → 两行备案信息（ICP + 公安网备，后台可配）
// 备案号来自 /api/site/settings；接口返回 { code, data }，必须取 data 才能读到配置。
import { ShieldCheck } from 'lucide-vue-next'
import type { BeianFields } from '~/composables/useBeian'

const config = useRuntimeConfig()
const year = new Date().getFullYear()

interface SettingsResponse { code: number; message?: string; data: BeianFields }

const { data: resp } = await useFetch<SettingsResponse>('/api/site/settings', {
  baseURL: config.public.apiBase,
  key: 'site-settings-footer',
  server: true,
  default: () => ({ code: 0, data: {} as BeianFields })
})

const beian = computed<BeianFields>(() => resp.value?.data || {})
const policeUrl = computed(() => policeBeianUrl(beian.value))

// 友情链接（后台可配，/api/site/links）
interface LinkRow { id: number; name: string; url: string; logo: string }
const { data: linksResp } = await useFetch<{ code: number; data: LinkRow[] }>('/api/site/links', {
  baseURL: config.public.apiBase,
  key: 'site-links-footer',
  server: true,
  default: () => ({ code: 0, data: [] as LinkRow[] })
})
const links = computed<LinkRow[]>(() => linksResp.value?.data || [])
</script>

<template>
  <footer class="border-t border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-900/50">
    <div class="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500 dark:text-slate-400">
      <!-- 分类速览 -->
      <div class="mb-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <NuxtLink
          v-for="cat in CATEGORIES"
          :key="cat.key"
          :to="`/category/${cat.key}`"
          class="transition-colors hover:text-primary-brand"
        >
          {{ cat.name }}
        </NuxtLink>
      </div>

      <!-- 开源链接与版权 -->
      <div class="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <a :href="config.public.githubUrl" target="_blank" rel="noopener" class="transition-colors hover:text-primary-brand">GitHub</a>
        <a :href="config.public.giteeUrl" target="_blank" rel="noopener" class="transition-colors hover:text-primary-brand">Gitee</a>
        <span>© {{ year }} yuxm.site</span>
        <a href="/api-docs" class="transition-colors hover:text-primary-brand">API 文档</a>
        <a href="/feed.xml" target="_blank" rel="noopener" class="transition-colors hover:text-primary-brand">RSS</a>
      </div>

      <!-- 友情链接 -->
      <div v-if="links.length" class="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500">
        <span>友情链接</span>
        <a
          v-for="l in links"
          :key="l.id"
          :href="l.url"
          target="_blank"
          rel="noopener"
          class="transition-colors hover:text-primary-brand"
        >{{ l.name }}</a>
      </div>

      <!-- 备案信息：每行一条，仿主流站点页脚（参考 bilibili 的 b-footer-items_icp 结构） -->
      <div class="flex flex-col items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
        <div class="footer-beian-item flex flex-wrap items-center justify-center gap-1">
          <a
            v-if="beian.icp"
            id="icp_mit_gov_cn"
            :href="ICP_BEIAN_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-primary-brand"
          >{{ beian.icp }}</a>
          <span v-else>ICP 备案号（备案通过后在后台配置）</span>
        </div>
        <div class="footer-beian-item flex flex-wrap items-center justify-center gap-1">
          <ShieldCheck class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <a
            v-if="beian.police"
            id="b_police"
            :href="policeUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="transition-colors hover:text-primary-brand"
          >{{ beian.police }}</a>
          <span v-else>公安网备号（备案通过后在后台配置）</span>
        </div>
      </div>
    </div>
  </footer>
</template>
