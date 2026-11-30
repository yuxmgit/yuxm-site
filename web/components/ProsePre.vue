<script setup lang="ts">
// 代码块增强：语言/文件名标题栏 + 一键复制（覆写 @nuxt/content v3 的 ProsePre）
// 仅对静态 Markdown 生效（在线文章走 marked 渲染，不经 MDC 组件）
const props = defineProps<{
  code?: string
  language?: string
  filename?: string
  highlights?: number[]
}>()

const copied = ref(false)

const copy = async () => {
  try {
    const text = props.code || preRef.value?.textContent || ''
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1500)
  } catch {
    /* 剪贴板不可用时静默 */
  }
}

const preRef = ref<HTMLElement | null>(null)
</script>

<template>
  <div class="code-block group relative">
    <div class="mb-0 flex items-center justify-between rounded-t-xl border border-b-0 border-slate-200 bg-slate-50 px-4 py-1.5 dark:border-slate-700 dark:bg-slate-800">
      <span class="truncate text-xs text-slate-500 dark:text-slate-400">{{ filename || language || '' }}</span>
      <button
        class="flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
        aria-label="复制代码"
        @click="copy"
      >
        {{ copied ? '已复制' : '复制' }}
      </button>
    </div>
    <pre ref="preRef" class="!mt-0 !rounded-t-none"><slot /></pre>
  </div>
</template>
