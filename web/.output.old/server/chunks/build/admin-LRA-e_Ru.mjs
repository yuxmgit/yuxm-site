import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { u as useAuth } from '../virtual/entry.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, withAsyncContext, computed, mergeProps, unref, createVNode, resolveDynamicComponent, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderVNode, ssrRenderComponent, ssrRenderStyle } from 'vue/server-renderer';
import { Eye, Users, MessageSquare, Heart, BookOpen, Newspaper, BarChart, Flame, TriangleAlert } from 'lucide-vue-next';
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

// pages/admin/index.vue?vue&type=script&setup=true&lang.ts
var index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "index",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { authFetch } = useAuth();
		const { data: overview, pending } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("admin-dashboard", () => authFetch("/api/admin/analytics/overview"), { server: false })), __temp = await __temp, __restore(), __temp);
		const { data: daily } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("admin-daily", () => authFetch("/api/admin/analytics/daily?days=14"), { server: false })), __temp = await __temp, __restore(), __temp);
		const { data: top } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("admin-top", () => authFetch("/api/admin/analytics/top?limit=10"), { server: false })), __temp = await __temp, __restore(), __temp);
		const { data: hot } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("admin-hot-search", () => authFetch("/api/admin/analytics/hot-search?limit=12"), { server: false })), __temp = await __temp, __restore(), __temp);
		const { data: health } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("admin-content-health", () => authFetch("/api/admin/content-health"), { server: false })), __temp = await __temp, __restore(), __temp);
		const cards = computed(() => [
			{
				label: "总阅读量",
				value: overview.value?.total_views ?? "-",
				icon: Eye,
				color: "#2563EB"
			},
			{
				label: "注册用户",
				value: overview.value?.total_users ?? "-",
				icon: Users,
				color: "#10B981"
			},
			{
				label: "评论数",
				value: overview.value?.total_comments ?? "-",
				icon: MessageSquare,
				color: "#8B5CF6"
			},
			{
				label: "点赞数",
				value: overview.value?.total_likes ?? "-",
				icon: Heart,
				color: "#EF4444"
			},
			{
				label: "在线文章",
				value: overview.value?.total_articles ?? "-",
				icon: BookOpen,
				color: "#F59E0B"
			},
			{
				label: "邮件订阅",
				value: overview.value?.subscribers ?? "-",
				icon: Newspaper,
				color: "#0EA5E9"
			}
		]);
		const maxPv = computed(() => Math.max(1, ...(daily.value || []).map((d) => d.pv)));
		const maxTopViews = computed(() => Math.max(1, ...(top.value || []).map((d) => d.views)));
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><h1 class="mb-6 text-xl font-semibold">数据看板</h1>`);
			if (unref(pending)) _push(`<div class="text-sm text-slate-400">加载中…</div>`);
			else {
				_push(`<!--[--><div class="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6"><!--[-->`);
				ssrRenderList$2(unref(cards), (s) => {
					_push(`<div class="site-card p-4"><div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">${ssrInterpolate(s.label)}</span>`);
					ssrRenderVNode(_push, createVNode(resolveDynamicComponent(s.icon), {
						class: "h-4 w-4",
						style: { color: s.color }
					}, null), _parent);
					_push(`</div><p class="mt-1.5 text-2xl font-bold">${ssrInterpolate(s.value)}</p></div>`);
				});
				_push(`<!--]--></div><div class="grid grid-cols-1 gap-4 xl:grid-cols-2"><div class="site-card p-5"><h2 class="mb-4 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(BarChart), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`近 14 天 PV / UV <span class="ml-auto flex items-center gap-3 text-[11px] font-normal text-slate-400"><span class="flex items-center gap-1"><i class="h-2 w-2 rounded-sm bg-primary-brand"></i>PV</span><span class="flex items-center gap-1"><i class="h-2 w-2 rounded-sm bg-cyan-400"></i>UV</span></span></h2>`);
				if (unref(daily)?.length) {
					_push(`<div class="flex h-40 items-end gap-1.5"><!--[-->`);
					ssrRenderList$2(unref(daily), (d) => {
						_push(`<div class="group relative flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5"><div class="flex w-full items-end justify-center gap-0.5"><div class="w-1/3 rounded-t bg-primary-brand transition-all" style="${ssrRenderStyle({ height: `${Math.max(d.pv / unref(maxPv) * 110, 2)}px` })}"></div><div class="w-1/3 rounded-t bg-cyan-400 transition-all" style="${ssrRenderStyle({ height: `${Math.max(d.uv / unref(maxPv) * 110, 2)}px` })}"></div></div><span class="w-full truncate text-center text-[9px] text-slate-400">${ssrInterpolate(d.date.slice(5))}</span><span class="pointer-events-none absolute -top-8 z-10 hidden whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-[10px] text-white group-hover:block dark:bg-slate-600">${ssrInterpolate(d.date)} · PV ${ssrInterpolate(d.pv)} · UV ${ssrInterpolate(d.uv)}</span></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<p class="text-sm text-slate-400">暂无访问数据（访问几篇文章后再来看）</p>`);
				_push(`</div><div class="site-card p-5"><h2 class="mb-4 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Eye), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`阅读数 Top 10</h2>`);
				if (unref(top)?.length) {
					_push(`<div class="space-y-2"><!--[-->`);
					ssrRenderList$2(unref(top), (item) => {
						_push(`<div class="flex items-center gap-3">`);
						_push(ssrRenderComponent(_component_NuxtLink, {
							to: `/posts/${item.slug}`,
							class: "w-52 shrink-0 truncate font-mono text-xs text-slate-500 hover:text-primary-brand"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(item.slug)}`);
								else return [createTextVNode(toDisplayString(item.slug), 1)];
							}),
							_: 2
						}, _parent));
						_push(`<div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full bg-primary-brand" style="${ssrRenderStyle({ width: `${Math.max(item.views / unref(maxTopViews) * 100, 4)}%` })}"></div></div><span class="w-12 shrink-0 text-right text-xs text-slate-400">${ssrInterpolate(item.views)}</span></div>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<p class="text-sm text-slate-400">暂无阅读数据</p>`);
				_push(`</div><div class="site-card p-5"><h2 class="mb-4 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Flame), { class: "h-4 w-4 text-orange-500" }, null, _parent));
				_push(`搜索热词榜</h2>`);
				if (unref(hot)?.length) {
					_push(`<div class="flex flex-wrap gap-2"><!--[-->`);
					ssrRenderList$2(unref(hot), (w) => {
						_push(`<span class="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">${ssrInterpolate(w.keyword)}<span class="ml-1 text-[10px] text-slate-400">${ssrInterpolate(w.count)}</span></span>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<p class="text-sm text-slate-400">暂无搜索记录（前台 Ctrl+K 搜索后会自动统计）</p>`);
				_push(`</div><div class="site-card p-5"><h2 class="mb-4 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(TriangleAlert), { class: "h-4 w-4 text-amber-500" }, null, _parent));
				_push(`内容健康度</h2><div class="space-y-3 text-sm"><p><span class="text-slate-500">草稿待发布：</span><span class="font-medium">${ssrInterpolate(unref(health)?.drafts ?? 0)} 篇</span></p><div><p class="mb-1.5 text-slate-500">90 天未更新：</p>`);
				if (!unref(health)?.stale_articles?.length) _push(`<p class="text-xs text-slate-400">没有久未更新的在线文章</p>`);
				else {
					_push(`<ul class="space-y-1"><!--[-->`);
					ssrRenderList$2(unref(health).stale_articles.slice(0, 5), (a) => {
						_push(`<li class="flex items-center justify-between gap-2 text-xs">`);
						_push(ssrRenderComponent(_component_NuxtLink, {
							to: `/posts/${a.slug}`,
							class: "min-w-0 flex-1 truncate text-slate-600 hover:text-primary-brand dark:text-slate-300"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(a.title || a.slug)}`);
								else return [createTextVNode(toDisplayString(a.title || a.slug), 1)];
							}),
							_: 2
						}, _parent));
						_push(`<span class="shrink-0 text-slate-400">${ssrInterpolate(a.updatedAt?.slice(0, 10))}</span></li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(`</div><div><p class="mb-1.5 text-slate-500">阅读高但 0 点赞（可能标题党/内容待改进）：</p>`);
				if (!unref(health)?.zero_like_top?.length) _push(`<p class="text-xs text-slate-400">暂无</p>`);
				else {
					_push(`<ul class="space-y-1"><!--[-->`);
					ssrRenderList$2(unref(health).zero_like_top.slice(0, 5), (a) => {
						_push(`<li class="flex items-center justify-between gap-2 text-xs">`);
						_push(ssrRenderComponent(_component_NuxtLink, {
							to: `/posts/${a.slug}`,
							class: "min-w-0 flex-1 truncate text-slate-600 hover:text-primary-brand dark:text-slate-300"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(a.slug)}`);
								else return [createTextVNode(toDisplayString(a.slug), 1)];
							}),
							_: 2
						}, _parent));
						_push(`<span class="shrink-0 text-slate-400">${ssrInterpolate(a.views)} 阅读</span></li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(`</div></div></div></div><!--]-->`);
			}
			_push(`</div>`);
		};
	}
});
// pages/admin/index.vue
var _sfc_setup = index_vue_vue_type_script_setup_true_lang_default.setup;
index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var admin_default = index_vue_vue_type_script_setup_true_lang_default;

export { admin_default as default };
//# sourceMappingURL=admin-LRA-e_Ru.mjs.map
