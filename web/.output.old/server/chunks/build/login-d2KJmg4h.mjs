import { u as useAuth, a as useRouter } from '../virtual/entry.mjs';
import { defineComponent, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrIncludeBooleanAttr, ssrInterpolate } from 'vue/server-renderer';
import { User, Lock } from 'lucide-vue-next';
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

// pages/admin/login.vue?vue&type=script&setup=true&lang.ts
var login_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "login",
	__ssrInlineRender: true,
	setup(__props) {
		useAuth();
		useRouter();
		const username = ref("");
		const password = ref("");
		const errorMsg = ref("");
		const loading = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900" }, _attrs))}><div class="w-full max-w-sm rounded-2xl bg-white p-8 shadow-md dark:bg-slate-800"><div class="mb-6 text-center"><span class="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-brand font-mono text-lg font-bold text-white">Y</span><h1 class="text-lg font-semibold">yuxm.site 管理后台</h1><p class="mt-1 text-xs text-slate-400">初始账号 yuxiangming，上线后请立即修改密码</p></div><div class="space-y-3"><div class="relative">`);
			_push(ssrRenderComponent(unref(User), { class: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }, null, _parent));
			_push(`<input${ssrRenderAttr("value", unref(username))} type="text" placeholder="用户名" class="w-full rounded-lg border border-slate-300 bg-transparent py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary-brand dark:border-slate-600"></div><div class="relative">`);
			_push(ssrRenderComponent(unref(Lock), { class: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" }, null, _parent));
			_push(`<input${ssrRenderAttr("value", unref(password))} type="password" placeholder="密码" class="w-full rounded-lg border border-slate-300 bg-transparent py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary-brand dark:border-slate-600"></div><button class="w-full cursor-pointer rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"${ssrIncludeBooleanAttr(unref(loading)) ? " disabled" : ""}>${ssrInterpolate(unref(loading) ? "登录中…" : "登录")}</button>`);
			if (unref(errorMsg)) _push(`<p class="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">${ssrInterpolate(unref(errorMsg))}</p>`);
			else _push(`<!---->`);
			_push(`</div></div></div>`);
		};
	}
});
// pages/admin/login.vue
var _sfc_setup = login_vue_vue_type_script_setup_true_lang_default.setup;
login_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/login.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var login_default = login_vue_vue_type_script_setup_true_lang_default;

export { login_default as default };
//# sourceMappingURL=login-d2KJmg4h.mjs.map
