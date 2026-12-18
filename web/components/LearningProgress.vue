<script setup lang="ts">
// 学习进度按钮：标记本章完成 / 继续学习；学完整个系列时提示获得徽章
import { Award, Check } from 'lucide-vue-next'

const props = defineProps<{
  slug: string
  series?: string
  seriesTotal?: number
  /** 父组件已拿到进度时直接传入，避免重复请求（系列页场景） */
  initial?: boolean
  compact?: boolean
}>()

const emit = defineEmits<{ (e: 'change', completed: boolean): void }>()

const { isLoggedIn, authFetch, open } = useAuth()
const config = useRuntimeConfig()
const interactionsEnabled = computed(
  () => config.public.interactionsEnabled === true || config.public.interactionsEnabled === 'true'
)
const completed = ref(props.initial ?? false)
const ready = ref(props.initial !== undefined)
const badgeMsg = ref('')
const loading = ref(false)

onMounted(async () => {
  if (props.initial !== undefined) {
    completed.value = props.initial
    return
  }
  if (!isLoggedIn.value) return
  try {
    const res = await authFetch<{ data: Array<{ slug: string; completed: boolean }> }>(`${LEARNING_API.progress}?slug=${encodeURIComponent(props.slug)}`)
    const row = (res as unknown as Array<{ slug: string; completed: boolean }>)?.find(r => r.slug === props.slug)
    if (row) completed.value = row.completed
  } catch {
    /* 未登录或接口异常时保持默认 */
  } finally {
    ready.value = true
  }
})

const toggle = async () => {
  if (!interactionsEnabled.value) return
  if (!isLoggedIn.value) {
    open()
    return
  }
  loading.value = true
  badgeMsg.value = ''
  try {
    const res = await authFetch<{ badgeGranted: string | null }>(LEARNING_API.progress, {
      method: 'POST',
      body: {
        slug: props.slug,
        completed: !completed.value,
        series: props.series || null,
        series_total: props.seriesTotal || null
      }
    })
    completed.value = !completed.value
    emit('change', completed.value)
    if (res?.badgeGranted) {
      const info = badgeInfoOf(res.badgeGranted)
      badgeMsg.value = info ? `获得徽章：${info.title}` : '获得新徽章'
    }
  } catch (err) {
    console.error('学习进度保存失败', err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="interactionsEnabled" class="inline-flex flex-col items-start gap-1">
    <button
      class="flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
      :class="completed
        ? 'border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
        : 'border-slate-300 text-slate-500 hover:border-primary-brand hover:text-primary-brand dark:border-slate-600 dark:text-slate-400'"
      :disabled="loading"
      :title="ready ? '' : '加载中'"
      @click="toggle"
    >
      <Check v-if="completed" class="h-3.5 w-3.5" />
      <Award v-else class="h-3.5 w-3.5" />
      {{ completed ? '已学完' : '标记学完' }}
    </button>
    <span v-if="badgeMsg" class="text-[11px] text-amber-500">{{ badgeMsg }}</span>
  </div>
</template>
