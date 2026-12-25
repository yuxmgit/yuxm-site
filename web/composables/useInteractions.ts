/** 前台互动开关：后台「站点设置 → 功能开关」控制，关闭后隐藏登录/评论/留言/点赞/收藏/笔记等入口。 */
export function useInteractionsEnabled() {
  const siteSettings = useSiteSettings()
  return computed(() => String(siteSettings.value.interactions_enabled ?? 'false').toLowerCase() === 'true')
}
