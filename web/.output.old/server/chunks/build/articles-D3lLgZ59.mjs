import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { u as useAuth, a as useRouter } from '../virtual/entry.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { q as queryCollection } from './client-B88x1zYE.mjs';
import { C as CATEGORIES } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, ref, watch, computed, withAsyncContext, mergeProps, unref, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderClass, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual } from 'vue/server-renderer';
import { RefreshCw, Plus, Search, Star, Pin, Pencil, Trash2 } from 'lucide-vue-next';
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

// pages/admin/articles.vue?vue&type=script&setup=true&lang.ts
var articles_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "articles",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { authFetch } = useAuth();
		useRouter();
		const activeTab = ref("online");
		const keyword = ref("");
		const filterCategory = ref("");
		const filterStatus = ref("");
		const page = ref(1);
		const pageSize = ref(20);
		const total = ref(0);
		const items = ref([]);
		const loading = ref(false);
		const selected = ref(/* @__PURE__ */ new Set());
		let searchTimer = null;
		watch([
			keyword,
			filterCategory,
			filterStatus
		], () => {
			if (searchTimer) clearTimeout(searchTimer);
			searchTimer = setTimeout(() => {
				page.value = 1;
				load();
			}, 300);
		});
		const load = async () => {
			loading.value = true;
			try {
				const res = await authFetch("/api/admin/posts", {
					method: "GET",
					query: {
						page: page.value,
						size: pageSize.value,
						q: keyword.value,
						category: filterCategory.value,
						status: filterStatus.value
					}
				});
				total.value = res.total;
				items.value = res.items;
				selected.value = /* @__PURE__ */ new Set();
			} catch (err) {
				console.error("加载在线文章失败", err);
			} finally {
				loading.value = false;
			}
		};
		const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)));
		const allChecked = computed(() => items.value.length > 0 && items.value.every((i) => selected.value.has(i.id)));
		const busy = ref(false);
		const flash = ref("");
		const { data: contentDocs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("admin-content-list", () => queryCollection("content").select("title", "description", "category", "date", "path").order("date", "DESC").all())), __temp = await __temp, __restore(), __temp);
		const { data: overridesResp } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("admin-overrides", () => authFetch("/api/admin/articles", { method: "GET" }), { server: false })), __temp = await __temp, __restore(), __temp);
		const overrideMap = computed(() => {
			const map = /* @__PURE__ */ new Map();
			const resp = overridesResp.value;
			for (const row of resp || []) map.set(row.slug, row);
			return map;
		});
		const repoKeyword = ref("");
		const repoRows = computed(() => {
			const list = (contentDocs.value || []).map((d) => {
				const slug = (d.path || "").replace(/^\//, "");
				const ov = overrideMap.value.get(slug);
				return {
					slug,
					title: d.title,
					category: d.category,
					date: d.date,
					status: ov?.status || "published",
					featured: ov?.featured || false,
					pinned: ov?.pinned || false,
					summary: ov?.summary || ""
				};
			});
			if (!repoKeyword.value) return list;
			const kw = repoKeyword.value.toLowerCase();
			return list.filter((r) => r.title.toLowerCase().includes(kw) || r.slug.includes(kw));
		});
		const savingSlug = ref(null);
		const savedSlug = ref(null);
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><div class="mb-4 flex items-center justify-between"><h1 class="text-xl font-semibold">文章管理</h1><div class="flex items-center gap-2">`);
			if (unref(flash)) _push(`<span class="rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">${ssrInterpolate(unref(flash))}</span>`);
			else _push(`<!---->`);
			_push(`<button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-600">`);
			_push(ssrRenderComponent(unref(RefreshCw), { class: "inline h-3.5 w-3.5" }, null, _parent));
			_push(` 刷新</button><button class="cursor-pointer rounded-lg bg-primary-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-brand-dark">`);
			_push(ssrRenderComponent(unref(Plus), { class: "inline h-3.5 w-3.5" }, null, _parent));
			_push(` 新增文章</button></div></div><div class="mb-4 flex gap-2"><!--[-->`);
			ssrRenderList$2([{
				k: "online",
				label: `在线文章（${unref(total)}）`
			}, {
				k: "repo",
				label: "仓库文章"
			}], (t) => {
				_push(`<button class="${ssrRenderClass([unref(activeTab) === t.k ? "bg-primary-brand text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300", "cursor-pointer rounded-lg px-4 py-2 text-sm font-medium"])}">${ssrInterpolate(t.label)}</button>`);
			});
			_push(`<!--]--></div>`);
			if (unref(activeTab) === "online") {
				_push(`<div><div class="mb-3 flex flex-wrap items-center gap-2"><div class="relative">`);
				_push(ssrRenderComponent(unref(Search), { class: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }, null, _parent));
				_push(`<input${ssrRenderAttr("value", unref(keyword))} type="text" placeholder="搜索标题或 slug" class="w-56 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-primary-brand dark:border-slate-600 dark:bg-slate-800"></div><select class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(filterCategory)) ? ssrLooseContain(unref(filterCategory), "") : ssrLooseEqual(unref(filterCategory), "")) ? " selected" : ""}>全部分类</option><!--[-->`);
				ssrRenderList$2("CATEGORIES" in _ctx ? _ctx.CATEGORIES : unref(CATEGORIES), (c) => {
					_push(`<option${ssrRenderAttr("value", c.key)}${ssrIncludeBooleanAttr(Array.isArray(unref(filterCategory)) ? ssrLooseContain(unref(filterCategory), c.key) : ssrLooseEqual(unref(filterCategory), c.key)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
				});
				_push(`<!--]--></select><select class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"><option value=""${ssrIncludeBooleanAttr(Array.isArray(unref(filterStatus)) ? ssrLooseContain(unref(filterStatus), "") : ssrLooseEqual(unref(filterStatus), "")) ? " selected" : ""}>全部状态</option><option value="published"${ssrIncludeBooleanAttr(Array.isArray(unref(filterStatus)) ? ssrLooseContain(unref(filterStatus), "published") : ssrLooseEqual(unref(filterStatus), "published")) ? " selected" : ""}>已发布</option><option value="draft"${ssrIncludeBooleanAttr(Array.isArray(unref(filterStatus)) ? ssrLooseContain(unref(filterStatus), "draft") : ssrLooseEqual(unref(filterStatus), "draft")) ? " selected" : ""}>草稿</option></select><select class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"><option${ssrRenderAttr("value", 10)}${ssrIncludeBooleanAttr(Array.isArray(unref(pageSize)) ? ssrLooseContain(unref(pageSize), 10) : ssrLooseEqual(unref(pageSize), 10)) ? " selected" : ""}>10 条/页</option><option${ssrRenderAttr("value", 20)}${ssrIncludeBooleanAttr(Array.isArray(unref(pageSize)) ? ssrLooseContain(unref(pageSize), 20) : ssrLooseEqual(unref(pageSize), 20)) ? " selected" : ""}>20 条/页</option><option${ssrRenderAttr("value", 50)}${ssrIncludeBooleanAttr(Array.isArray(unref(pageSize)) ? ssrLooseContain(unref(pageSize), 50) : ssrLooseEqual(unref(pageSize), 50)) ? " selected" : ""}>50 条/页</option></select></div>`);
				if (unref(selected).size) _push(`<div class="mb-3 flex items-center gap-2 rounded-lg border border-primary-brand/30 bg-primary-brand/5 px-4 py-2 text-sm"><span class="text-slate-600 dark:text-slate-300">已选 ${ssrInterpolate(unref(selected).size)} 篇：</span><button class="rounded-md bg-emerald-500 px-3 py-1 text-xs text-white disabled:opacity-50"${ssrIncludeBooleanAttr(unref(busy)) ? " disabled" : ""}>发布</button><button class="rounded-md bg-slate-500 px-3 py-1 text-xs text-white disabled:opacity-50"${ssrIncludeBooleanAttr(unref(busy)) ? " disabled" : ""}>转草稿</button><button class="rounded-md bg-amber-500 px-3 py-1 text-xs text-white disabled:opacity-50"${ssrIncludeBooleanAttr(unref(busy)) ? " disabled" : ""}>设为精选</button><button class="rounded-md bg-rose-500 px-3 py-1 text-xs text-white disabled:opacity-50">删除</button></div>`);
				else _push(`<!---->`);
				_push(`<div class="site-card overflow-x-auto"><table class="w-full text-sm"><thead><tr class="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"><th class="px-3 py-3"><input type="checkbox"${ssrIncludeBooleanAttr(unref(allChecked)) ? " checked" : ""}></th><th class="px-4 py-3">文章</th><th class="px-3 py-3">状态</th><th class="px-2 py-3 text-center">精选</th><th class="px-2 py-3 text-center">置顶</th><th class="px-3 py-3">浏览</th><th class="px-3 py-3">更新时间</th><th class="px-3 py-3">操作</th></tr></thead>`);
				if (!unref(loading)) {
					_push(`<tbody><!--[-->`);
					ssrRenderList$2(unref(items), (row) => {
						_push(`<tr class="border-b border-slate-100 last:border-0 dark:border-slate-700/50"><td class="px-3 py-3"><input type="checkbox"${ssrIncludeBooleanAttr(unref(selected).has(row.id)) ? " checked" : ""}></td><td class="px-4 py-3">`);
						_push(ssrRenderComponent(_component_NuxtLink, {
							to: `/posts/${row.slug}`,
							target: "_blank",
							class: "font-medium hover:text-primary-brand"
						}, {
							default: withCtx((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${ssrInterpolate(row.title)}`);
								else return [createTextVNode(toDisplayString(row.title), 1)];
							}),
							_: 2
						}, _parent));
						_push(`<span class="block font-mono text-xs text-slate-400">${ssrInterpolate(row.category)} · ${ssrInterpolate(row.slug)}</span></td><td class="px-3 py-3"><button class="${ssrRenderClass([row.status === "published" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400", "cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium"])}">${ssrInterpolate(row.status === "published" ? "已发布" : "草稿")}</button></td><td class="px-2 py-3 text-center"><button class="${ssrRenderClass([row.featured ? "text-amber-500" : "text-slate-300 dark:text-slate-600", "cursor-pointer rounded-md p-1.5"])}">`);
						_push(ssrRenderComponent(unref(Star), {
							class: "h-4 w-4",
							fill: row.featured ? "currentColor" : "none"
						}, null, _parent));
						_push(`</button></td><td class="px-2 py-3 text-center"><button class="${ssrRenderClass([row.pinned ? "text-primary-brand" : "text-slate-300 dark:text-slate-600", "cursor-pointer rounded-md p-1.5"])}">`);
						_push(ssrRenderComponent(unref(Pin), {
							class: "h-4 w-4",
							fill: row.pinned ? "currentColor" : "none"
						}, null, _parent));
						_push(`</button></td><td class="px-3 py-3 text-slate-500">${ssrInterpolate(row.viewCount)}</td><td class="px-3 py-3 text-xs text-slate-400">${ssrInterpolate(row.updatedAt?.slice(0, 16).replace("T", " "))}</td><td class="px-3 py-3"><div class="flex items-center gap-1.5"><button class="cursor-pointer rounded-md border border-slate-300 p-1.5 hover:border-primary-brand hover:text-primary-brand dark:border-slate-600" title="编辑">`);
						_push(ssrRenderComponent(unref(Pencil), { class: "h-3.5 w-3.5" }, null, _parent));
						_push(`</button><button class="cursor-pointer rounded-md border border-slate-300 p-1.5 text-rose-500 hover:border-rose-400 dark:border-slate-600" title="删除">`);
						_push(ssrRenderComponent(unref(Trash2), { class: "h-3.5 w-3.5" }, null, _parent));
						_push(`</button></div></td></tr>`);
					});
					_push(`<!--]-->`);
					if (!unref(items).length) _push(`<tr><td colspan="8" class="px-4 py-10 text-center text-sm text-slate-400">还没有在线文章，点右上角「新增文章」写第一篇</td></tr>`);
					else _push(`<!---->`);
					_push(`</tbody>`);
				} else _push(`<!---->`);
				_push(`</table>`);
				if (unref(loading)) _push(`<div class="py-10 text-center text-sm text-slate-400">加载中…</div>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (unref(totalPages) > 1) _push(`<div class="mt-3 flex items-center justify-between text-sm text-slate-500"><span>共 ${ssrInterpolate(unref(total))} 篇 · 第 ${ssrInterpolate(unref(page))}/${ssrInterpolate(unref(totalPages))} 页</span><div class="flex gap-1.5"><button class="cursor-pointer rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(page) <= 1) ? " disabled" : ""}>上一页</button><button class="cursor-pointer rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(page) >= unref(totalPages)) ? " disabled" : ""}>下一页</button></div></div>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else {
				_push(`<div><div class="mb-4 flex items-center justify-between"><p class="text-xs text-slate-400">共 ${ssrInterpolate(unref(repoRows).length)} 篇 · 修改展示细节存于数据库覆盖表，不改动 Markdown 源文件；草稿状态前台不展示</p><div class="relative">`);
				_push(ssrRenderComponent(unref(Search), { class: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }, null, _parent));
				_push(`<input${ssrRenderAttr("value", unref(repoKeyword))} type="text" placeholder="搜索标题或路径" class="w-56 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-primary-brand dark:border-slate-600 dark:bg-slate-800"></div></div><div class="site-card overflow-hidden"><table class="w-full text-sm"><thead><tr class="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"><th class="px-4 py-3">文章</th><th class="px-3 py-3">状态</th><th class="px-2 py-3">精选</th><th class="px-2 py-3">置顶</th><th class="px-3 py-3">操作</th></tr></thead><tbody><!--[-->`);
				ssrRenderList$2(unref(repoRows), (row) => {
					_push(`<tr class="border-b border-slate-100 last:border-0 dark:border-slate-700/50"><td class="px-4 py-3">`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: `/posts/${row.slug}`,
						target: "_blank",
						class: "font-medium hover:text-primary-brand"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${ssrInterpolate(row.title)}`);
							else return [createTextVNode(toDisplayString(row.title), 1)];
						}),
						_: 2
					}, _parent));
					_push(`<span class="block font-mono text-xs text-slate-400">${ssrInterpolate(row.category)} · ${ssrInterpolate(row.slug)}</span><input${ssrRenderAttr("value", row.summary)} type="text" placeholder="自定义摘要（可选）" class="mt-1.5 w-full rounded-md border border-slate-200 bg-transparent px-2 py-1 text-xs outline-none focus:border-primary-brand dark:border-slate-600"></td><td class="px-3 py-3"><select class="cursor-pointer rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-xs dark:border-slate-600"><option value="published"${ssrIncludeBooleanAttr(Array.isArray(row.status) ? ssrLooseContain(row.status, "published") : ssrLooseEqual(row.status, "published")) ? " selected" : ""}>已发布</option><option value="draft"${ssrIncludeBooleanAttr(Array.isArray(row.status) ? ssrLooseContain(row.status, "draft") : ssrLooseEqual(row.status, "draft")) ? " selected" : ""}>草稿</option></select></td><td class="px-2 py-3 text-center"><button class="${ssrRenderClass([row.featured ? "text-amber-500" : "text-slate-300 dark:text-slate-600", "cursor-pointer rounded-md p-1.5"])}">`);
					_push(ssrRenderComponent(unref(Star), {
						class: "h-4 w-4",
						fill: row.featured ? "currentColor" : "none"
					}, null, _parent));
					_push(`</button></td><td class="px-2 py-3 text-center"><button class="${ssrRenderClass([row.pinned ? "text-primary-brand" : "text-slate-300 dark:text-slate-600", "cursor-pointer rounded-md p-1.5"])}">`);
					_push(ssrRenderComponent(unref(Pin), {
						class: "h-4 w-4",
						fill: row.pinned ? "currentColor" : "none"
					}, null, _parent));
					_push(`</button></td><td class="px-3 py-3"><button class="cursor-pointer rounded-lg bg-primary-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"${ssrIncludeBooleanAttr(unref(savingSlug) === row.slug) ? " disabled" : ""}>${ssrInterpolate(unref(savingSlug) === row.slug ? "保存中" : unref(savedSlug) === row.slug ? "已保存" : "保存")}</button></td></tr>`);
				});
				_push(`<!--]--></tbody></table></div></div>`);
			}
			_push(`</div>`);
		};
	}
});
// pages/admin/articles.vue
var _sfc_setup = articles_vue_vue_type_script_setup_true_lang_default.setup;
articles_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/articles.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var articles_default = articles_vue_vue_type_script_setup_true_lang_default;

export { articles_default as default };
//# sourceMappingURL=articles-D3lLgZ59.mjs.map
