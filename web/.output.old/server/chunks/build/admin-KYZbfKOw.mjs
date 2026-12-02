import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { b as useRoute, u as useAuth } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, computed, mergeProps, withCtx, unref, createVNode, createTextVNode, resolveDynamicComponent, openBlock, createBlock, createCommentVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderSlot, ssrRenderVNode } from 'vue/server-renderer';
import { LayoutDashboard, FileText, MessageSquare, Inbox, Settings, Users, Activity, ArrowLeft, ExternalLink } from 'lucide-vue-next';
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

// layouts/admin.vue?vue&type=script&setup=true&lang.ts
var admin_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "admin",
	__ssrInlineRender: true,
	setup(__props) {
		const route = useRoute();
		const { user} = useAuth();
		const menus = [
			{
				path: "/admin",
				label: "数据看板",
				icon: LayoutDashboard,
				exact: true
			},
			{
				path: "/admin/articles",
				label: "文章管理",
				icon: FileText,
				exact: false
			},
			{
				path: "/admin/comments",
				label: "评论管理",
				icon: MessageSquare,
				exact: false
			},
			{
				path: "/admin/mq",
				label: "消息队列",
				icon: Inbox,
				exact: false
			},
			{
				path: "/admin/settings",
				label: "站点设置",
				icon: Settings,
				exact: false
			},
			{
				path: "/admin/users",
				label: "用户管理",
				icon: Users,
				exact: false
			},
			{
				path: "/admin/system",
				label: "系统监控",
				icon: Activity,
				exact: false
			}
		];
		const isActive = (menu) => menu.exact ? route.path === menu.path : route.path.startsWith(menu.path);
		const currentTitle = computed(() => menus.find((m) => isActive(m))?.label || "管理后台");
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex min-h-screen bg-slate-50 dark:bg-slate-900" }, _attrs))}><aside class="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"><div class="relative flex h-16 items-center gap-2.5 overflow-hidden border-b border-slate-200 px-4 dark:border-slate-700"><div class="pointer-events-none absolute -left-8 -top-10 h-24 w-24 rounded-full bg-primary-brand/10 blur-2xl"></div><span class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-brand to-cyan-400 font-mono text-xs font-bold text-white shadow-sm">Y</span><span><span class="block text-sm font-semibold leading-tight">管理后台</span><span class="block text-[10px] uppercase tracking-wider text-slate-400">Content Studio</span></span></div><div class="doc-nav-title px-5 pt-5">内容管理</div><nav class="flex-1 space-y-1 p-3"><!--[-->`);
			ssrRenderList$2(menus, (menu) => {
				_push(ssrRenderComponent(_component_NuxtLink, {
					key: menu.path,
					to: menu.path,
					class: ["relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors", isActive(menu) ? "bg-primary-brand/10 font-semibold text-primary-brand dark:bg-primary-brand/15" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"]
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							if (isActive(menu)) _push(`<span class="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary-brand"${_scopeId}></span>`);
							else _push(`<!---->`);
							ssrRenderVNode(_push, createVNode(resolveDynamicComponent(menu.icon), { class: "h-4 w-4" }, null), _parent, _scopeId);
							_push(` ${ssrInterpolate(menu.label)}`);
						} else return [
							isActive(menu) ? (openBlock(), createBlock("span", {
								key: 0,
								class: "absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-primary-brand"
							})) : createCommentVNode("", true),
							(openBlock(), createBlock(resolveDynamicComponent(menu.icon), { class: "h-4 w-4" })),
							createTextVNode(" " + toDisplayString(menu.label), 1)
						];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></nav><div class="border-t border-slate-200 p-3 dark:border-slate-700">`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/",
				class: "mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(ssrRenderComponent(unref(ArrowLeft), { class: "h-4 w-4" }, null, _parent, _scopeId));
						_push(`返回前台`);
						_push(ssrRenderComponent(unref(ExternalLink), { class: "ml-auto h-3.5 w-3.5 opacity-50" }, null, _parent, _scopeId));
					} else return [
						createVNode(unref(ArrowLeft), { class: "h-4 w-4" }),
						createTextVNode("返回前台"),
						createVNode(unref(ExternalLink), { class: "ml-auto h-3.5 w-3.5 opacity-50" })
					];
				}),
				_: 1
			}, _parent));
			_push(`<div class="mb-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-700/50"><span class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary-brand to-cyan-400 text-xs font-bold text-white">${ssrInterpolate((unref(user)?.nickname || "U").slice(0, 1))}</span><span class="min-w-0 flex-1 truncate text-xs text-slate-600 dark:text-slate-300">${ssrInterpolate(unref(user)?.nickname)}</span></div><button class="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"> 退出登录 </button></div></aside><main class="min-w-0 flex-1"><div class="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/85 px-6 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/85"><div class="flex items-center gap-2 text-sm"><span class="text-slate-400">管理后台</span><span class="text-slate-300 dark:text-slate-600">/</span><span class="font-semibold">${ssrInterpolate(unref(currentTitle))}</span></div>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/series",
				class: "text-xs text-slate-500 hover:text-primary-brand dark:text-slate-400"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`前台学习路径 →`);
					else return [createTextVNode("前台学习路径 →")];
				}),
				_: 1
			}, _parent));
			_push(`</div><div class="p-6">`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</div></main></div>`);
		};
	}
});
// layouts/admin.vue
var _sfc_setup = admin_vue_vue_type_script_setup_true_lang_default.setup;
admin_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/admin.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var admin_default = admin_vue_vue_type_script_setup_true_lang_default;

export { admin_default as default };
//# sourceMappingURL=admin-KYZbfKOw.mjs.map
