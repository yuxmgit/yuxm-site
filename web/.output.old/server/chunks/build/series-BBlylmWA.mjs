import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { e as useSeoMeta } from '../virtual/entry.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { q as queryCollection } from './client-B88x1zYE.mjs';
import { S as SERIES, C as CATEGORIES } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, withAsyncContext, computed, mergeProps, unref, withCtx, createTextVNode, toDisplayString, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderStyle } from 'vue/server-renderer';
import { GraduationCap, Layers, BookMarked, ArrowRight } from 'lucide-vue-next';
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

// pages/series/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { data: allDocs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("series-index-docs", () => queryCollection("content").select("title", "description", "category", "series", "seriesOrder", "path").all())), __temp = await __temp, __restore(), __temp);
		const chaptersOf = (key) => (allDocs.value || []).filter((d) => d.series === key).sort((a, b) => (a.seriesOrder ?? 999) - (b.seriesOrder ?? 999));
		const totalChapters = computed(() => SERIES.reduce((n, s) => n + chaptersOf(s.key).length, 0));
		const groups = computed(() => CATEGORIES.map((cat) => ({
			cat,
			list: SERIES.filter((s) => s.category === cat.key)
		})).filter((g) => g.list.length > 0));
		useSeoMeta({
			title: "学习路径 | 虞先森的技术站",
			description: "按系列组织的零基础教程路径：Redis、Docker、Jenkins、JWT、OAuth2、Git、消息队列等，按章节顺序学，不迷路。"
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-6xl px-4 py-8 animate-fade-in" }, _attrs))}><header class="doc-hero mb-10 animate-fade-in-up"><div class="relative z-10 flex flex-wrap items-center justify-between gap-6"><div><div class="mb-3 flex items-center gap-2"><span class="doc-chip">`);
			_push(ssrRenderComponent(unref(GraduationCap), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`系统学习</span><span class="doc-chip">按章节顺序</span></div><h1 class="mb-2 text-3xl font-bold tracking-tight">学习<span class="text-primary-brand">路径</span></h1><p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300"> 零散看文章容易「学完就忘」。这里把同主题的文章串成一条线，从 0 基础到实战，一章一章往后走。 </p><div class="mt-5 flex items-center gap-6 text-sm"><span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">${ssrInterpolate(("SERIES" in _ctx ? _ctx.SERIES : unref(SERIES)).length)}</strong><span class="text-slate-500 dark:text-slate-400">条路径</span></span><span class="h-5 w-px bg-slate-200 dark:bg-slate-700"></span><span class="flex items-baseline gap-1.5"><strong class="text-2xl font-bold text-primary-brand">${ssrInterpolate(unref(totalChapters))}</strong><span class="text-slate-500 dark:text-slate-400">个章节</span></span></div></div><div class="hidden rounded-xl border border-slate-200 bg-white/70 p-4 text-sm shadow-soft backdrop-blur-sm sm:block dark:border-slate-700 dark:bg-slate-800/70"><p class="mb-2 font-semibold">怎么使用这一页？</p><ol class="list-decimal space-y-1 pl-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400"><li>挑一个你正在做的主题</li><li>点「开始第 1 章」进入教程</li><li>文章右侧目录可随时跳章节</li></ol></div></div></header><!--[-->`);
			ssrRenderList$2(unref(groups), (g) => {
				_push(`<section class="mb-10"><div class="mb-4 flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full" style="${ssrRenderStyle({ backgroundColor: g.cat.color })}"></span><h2 class="text-lg font-semibold">${ssrInterpolate(g.cat.name)}</h2><span class="text-xs text-slate-400">${ssrInterpolate(g.list.length)} 条路径</span>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: `/category/${g.cat.key}`,
					class: "ml-auto text-xs text-primary-brand hover:underline"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`进入分类 →`);
						else return [createTextVNode("进入分类 →")];
					}),
					_: 2
				}, _parent));
				_push(`</div><div class="grid grid-cols-1 gap-4 md:grid-cols-2"><!--[-->`);
				ssrRenderList$2(g.list, (s) => {
					_push(`<div class="site-card flex flex-col p-5"><div class="mb-2 flex items-start justify-between gap-2"><h3 class="font-semibold leading-snug">${ssrInterpolate(s.title)}</h3><span class="shrink-0 rounded-full bg-primary-brand/5 px-2 py-0.5 text-[11px] font-medium text-primary-brand">${ssrInterpolate(chaptersOf(s.key).length)} 章</span></div><p class="mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">${ssrInterpolate(s.description)}</p><ol class="mb-4 flex-1 space-y-1"><!--[-->`);
					ssrRenderList$2(chaptersOf(s.key).slice(0, 3), (ch, idx) => {
						_push(`<li class="flex items-center gap-2 text-xs"><span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-[10px] text-slate-500 dark:bg-slate-700 dark:text-slate-300">${ssrInterpolate(String(idx + 1).padStart(2, "0"))}</span>`);
						_push(ssrRenderComponent(_component_NuxtLink, {
							to: `/posts/${(ch.path || "").replace(/^\//, "")}`,
							class: "min-w-0 flex-1 truncate text-slate-600 hover:text-primary-brand dark:text-slate-300"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(ch.title)}`);
								else return [createTextVNode(toDisplayString(ch.title), 1)];
							}),
							_: 2
						}, _parent));
						_push(`</li>`);
					});
					_push(`<!--]-->`);
					if (chaptersOf(s.key).length > 3) _push(`<li class="pl-7 text-xs text-slate-400">还有 ${ssrInterpolate(chaptersOf(s.key).length - 3)} 章…</li>`);
					else _push(`<!---->`);
					if (!chaptersOf(s.key).length) _push(`<li class="text-xs text-slate-400">章节整理中</li>`);
					else _push(`<!---->`);
					_push(`</ol><div class="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700">`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: `/series/${s.key}`,
						class: "flex items-center gap-1 text-xs text-slate-500 hover:text-primary-brand dark:text-slate-400"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(unref(Layers), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
								_push(`系列详情`);
							} else return [createVNode(unref(Layers), { class: "h-3.5 w-3.5" }), createTextVNode("系列详情")];
						}),
						_: 2
					}, _parent));
					if (chaptersOf(s.key).length) _push(ssrRenderComponent(_component_NuxtLink, {
						to: `/posts/${(chaptersOf(s.key)[0].path || "").replace(/^\//, "")}`,
						class: "inline-flex items-center gap-1 rounded-lg bg-primary-brand px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(ssrRenderComponent(unref(BookMarked), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
								_push(`开始第 1 章`);
								_push(ssrRenderComponent(unref(ArrowRight), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
							} else return [
								createVNode(unref(BookMarked), { class: "h-3.5 w-3.5" }),
								createTextVNode("开始第 1 章"),
								createVNode(unref(ArrowRight), { class: "h-3.5 w-3.5" })
							];
						}),
						_: 2
					}, _parent));
					else _push(`<!---->`);
					_push(`</div></div>`);
				});
				_push(`<!--]--></div></section>`);
			});
			_push(`<!--]--></div>`);
		};
	}
});
// pages/series/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/series/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var series_default = index_vue_vue_type_script_setup_true_lang_default;

export { series_default as default };
//# sourceMappingURL=series-BBlylmWA.mjs.map
