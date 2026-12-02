import { u as useAuth } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, ref, withAsyncContext, computed, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderClass, ssrIncludeBooleanAttr, ssrRenderComponent } from 'vue/server-renderer';
import { LogOut, ShieldCheck, ShieldBan } from 'lucide-vue-next';
import 'nostics';
import 'nostics/formatters/ansi';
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
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'vue-router';
import 'unhead/utils';

// pages/admin/users.vue?vue&type=script&setup=true&lang.ts
var size = 20;
var users_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "users",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { authFetch, user: me } = useAuth();
		const items = ref([]);
		const total = ref(0);
		const page = ref(1);
		const loading = ref(false);
		const load = async () => {
			loading.value = true;
			try {
				const data = await authFetch(`/api/admin/users?page=${page.value}&size=${size}`);
				items.value = data.items;
				total.value = data.total;
			} catch (err) {
				console.error("读取用户列表失败", err);
			} finally {
				loading.value = false;
			}
		};
		[__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
		const totalPages = computed(() => Math.max(Math.ceil(total.value / size), 1));
		const kickedId = ref(null);
		const fmtDate = (iso) => iso ? iso.slice(0, 10) : "-";
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><h1 class="mb-4 text-xl font-semibold">用户管理</h1><p class="mb-4 text-xs text-slate-400">共 ${ssrInterpolate(unref(total))} 个用户 · 踢下线通过递增 token 版本号实现，所有旧凭证立即失效</p><div class="site-card overflow-hidden"><table class="w-full text-sm"><thead><tr class="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"><th class="px-4 py-3">用户</th><th class="px-3 py-3">角色</th><th class="px-3 py-3">状态</th><th class="px-3 py-3">注册时间</th><th class="px-3 py-3">操作</th></tr></thead><tbody>`);
			if (unref(loading)) _push(`<tr><td colspan="5" class="px-4 py-8 text-center text-slate-400">加载中…</td></tr>`);
			else {
				_push(`<!--[-->`);
				ssrRenderList$2(unref(items), (row) => {
					_push(`<tr class="border-b border-slate-100 last:border-0 dark:border-slate-700/50"><td class="px-4 py-3"><span class="font-medium">${ssrInterpolate(row.nickname)}</span><span class="block text-xs text-slate-400">${ssrInterpolate(row.username ? `管理员账号 ${row.username}` : row.phone ? `手机 ${row.phone}` : `ID ${row.id}`)}</span></td><td class="px-3 py-3"><span class="${ssrRenderClass([row.role === "admin" ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300", "rounded-full px-2 py-0.5 text-xs font-medium"])}">${ssrInterpolate(row.role === "admin" ? "管理员" : "用户")}</span></td><td class="px-3 py-3">`);
					if (row.is_banned) _push(`<span class="rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-500 dark:bg-red-900/30">已封禁</span>`);
					else _push(`<span class="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">正常</span>`);
					_push(`</td><td class="px-3 py-3 text-xs text-slate-400">${ssrInterpolate(fmtDate(row.created_at))}</td><td class="px-3 py-3"><div class="flex gap-2">`);
					if (row.id !== unref(me)?.id) {
						_push(`<button class="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs hover:border-amber-400 hover:text-amber-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(kickedId) === row.id) ? " disabled" : ""}>`);
						_push(ssrRenderComponent(unref(LogOut), { class: "h-3.5 w-3.5" }, null, _parent));
						_push(`${ssrInterpolate(unref(kickedId) === row.id ? "已踢下线" : "踢下线")}</button>`);
					} else _push(`<!---->`);
					if (row.id !== unref(me)?.id) {
						_push(`<button class="${ssrRenderClass([row.is_banned ? "border-emerald-300 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-700 dark:hover:bg-emerald-900/30" : "border-red-200 text-red-500 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/30", "flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs"])}">`);
						if (row.is_banned) _push(ssrRenderComponent(unref(ShieldCheck), { class: "h-3.5 w-3.5" }, null, _parent));
						else _push(ssrRenderComponent(unref(ShieldBan), { class: "h-3.5 w-3.5" }, null, _parent));
						_push(` ${ssrInterpolate(row.is_banned ? "解封" : "封禁")}</button>`);
					} else _push(`<!---->`);
					_push(`</div></td></tr>`);
				});
				_push(`<!--]-->`);
			}
			_push(`</tbody></table></div>`);
			if (unref(totalPages) > 1) _push(`<div class="mt-4 flex items-center justify-center gap-2"><button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(page) <= 1) ? " disabled" : ""}>上一页</button><span class="text-sm text-slate-500">${ssrInterpolate(unref(page))} / ${ssrInterpolate(unref(totalPages))}</span><button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(page) >= unref(totalPages)) ? " disabled" : ""}>下一页</button></div>`);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// pages/admin/users.vue
var _sfc_setup = users_vue_vue_type_script_setup_true_lang_default.setup;
users_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/users.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var users_default = users_vue_vue_type_script_setup_true_lang_default;

export { users_default as default };
//# sourceMappingURL=users-DdlYZGOM.mjs.map
