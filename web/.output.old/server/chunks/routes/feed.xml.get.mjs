import { c as defineEventHandler, g as getRequestURL, e as setHeader } from '../_/nitro.mjs';
import { q as queryCollection } from '../_/nitro2.mjs';
import 'unhead/server';
import 'vue';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import 'better-sqlite3';

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const feed_xml_get = defineEventHandler(async (event) => {
  const docs = await queryCollection(event, "content").select("title", "description", "date", "path", "category").order("date", "DESC").limit(50).all();
  const origin = getRequestURL(event).origin;
  const items = docs.map((d) => {
    const link = `${origin}/posts/${(d.path || "").replace(/^\//, "")}`;
    return [
      "    <item>",
      `      <title>${escapeXml(d.title || "")}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid>${escapeXml(link)}</guid>`,
      d.description ? `      <description>${escapeXml(d.description)}</description>` : "",
      d.category ? `      <category>${escapeXml(d.category)}</category>` : "",
      d.date ? `      <pubDate>${new Date(d.date).toUTCString()}</pubDate>` : "",
      "    </item>"
    ].filter(Boolean).join("\n");
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    `    <title>${escapeXml("\u865E\u5148\u68EE\u7684\u6280\u672F\u7AD9")}</title>`,
    `    <link>${escapeXml(origin)}</link>`,
    "    <description>\u96F6\u57FA\u7840\u6280\u672F\u6559\u7A0B\uFF1ARedis\u3001MySQL\u3001Docker\u3001\u6D88\u606F\u961F\u5217\u3001JWT\u3001OAuth2</description>",
    `    <lastBuildDate>${(/* @__PURE__ */ new Date()).toUTCString()}</lastBuildDate>`,
    items.join("\n"),
    "  </channel>",
    "</rss>"
  ].join("\n");
  setHeader(event, "content-type", "application/rss+xml; charset=utf-8");
  return xml;
});

export { feed_xml_get as default };
//# sourceMappingURL=feed.xml.get.mjs.map
