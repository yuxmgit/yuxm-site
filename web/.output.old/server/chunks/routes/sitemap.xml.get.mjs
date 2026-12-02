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

const CATEGORIES = [
  { key: "redis-cluster", name: "Redis \u96C6\u7FA4", description: "Cluster \u539F\u7406\u30013\u4E3B3\u4ECE\u642D\u5EFA\u3001\u5E38\u89C1\u5751", icon: "Database", color: "#EF4444" },
  { key: "mysql", name: "MySQL", description: "\u4E3B\u4ECE\u590D\u5236\u3001\u8BFB\u5199\u5206\u79BB\u3001\u7D22\u5F15\u4F18\u5316", icon: "Database", color: "#2563EB" },
  { key: "jenkins", name: "Jenkins", description: "Pipeline \u8BED\u6CD5\u3001\u5171\u4EAB\u5E93\u3001\u751F\u4EA7\u6CBB\u7406", icon: "GitCommit", color: "#F59E0B" },
  { key: "docker", name: "Docker", description: "\u955C\u50CF\u4E0E\u5BB9\u5668\u3001Compose \u7F16\u6392\u3001\u90E8\u7F72\u5B9E\u8DF5", icon: "Container", color: "#06B6D4" },
  { key: "jwt", name: "JWT", description: "\u65E0\u72B6\u6001\u767B\u5F55\u3001\u53CC token\u3001\u9ED1\u540D\u5355\u8E22\u4E0B\u7EBF", icon: "Key", color: "#10B981" },
  { key: "oauth2", name: "OAuth2", description: "\u6388\u6743\u7801\u6A21\u5F0F\u3001GitHub/Gitee \u767B\u5F55\u3001OIDC", icon: "Shield", color: "#8B5CF6" },
  { key: "python-frameworks", name: "Python \u6846\u67B6", description: "FastAPI / Flask / Django \u5BF9\u6BD4\u5B9E\u6218", icon: "Code", color: "#0EA5E9" },
  { key: "git", name: "Git \u5B9E\u6218", description: "\u5E38\u7528\u547D\u4EE4\u3001\u5206\u652F\u5408\u5E76\u4E24\u79CD\u65B9\u5F0F\u3001\u5206\u652F\u5206\u914D\u6A21\u578B\u3001GitHub \u7EC3\u4E60\u4ED3\u5E93", icon: "GitBranch", color: "#F05032" },
  { key: "mq", name: "\u6D88\u606F\u961F\u5217", description: "RabbitMQ / Kafka / RocketMQ \u5404\u81EA\u4ECE\u96F6\u5230\u7CBE\u901A\uFF1A\u73AF\u5883\u642D\u5EFA\u3001\u6838\u5FC3\u673A\u5236\u3001\u53EF\u9760\u6027\u3001\u751F\u4EA7\u5B9E\u8DF5\uFF0C\u5168\u90E8\u914D Python + Docker \u53EF\u8DD1\u7EC3\u4E60", icon: "Inbox", color: "#F97316" }
  // 新增 category 时：① 在 content/<key>/ 放 Markdown；② 在此登记；③ 同步 api/app/api/posts.py 的 VALID_CATEGORIES
];

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sitemap_xml_get = defineEventHandler(async (event) => {
  const docs = await queryCollection(event, "content").select("date", "path").all();
  const origin = getRequestURL(event).origin;
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const staticPages = ["/", "/series", "/guestbook", "/api-docs", "/about", ...CATEGORIES.map((c) => `/category/${c.key}`)];
  const entries = [
    ...staticPages.map((p) => ({ loc: `${origin}${p}`, lastmod: today, priority: p === "/" ? "1.0" : "0.6" })),
    ...docs.map((d) => ({
      loc: `${origin}/posts/${(d.path || "").replace(/^\//, "")}`,
      lastmod: (d.date || today).slice(0, 10),
      priority: "0.8"
    }))
  ];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map((e) => [
      "  <url>",
      `    <loc>${escapeXml(e.loc)}</loc>`,
      `    <lastmod>${e.lastmod}</lastmod>`,
      `    <priority>${e.priority}</priority>`,
      "  </url>"
    ].join("\n")),
    "</urlset>"
  ].join("\n");
  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return xml;
});

export { sitemap_xml_get as default };
//# sourceMappingURL=sitemap.xml.get.mjs.map
