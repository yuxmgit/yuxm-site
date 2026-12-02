import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { A as ArticleCard_default } from './ArticleCard-DZtuT83w.mjs';
import { b as useRoute, c as createError$2, $ as $fetch$1, e as useSeoMeta, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { g as getCategory, S as SERIES, C as CATEGORIES } from './useCategories-CxDqxrHT.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { q as queryCollection } from './client-B88x1zYE.mjs';
import { t as toDbArticleMeta, a as toArticleMeta } from './useArticleMeta-DejhgLlm.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, computed, withAsyncContext, mergeProps, unref, withCtx, openBlock, createBlock, createCommentVNode, createVNode, toDisplayString, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderStyle, ssrInterpolate } from 'vue/server-renderer';
import { Layers, LibraryBig, BookOpen, ArrowRight } from 'lucide-vue-next';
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

// pages/category/[name].vue?vue&type=script&setup=true&lang.ts
var _name__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[name]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const route = useRoute();
		const categoryKey = computed(() => route.params.name);
		const category = computed(() => getCategory(categoryKey.value));
		if (!category.value) throw createError$2({
			statusCode: 404,
			statusMessage: "分类不存在",
			fatal: true
		});
		const { data: docs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData(`category-${categoryKey.value}`, () => queryCollection("content").where("category", "=", categoryKey.value).select("title", "description", "category", "series", "seriesOrder", "tags", "date", "path").order("date", "DESC").all())), __temp = await __temp, __restore(), __temp);
		const { data: allDocs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("category-counts", () => queryCollection("content").select("category", "series").all())), __temp = await __temp, __restore(), __temp);
		const catCounts = computed(() => {
			const counts = /* @__PURE__ */ new Map();
			for (const d of allDocs.value || []) {
				const key = d.category || "";
				if (key) counts.set(key, (counts.get(key) || 0) + 1);
			}
			return counts;
		});
		const { data: dbDocs } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`category-db-${categoryKey.value}`, async () => {
			const config = useRuntimeConfig();
			try {
				return ((await $fetch$1("/api/posts", {
					baseURL: config.public.apiBase,
					query: {
						category: categoryKey.value,
						size: 100
					}
				})).data?.items || []).map(toDbArticleMeta);
			} catch {
				return [];
			}
		})), __temp = await __temp, __restore(), __temp);
		const articles = computed(() => {
			const staticList = (docs.value || []).map((d) => toArticleMeta(d)).filter((a) => a !== null);
			const dbList = dbDocs.value || [];
			const seen = new Set(dbList.map((a) => a.slug));
			const all = [...dbList, ...staticList.filter((a) => !seen.has(a.slug))];
			const groups = /* @__PURE__ */ new Map();
			for (const a of all) {
				const key = a.series || `__solo__${a.slug}`;
				if (!groups.has(key)) groups.set(key, []);
				groups.get(key).push(a);
			}
			return [...groups.values()].sort((g1, g2) => {
				const d1 = g1.map((x) => x.date || "").sort().at(-1) || "";
				return (g2.map((x) => x.date || "").sort().at(-1) || "").localeCompare(d1);
			}).flatMap((group) => group[0]?.series ? group.sort((x, y) => (x.seriesOrder ?? 999) - (y.seriesOrder ?? 999)) : group.sort((x, y) => (y.date || "").localeCompare(x.date || "")));
		});
		const seriesInCategory = computed(() => {
			const keys = new Set(articles.value.map((a) => a.series).filter((s) => Boolean(s)));
			return SERIES.filter((s) => keys.has(s.key));
		});
		const chaptersOf = (seriesKey) => articles.value.filter((a) => a.series === seriesKey).sort((x, y) => (x.seriesOrder ?? 999) - (y.seriesOrder ?? 999));
		useSeoMeta({
			title: () => `${category.value?.name}教程 | 虞先森的技术站`,
			description: () => category.value?.description || ""
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			const _component_ArticleCard = ArticleCard_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto flex max-w-6xl gap-8 px-4 py-8 animate-fade-in" }, _attrs))}><aside class="hidden w-56 shrink-0 lg:block"><div class="sticky top-24 space-y-6"><div><p class="doc-nav-title">全部分类</p><ul class="space-y-0.5"><!--[-->`);
			ssrRenderList$2("CATEGORIES" in _ctx ? _ctx.CATEGORIES : unref(CATEGORIES), (cat) => {
				_push(`<li>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: `/category/${cat.key}`,
					class: ["group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800", cat.key === unref(categoryKey) ? "bg-primary-brand/5 font-semibold text-primary-brand dark:bg-primary-brand/10" : "text-slate-600 dark:text-slate-300"]
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							if (cat.key === unref(categoryKey)) _push(`<span class="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary-brand"${_scopeId}></span>`);
							else _push(`<!---->`);
							_push(`<span class="h-2 w-2 shrink-0 rounded-full" style="${ssrRenderStyle({ backgroundColor: cat.color })}"${_scopeId}></span><span class="flex-1"${_scopeId}>${ssrInterpolate(cat.name)}</span><span class="text-[11px] tabular-nums text-slate-400"${_scopeId}>${ssrInterpolate(unref(catCounts).get(cat.key) || 0)}</span>`);
						} else return [
							cat.key === unref(categoryKey) ? (openBlock(), createBlock("span", {
								key: 0,
								class: "absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary-brand"
							})) : createCommentVNode("", true),
							createVNode("span", {
								class: "h-2 w-2 shrink-0 rounded-full",
								style: { backgroundColor: cat.color }
							}, null, 4),
							createVNode("span", { class: "flex-1" }, toDisplayString(cat.name), 1),
							createVNode("span", { class: "text-[11px] tabular-nums text-slate-400" }, toDisplayString(unref(catCounts).get(cat.key) || 0), 1)
						];
					}),
					_: 2
				}, _parent));
				_push(`</li>`);
			});
			_push(`<!--]--></ul></div>`);
			if (unref(seriesInCategory).length) {
				_push(`<div><p class="doc-nav-title">本栏系列</p><ul class="space-y-0.5"><!--[-->`);
				ssrRenderList$2(unref(seriesInCategory), (s) => {
					_push(`<li>`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: `/series/${s.key}`,
						class: "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-primary-brand dark:text-slate-300 dark:hover:bg-slate-800"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(unref(Layers), { class: "h-3.5 w-3.5 shrink-0" }, null, _parent, _scopeId));
								_push(`${ssrInterpolate(s.title)}`);
							} else return [createVNode(unref(Layers), { class: "h-3.5 w-3.5 shrink-0" }), createTextVNode(toDisplayString(s.title), 1)];
						}),
						_: 2
					}, _parent));
					_push(`</li>`);
				});
				_push(`<!--]--></ul></div>`);
			} else _push(`<!---->`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/series",
				class: "flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-2.5 py-2 text-xs text-slate-500 transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600 dark:text-slate-400"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(LibraryBig), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
						_push(`查看全部学习路径 `);
					} else return [createVNode(unref(LibraryBig), { class: "h-3.5 w-3.5" }), createTextVNode("查看全部学习路径 ")];
				}),
				_: 1
			}, _parent));
			_push(`</div></aside><div class="min-w-0 flex-1"><header class="doc-hero mb-8 animate-fade-in-up"><div class="relative z-10 flex flex-wrap items-start justify-between gap-6"><div><div class="mb-3 flex flex-wrap items-center gap-2"><span class="h-2.5 w-2.5 rounded-full" style="${ssrRenderStyle({ backgroundColor: unref(category)?.color })}"></span><span class="doc-chip">教程分类</span><span class="doc-chip">零基础友好</span></div><h1 class="mb-2 text-3xl font-bold tracking-tight">${ssrInterpolate(unref(category)?.name)}<span class="text-primary-brand">教程</span></h1><p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">${ssrInterpolate(unref(category)?.description)}</p><div class="mt-5 flex items-center gap-6 text-sm"><span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">${ssrInterpolate(unref(articles).length)}</strong><span class="text-slate-500 dark:text-slate-400">篇文章</span></span><span class="h-5 w-px bg-slate-200 dark:bg-slate-700"></span><span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">${ssrInterpolate(unref(seriesInCategory).length)}</strong><span class="text-slate-500 dark:text-slate-400">个系列</span></span></div></div>`);
			if (unref(articles).length) _push(ssrRenderComponent(_component_NuxtLink, {
				to: `/posts/${unref(articles)[0].slug}`,
				class: "inline-flex items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white shadow-glow transition-colors hover:bg-primary-brand-dark"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(BookOpen), { class: "h-4 w-4" }, null, _parent, _scopeId));
						_push(`从第一篇开始`);
						_push(ssrRenderComponent(unref(ArrowRight), { class: "h-4 w-4" }, null, _parent, _scopeId));
					} else return [
						createVNode(unref(BookOpen), { class: "h-4 w-4" }),
						createTextVNode("从第一篇开始"),
						createVNode(unref(ArrowRight), { class: "h-4 w-4" })
					];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push(`</div></header>`);
			if (unref(seriesInCategory).length) {
				_push(`<section class="mb-10"><div class="mb-4 flex items-center gap-2"><h2 class="text-lg font-semibold">学习路径</h2><span class="text-xs text-slate-400">按章节顺序学，不迷路</span></div><div class="space-y-4"><!--[-->`);
				ssrRenderList$2(unref(seriesInCategory), (s) => {
					_push(`<div class="site-card p-5"><div class="mb-1 flex flex-wrap items-center justify-between gap-2"><h3 class="font-semibold">${ssrInterpolate(s.title)}</h3>`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: `/series/${s.key}`,
						class: "text-xs font-medium text-primary-brand hover:underline"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`系列详情 →`);
							else return [createTextVNode("系列详情 →")];
						}),
						_: 2
					}, _parent));
					_push(`</div><p class="mb-4 text-xs text-slate-500 dark:text-slate-400">${ssrInterpolate(s.description)}</p><ol class="learning-line relative space-y-0.5"><!--[-->`);
					ssrRenderList$2(chaptersOf(s.key), (a, idx) => {
						_push(`<li class="relative flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"><span class="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-semibold tabular-nums text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">${ssrInterpolate(String(idx + 1).padStart(2, "0"))}</span>`);
						_push(ssrRenderComponent(_component_NuxtLink, {
							to: `/posts/${a.slug}`,
							class: "min-w-0 flex-1 truncate text-sm hover:text-primary-brand"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(a.title)}`);
								else return [createTextVNode(toDisplayString(a.title), 1)];
							}),
							_: 2
						}, _parent));
						_push(`<span class="hidden shrink-0 text-xs text-slate-400 sm:block">${ssrInterpolate(a.date)}</span></li>`);
					});
					_push(`<!--]--></ol></div>`);
				});
				_push(`<!--]--></div></section>`);
			} else _push(`<!---->`);
			_push(`<section><div class="mb-4 flex items-center gap-2"><h2 class="text-lg font-semibold">全部文章</h2><span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">${ssrInterpolate(unref(articles).length)}</span></div>`);
			if (unref(articles).length) {
				_push(`<div class="grid grid-cols-1 gap-4 md:grid-cols-2"><!--[-->`);
				ssrRenderList$2(unref(articles), (a) => {
					_push(ssrRenderComponent(_component_ArticleCard, {
						key: a.slug,
						article: a
					}, null, _parent));
				});
				_push(`<!--]--></div>`);
			} else _push(`<div class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600"> 该分类下的文章正在迁移中 </div>`);
			_push(`</section></div></div>`);
		};
	}
});
// pages/category/[name].vue
var _sfc_setup = _name__vue_vue_type_script_setup_true_lang_default.setup;
_name__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/category/[name].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _name__default = _name__vue_vue_type_script_setup_true_lang_default;

export { _name__default as default };
//# sourceMappingURL=_name_-BmLJNAOa.mjs.map
