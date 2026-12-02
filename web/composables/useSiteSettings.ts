/** 站点设置统一取数：Header 站点名 / 首页 Hero 与 SEO / 公告条 / 页脚备案共用。
 *
 * useFetch 用固定 key，Nuxt 自动去重 —— 同一次渲染只请求一次 /api/site/settings，
 * 客户端导航时复用 payload 不重复请求。后台保存设置时后端会删 Redis 缓存，
 * 整页刷新（重新 SSR）即可拿到新值。
 */
export function useSiteSettings() {
  const config = useRuntimeConfig()
  const { data: resp } = useFetch<{ code: number; data: Record<string, string> }>('/api/site/settings', {
    baseURL: config.public.apiBase,
    key: 'site-settings',
    server: true,
    default: () => ({ code: 0, data: {} as Record<string, string> })
  })
  return computed<Record<string, string>>(() => resp.value?.data || {})
}
