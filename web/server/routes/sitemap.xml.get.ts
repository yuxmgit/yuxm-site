/** SEO sitemap：静态内容全部文章 + 主要页面。 */
// queryCollection 由 @nuxt/content 以 Nitro 自动导入提供（不要手动 import，运行时会解析失败）
import { CATEGORIES } from '~/composables/useCategories'

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export default defineEventHandler(async (event) => {
  const docs = (await queryCollection(event, 'content')
    .select('date', 'path')
    .all()) as Array<{ date?: string; path?: string }>

  const origin = getRequestURL(event).origin
  const today = new Date().toISOString().slice(0, 10)

  const staticPages = ['/', '/series', '/guestbook', '/api-docs', '/about', ...CATEGORIES.map(c => `/category/${c.key}`)]
  const entries = [
    ...staticPages.map(p => ({ loc: `${origin}${p}`, lastmod: today, priority: p === '/' ? '1.0' : '0.6' })),
    ...docs.map(d => ({
      loc: `${origin}/posts/${(d.path || '').replace(/^\//, '')}`,
      lastmod: (d.date || today).slice(0, 10),
      priority: '0.8'
    }))
  ]

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(e => [
      '  <url>',
      `    <loc>${escapeXml(e.loc)}</loc>`,
      `    <lastmod>${e.lastmod}</lastmod>`,
      `    <priority>${e.priority}</priority>`,
      '  </url>'
    ].join('\n')),
    '</urlset>'
  ].join('\n')

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return xml
})
