import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { u as useAuth } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, ref, watch, computed, mergeProps, unref, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrInterpolate, ssrRenderClass, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { Search, Loader2, Trash2 } from 'lucide-vue-next';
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

// pages/admin/comments.vue?vue&type=script&setup=true&lang.ts
var size = 20;
var comments_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "comments",
	__ssrInlineRender: true,
	setup(__props) {
		const { authFetch } = useAuth();
		const items = ref([]);
		const total = ref(0);
		const page = ref(1);
		const q = ref("");
		const slugFilter = ref("");
		const loading = ref(false);
		const deleting = ref(null);
		const load = async () => {
			loading.value = true;
			try {
				const res = await authFetch(`/api/admin/comments?page=${page.value}&size=${size}&q=${encodeURIComponent(q.value)}&slug=${encodeURIComponent(slugFilter.value)}`);
				items.value = res.items;
				total.value = res.total;
			} catch (err) {
				console.error("评论列表加载失败", err);
			} finally {
				loading.value = false;
			}
		};
		watch([page, slugFilter], load);
		let searchTimer = null;
		watch(q, () => {
			if (searchTimer) clearTimeout(searchTimer);
			searchTimer = setTimeout(() => {
				page.value = 1;
				load();
			}, 300);
		});
		const totalPages = computed(() => Math.max(1, Math.ceil(total.value / size)));
		const fmtTime = (iso) => new Date(iso).toLocaleString("zh-CN", { hour12: false });
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><h1 class="mb-6 text-xl font-semibold">评论管理</h1><div class="site-card mb-4 flex flex-wrap items-center gap-3 p-4"><div class="relative min-w-56 flex-1">`);
			_push(ssrRenderComponent(unref(Search), { class: "absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" }, null, _parent));
			_push(`<input${ssrRenderAttr("value", unref(q))} type="text" placeholder="搜索评论内容…" class="w-full rounded-lg border border-slate-300 bg-transparent py-2 pl-8 pr-3 text-sm outline-none focus:border-primary-brand dark:border-slate-600"></div><input${ssrRenderAttr("value", unref(slugFilter))} type="text" placeholder="按文章 slug 过滤（如 guestbook）" class="w-64 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><span class="text-xs text-slate-400">共 ${ssrInterpolate(unref(total))} 条</span></div>`);
			if (unref(loading)) {
				_push(`<div class="py-12 text-center text-slate-400">`);
				_push(ssrRenderComponent(unref(Loader2), { class: "mx-auto h-6 w-6 animate-spin" }, null, _parent));
				_push(`</div>`);
			} else if (!unref(items).length) _push(`<div class="site-card p-12 text-center text-sm text-slate-400">没有符合条件的评论</div>`);
			else {
				_push(`<ul class="space-y-2"><!--[-->`);
				ssrRenderList$2(unref(items), (c) => {
					_push(`<li class="${ssrRenderClass([c.isDeleted ? "opacity-50" : "", "site-card flex flex-wrap items-start gap-3 p-4"])}"><div class="min-w-0 flex-1"><div class="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-400"><span class="font-medium text-slate-600 dark:text-slate-300">${ssrInterpolate(c.user.nickname)}</span>`);
					if (c.parentId) _push(`<span class="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-700">回复 #${ssrInterpolate(c.parentId)}</span>`);
					else _push(`<!---->`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: `/posts/${c.slug}`,
						class: "text-primary-brand hover:underline"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${ssrInterpolate(c.slug)}`);
							else return [createTextVNode(toDisplayString(c.slug), 1)];
						}),
						_: 2
					}, _parent));
					_push(`<span>${ssrInterpolate(fmtTime(c.createdAt))}</span>`);
					if (c.isDeleted) _push(`<span class="rounded bg-rose-100 px-1.5 py-0.5 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">已删除</span>`);
					else _push(`<!---->`);
					_push(`</div><p class="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">${ssrInterpolate(c.content)}</p></div><button class="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-rose-300 hover:text-rose-500 disabled:opacity-50 dark:border-slate-600"${ssrIncludeBooleanAttr(c.isDeleted || unref(deleting) === c.id) ? " disabled" : ""}>`);
					_push(ssrRenderComponent(unref(Trash2), { class: "h-3.5 w-3.5" }, null, _parent));
					_push(`删除</button></li>`);
				});
				_push(`<!--]--></ul>`);
			}
			if (unref(totalPages) > 1) _push(`<div class="mt-4 flex items-center justify-center gap-3 text-sm"><button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs disabled:opacity-40 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(page) <= 1) ? " disabled" : ""}>上一页</button><span class="text-xs text-slate-400">${ssrInterpolate(unref(page))} / ${ssrInterpolate(unref(totalPages))}</span><button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs disabled:opacity-40 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(page) >= unref(totalPages)) ? " disabled" : ""}>下一页</button></div>`);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// pages/admin/comments.vue
var _sfc_setup = comments_vue_vue_type_script_setup_true_lang_default.setup;
comments_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/comments.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var comments_default = comments_vue_vue_type_script_setup_true_lang_default;

export { comments_default as default };
//# sourceMappingURL=comments-DNX4OIlm.mjs.map
