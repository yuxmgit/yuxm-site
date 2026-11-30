<script setup lang="ts">
// MDC 内容组件：对标 MkDocs Material / Docusaurus / VitePress 的 Admonition 提示块
// Markdown 用法：
//   ::callout{type="tip" title="动手加深"}
//   这里写正文，支持 **加粗**、`代码` 与列表
//   ::
import { AlertTriangle, Info, Lightbulb, OctagonAlert } from 'lucide-vue-next'

type CalloutType = 'tip' | 'note' | 'warning' | 'danger'

const props = withDefaults(defineProps<{
  type?: CalloutType
  title?: string
}>(), { type: 'note' })

const config: Record<CalloutType, {
  icon: typeof Info
  label: string
  box: string
  iconColor: string
}> = {
  tip: {
    icon: Lightbulb,
    label: '提示',
    box: 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100',
    iconColor: 'text-emerald-500 dark:text-emerald-400'
  },
  note: {
    icon: Info,
    label: '说明',
    box: 'border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-100',
    iconColor: 'text-sky-500 dark:text-sky-400'
  },
  warning: {
    icon: AlertTriangle,
    label: '注意',
    box: 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100',
    iconColor: 'text-amber-500 dark:text-amber-400'
  },
  danger: {
    icon: OctagonAlert,
    label: '警告',
    box: 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-100',
    iconColor: 'text-rose-500 dark:text-rose-400'
  }
}

const current = computed(() => config[props.type] || config.note)
</script>

<template>
  <div class="my-5 flex gap-3 rounded-xl border px-4 py-3.5 shadow-sm" :class="current.box">
    <component :is="current.icon" class="mt-0.5 h-5 w-5 shrink-0" :class="current.iconColor" />
    <div class="min-w-0 flex-1">
      <p class="mb-1 flex items-center gap-2 text-sm font-semibold">
        {{ title || current.label }}
        <span class="rounded bg-black/5 px-1.5 py-0.5 text-[10px] font-normal opacity-60 dark:bg-white/10">{{ String(type || 'note').toUpperCase() }}</span>
      </p>
      <div class="callout-body text-sm leading-relaxed opacity-90 [&>p]:my-1.5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&_code]:rounded [&_code]:bg-black/5 [&_code]:px-1 [&_code]:py-0.5 dark:[&_code]:bg-white/10">
        <slot />
      </div>
    </div>
  </div>
</template>
