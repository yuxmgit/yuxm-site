import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { A as ArticleCard_default } from './ArticleCard-DZtuT83w.mjs';
import { $ as $fetch$1, e as useSeoMeta, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { q as queryCollection } from './client-B88x1zYE.mjs';
import { t as toDbArticleMeta, a as toArticleMeta } from './useArticleMeta-DejhgLlm.mjs';
import { C as CATEGORIES } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, withAsyncContext, computed, unref, withCtx, createTextVNode, createVNode, resolveDynamicComponent, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrRenderVNode, ssrInterpolate, ssrRenderStyle } from 'vue/server-renderer';
import { Sparkles, ArrowRight, Server, Database, KeyRound, ShieldCheck, Container, Workflow, GitBranch, Book } from 'lucide-vue-next';
import '../_/nitro.mjs';
import 'unhead/server';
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
import 'nostics';
import 'nostics/formatters/ansi';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'vue-router';
import 'unhead/utils';

// pages/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const config = useRuntimeConfig();
		const { data: latestDocs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("latest-posts", () => queryCollection("content").select("title", "description", "category", "series", "seriesOrder", "tags", "date", "path").order("date", "DESC").limit(6).all())), __temp = await __temp, __restore(), __temp);
		const { data: dbLatest } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData("latest-posts-db", async () => {
			try {
				return ((await $fetch$1("/api/posts", {
					baseURL: config.public.apiBase,
					query: { size: 6 }
				})).data?.items || []).map(toDbArticleMeta);
			} catch {
				return [];
			}
		})), __temp = await __temp, __restore(), __temp);
		const { data: allDocs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("index-category-counts", () => queryCollection("content").select("category").all())), __temp = await __temp, __restore(), __temp);
		const catCounts = computed(() => {
			const counts = /* @__PURE__ */ new Map();
			for (const d of allDocs.value || []) {
				const key = d.category || "";
				if (key) counts.set(key, (counts.get(key) || 0) + 1);
			}
			return counts;
		});
		const latestArticles = computed(() => {
			const staticList = (latestDocs.value || []).map((doc) => toArticleMeta(doc)).filter((a) => a !== null);
			const dbList = dbLatest.value || [];
			const seen = new Set(dbList.map((a) => a.slug));
			return [...dbList, ...staticList.filter((a) => !seen.has(a.slug))].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 6);
		});
		const highlights = [
			{
				icon: Server,
				title: "FastAPI 后端",
				desc: "本站 API 即 FastAPI 实现，异步 SQLAlchemy + Pydantic"
			},
			{
				icon: Database,
				title: "MySQL + Redis",
				desc: "双 token 校验走 Redis O(1) 读，无查询热点"
			},
			{
				icon: KeyRound,
				title: "JWT 踢下线",
				desc: "jti 黑名单 + token_version，实时强制下线"
			},
			{
				icon: ShieldCheck,
				title: "OAuth2 登录",
				desc: "GitHub / Gitee 授权码模式接入"
			},
			{
				icon: Container,
				title: "Docker Compose",
				desc: "nginx/web/api/mysql/redis 五容器编排"
			},
			{
				icon: Workflow,
				title: "Jenkins CI/CD",
				desc: "流水线构建镜像并部署，健康检查"
			},
			{
				icon: GitBranch,
				title: "整站开源",
				desc: "代码与教程同仓库，实践可直接查看"
			},
			{
				icon: Book,
				title: "SSG 静态化",
				desc: "Nuxt Content 构建期索引，SEO 友好"
			}
		];
		useSeoMeta({
			title: "虞先森的技术站 | Redis · MySQL · Docker · 消息队列 · JWT · OAuth2",
			description: "零基础技术教程站：Redis 集群、MySQL 主从、Jenkins 流水线、Docker、消息队列（RabbitMQ/Kafka/RocketMQ）、JWT、OAuth2、Python 框架实战。本站自身架构即教程的最佳示例。"
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			const _component_ArticleCard = ArticleCard_default;
			_push(`<div${ssrRenderAttrs(_attrs)}><section class="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white dark:border-slate-700 dark:from-slate-800 dark:to-slate-900"><div class="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-primary-brand/10 blur-3xl"></div><div class="pointer-events-none absolute -right-16 top-10 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"></div><div class="mx-auto max-w-6xl px-4 py-16 text-center animate-fade-in-up"><span class="doc-chip mx-auto mb-5 w-fit">`);
			_push(ssrRenderComponent(unref(Sparkles), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`零基础 · 可动手 · 全开源</span><h1 class="mb-4 text-3xl font-bold tracking-tight md:text-4xl"> 写教程，也在<span class="bg-gradient-to-r from-primary-brand to-cyan-500 bg-clip-text text-transparent">跑</span>教程 </h1><p class="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300"> 你正在访问的这个网站，就是我的架构实践：Nuxt3 SSR/SSG + FastAPI + MySQL + Redis + JWT 黑名单踢下线 + OAuth2 + Docker Compose + Jenkins 流水线。 每一篇教程标注「本站实际使用的方案」，代码全部开源；消息队列等大章还配了 Python + Docker 一键实验。 </p><div class="mb-10 flex items-center justify-center gap-3"><a${ssrRenderAttr("href", unref(config).public.githubUrl)} target="_blank" rel="noopener" class="rounded-lg bg-primary-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark">GitHub 仓库</a><a${ssrRenderAttr("href", unref(config).public.giteeUrl)} target="_blank" rel="noopener" class="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600">Gitee 仓库</a>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/about",
				class: "rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`关于我`);
					else return [createTextVNode("关于我")];
				}),
				_: 1
			}, _parent));
			_push(`</div><div class="grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4"><!--[-->`);
			ssrRenderList$2(highlights, (h) => {
				_push(`<div class="site-card p-4">`);
				ssrRenderVNode(_push, createVNode(resolveDynamicComponent(h.icon), { class: "mb-2 h-5 w-5 text-primary-brand" }, null), _parent);
				_push(`<h3 class="mb-1 text-sm font-semibold">${ssrInterpolate(h.title)}</h3><p class="text-xs leading-relaxed text-slate-500 dark:text-slate-400">${ssrInterpolate(h.desc)}</p></div>`);
			});
			_push(`<!--]--></div></div></section><section class="mx-auto max-w-6xl px-4 py-12"><div class="mb-6 flex items-end justify-between gap-4"><div><p class="doc-nav-title mb-1">CATEGORIES</p><h2 class="text-xl font-semibold">教程分类</h2></div>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/series",
				class: "inline-flex items-center gap-1 text-sm font-medium text-primary-brand hover:underline"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`按学习路径学`);
						_push(ssrRenderComponent(unref(ArrowRight), { class: "h-4 w-4" }, null, _parent, _scopeId));
					} else return [createTextVNode("按学习路径学"), createVNode(unref(ArrowRight), { class: "h-4 w-4" })];
				}),
				_: 1
			}, _parent));
			_push(`</div><div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"><!--[-->`);
			ssrRenderList$2("CATEGORIES" in _ctx ? _ctx.CATEGORIES : unref(CATEGORIES), (cat) => {
				_push(ssrRenderComponent(_component_NuxtLink, {
					key: cat.key,
					to: `/category/${cat.key}`,
					class: "site-card group relative overflow-hidden p-5"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`<span class="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-50 transition-transform duration-300 group-hover:scale-x-100" style="${ssrRenderStyle({ background: `linear-gradient(90deg, ${cat.color}, transparent)` })}"${_scopeId}></span><div class="mb-3 flex items-center justify-between"${_scopeId}><span class="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white shadow-sm" style="${ssrRenderStyle({ backgroundColor: cat.color })}"${_scopeId}>${ssrInterpolate(cat.name.slice(0, 1))}</span><span class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] tabular-nums text-slate-500 dark:bg-slate-700 dark:text-slate-300"${_scopeId}>${ssrInterpolate(unref(catCounts).get(cat.key) || 0)} 篇</span></div><h3 class="mb-1 font-semibold transition-colors group-hover:text-primary-brand"${_scopeId}>${ssrInterpolate(cat.name)}</h3><p class="line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400"${_scopeId}>${ssrInterpolate(cat.description)}</p>`);
						else return [
							createVNode("span", {
								class: "absolute inset-x-0 top-0 h-[3px] origin-left scale-x-50 transition-transform duration-300 group-hover:scale-x-100",
								style: { background: `linear-gradient(90deg, ${cat.color}, transparent)` }
							}, null, 4),
							createVNode("div", { class: "mb-3 flex items-center justify-between" }, [createVNode("span", {
								class: "flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white shadow-sm",
								style: { backgroundColor: cat.color }
							}, toDisplayString(cat.name.slice(0, 1)), 5), createVNode("span", { class: "rounded-full bg-slate-100 px-2 py-0.5 text-[11px] tabular-nums text-slate-500 dark:bg-slate-700 dark:text-slate-300" }, toDisplayString(unref(catCounts).get(cat.key) || 0) + " 篇", 1)]),
							createVNode("h3", { class: "mb-1 font-semibold transition-colors group-hover:text-primary-brand" }, toDisplayString(cat.name), 1),
							createVNode("p", { class: "line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400" }, toDisplayString(cat.description), 1)
						];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></div></section><section class="mx-auto max-w-6xl px-4 pb-4">`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/series",
				class: "group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary-brand/20 bg-gradient-to-r from-primary-brand/5 via-cyan-400/5 to-transparent px-6 py-5 transition-all hover:border-primary-brand/40 hover:shadow-glow dark:border-primary-brand/30"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<div${_scopeId}><p class="doc-nav-title mb-1"${_scopeId}>LEARNING PATHS</p><h2 class="text-lg font-semibold"${_scopeId}>别东一篇西一篇，按章节系统学</h2><p class="mt-1 text-sm text-slate-500 dark:text-slate-400"${_scopeId}>Redis、Docker、Jenkins、Git、消息队列……每个系列都有清晰的顺序与动手任务。</p></div><span class="inline-flex items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white transition-colors group-hover:bg-primary-brand-dark"${_scopeId}>查看全部学习路径`);
						_push(ssrRenderComponent(unref(ArrowRight), { class: "h-4 w-4" }, null, _parent, _scopeId));
						_push(`</span>`);
					} else return [createVNode("div", null, [
						createVNode("p", { class: "doc-nav-title mb-1" }, "LEARNING PATHS"),
						createVNode("h2", { class: "text-lg font-semibold" }, "别东一篇西一篇，按章节系统学"),
						createVNode("p", { class: "mt-1 text-sm text-slate-500 dark:text-slate-400" }, "Redis、Docker、Jenkins、Git、消息队列……每个系列都有清晰的顺序与动手任务。")
					]), createVNode("span", { class: "inline-flex items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white transition-colors group-hover:bg-primary-brand-dark" }, [createTextVNode("查看全部学习路径"), createVNode(unref(ArrowRight), { class: "h-4 w-4" })])];
				}),
				_: 1
			}, _parent));
			_push(`</section><section class="mx-auto max-w-6xl px-4 py-12 pb-16"><div class="mb-6 flex items-end justify-between gap-4"><div><p class="doc-nav-title mb-1">LATEST</p><h2 class="text-xl font-semibold">最新文章</h2></div></div>`);
			if (unref(latestArticles).length) {
				_push(`<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"><!--[-->`);
				ssrRenderList$2(unref(latestArticles), (a) => {
					_push(ssrRenderComponent(_component_ArticleCard, {
						key: a.slug,
						article: a
					}, null, _parent));
				});
				_push(`<!--]--></div>`);
			} else _push(`<div class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600"> 文章将在内容迁移后展示（content/ 目录下的 Markdown 即文章） </div>`);
			_push(`</section></div>`);
		};
	}
});
// pages/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var pages_default = index_vue_vue_type_script_setup_true_lang_default;

export { pages_default as default };
//# sourceMappingURL=pages-CEYz9Izu.mjs.map
