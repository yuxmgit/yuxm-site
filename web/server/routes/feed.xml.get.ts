/** RSS 订阅源：静态内容集合最近 50 篇（阅读器订阅用）。 */
// queryCollection 由 @nuxt/content 以 Nitro 自动导入提供（不要手动 import，运行时会解析失败）

interface FeedDoc {
  title: string
  description?: string
  date?: string
  path?: string
  category?: string
}

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;')

export default defineEventHandler(async (event) => {
  const docs = (await queryCollection(event, 'content')
    .select('title', 'description', 'date', 'path', 'category')
    .order('date', 'DESC')
    .limit(50)
    .all()) as FeedDoc[]

  const origin = getRequestURL(event).origin
  const items = docs.map((d) => {
    const link = `${origin}/posts/${(d.path || '').replace(/^\//, '')}`
    return [
      '    <item>',
      `      <title>${escapeXml(d.title || '')}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid>${escapeXml(link)}</guid>`,
      d.description ? `      <description>${escapeXml(d.description)}</description>` : '',
      d.category ? `      <category>${escapeXml(d.category)}</category>` : '',
      d.date ? `      <pubDate>${new Date(d.date).toUTCString()}</pubDate>` : '',
      '    </item>'
    ].filter(Boolean).join('\n')
  })

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${escapeXml('虞先森的技术站')}</title>`,
    `    <link>${escapeXml(origin)}</link>`,
    '    <description>零基础技术教程：Redis、MySQL、Docker、消息队列、JWT、OAuth2</description>',
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    items.join('\n'),
    '  </channel>',
    '</rss>'
  ].join('\n')

  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  return xml
})
