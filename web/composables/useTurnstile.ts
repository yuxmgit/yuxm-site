/**
 * Cloudflare Turnstile 人机验证 composable（显式渲染模式）。
 *
 * 用法：
 *   const { containerRef, token, render, reset, enabled } = useTurnstile()
 *   - enabled: 未配置 NUXT_PUBLIC_TURNSTILE_SITE_KEY 时为 false，前端直接跳过
 *   - 在 widget 容器挂载后调用 render()；每次提交前用 token.value，失败后 reset()
 *
 * token 一次性：同一 token 不能重复提交，重发验证码 / 登录失败重试前必须 reset()。
 */
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: Record<string, unknown>) => string
      reset: (widgetId?: string) => void
      remove: (widgetId: string) => void
    }
  }
}

let scriptLoading: Promise<void> | null = null

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve()
  if (!scriptLoading) {
    scriptLoading = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => {
        scriptLoading = null
        reject(new Error('Turnstile 脚本加载失败'))
      }
      document.head.appendChild(script)
    })
  }
  return scriptLoading
}

export function useTurnstile() {
  const config = useRuntimeConfig()
  const siteKey = (config.public.turnstileSiteKey as string) || ''

  const containerRef = ref<HTMLElement | null>(null)
  const token = ref('')
  const enabled = !!siteKey
  let widgetId: string | null = null

  /** 渲染 widget；siteKey 未配置时不做任何事（开发模式直通） */
  const render = async () => {
    if (!enabled || !containerRef.value || widgetId !== null) return
    try {
      await loadTurnstileScript()
    } catch (err) {
      console.error('Turnstile 加载失败', err)
      return
    }
    if (!containerRef.value) return // 异步等待期间组件可能已卸载
    widgetId = window.turnstile!.render(containerRef.value, {
      sitekey: siteKey,
      theme: 'auto',
      callback: (t: string) => { token.value = t },
      'expired-callback': () => { token.value = '' },
      'error-callback': () => { token.value = '' }
    })
  }

  /** 提交失败 / 需要重新验证时调用：清空 token 并重置 widget 取新 token */
  const reset = () => {
    token.value = ''
    if (widgetId !== null && window.turnstile) {
      window.turnstile.reset(widgetId)
    }
  }

  /** 组件卸载时移除 widget（避免弹窗反复开关积累实例） */
  const cleanup = () => {
    if (widgetId !== null && window.turnstile) {
      window.turnstile.remove(widgetId)
      widgetId = null
    }
    token.value = ''
  }

  onUnmounted(cleanup)

  return { containerRef, token, enabled, render, reset, cleanup }
}
