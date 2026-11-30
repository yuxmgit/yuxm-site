/** 学习进度与徽章：类型定义 + 徽章目录（按系列自动生成，无需静态清单）。 */

export interface ProgressRow {
  slug: string
  series?: string
  completed: boolean
  position: number
  updatedAt: string
}

export interface BadgeRow {
  code: string
  grantedAt: string
}

/** 系列完成徽章的 code 规则：series:<系列key>（后端授予，前端解析展示） */
export function badgeCodeOf(seriesKey: string): string {
  return `series:${seriesKey}`
}

/** 徽章展示信息：code 反查系列标题；未知 code 返回 null */
export function badgeInfoOf(code: string): { title: string; desc: string; color: string } | null {
  if (!code.startsWith('series:')) return null
  const series = getSeries(code.slice('series:'.length))
  if (!series) return null
  const cat = getCategory(series.category)
  return {
    title: `${series.title} 毕业`,
    desc: `学完「${series.title}」全部章节`,
    color: cat?.color || '#2563EB'
  }
}

/** 学习进度接口路径（配合 useAuth().authFetch 使用） */
export const LEARNING_API = {
  progress: '/api/learning/progress',
  badges: '/api/learning/badges'
} as const
