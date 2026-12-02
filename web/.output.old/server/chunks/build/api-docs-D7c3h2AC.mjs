import { u as useAuth, e as useSeoMeta, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { u as useFetch } from './fetch-DfWqX7lb.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, withAsyncContext, computed, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrInterpolate, ssrRenderClass, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { Server, Send, Play } from 'lucide-vue-next';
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
import './asyncData-C3K3iEdr.mjs';
import '@vue/shared';
import 'fnv1a-64';
import 'object-identity';

// pages/api-docs.vue?vue&type=script&setup=true&lang.ts
var api_docs_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "api-docs",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const config = useRuntimeConfig();
		useAuth();
		const { data: spec, error: specError } = ([__temp, __restore] = withAsyncContext(() => useFetch("/openapi.json", {
			baseURL: config.public.apiBase,
			server: false
		}, "$Fcm5dCcUi8")), __temp = await __temp, __restore(), __temp);
		const METHOD_COLORS = {
			get: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
			post: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
			put: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
			patch: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
			delete: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
		};
		const groups = computed(() => {
			if (!spec.value?.paths) return [];
			const map = /* @__PURE__ */ new Map();
			for (const [path, methods] of Object.entries(spec.value.paths)) for (const method of Object.keys(methods)) {
				if (![
					"get",
					"post",
					"put",
					"patch",
					"delete"
				].includes(method)) continue;
				const op = methods[method];
				const tag = op.tags?.[0] || "other";
				if (!map.has(tag)) map.set(tag, []);
				map.get(tag).push({
					path,
					method,
					summary: op.summary || "",
					operationId: op.operationId || ""
				});
			}
			return [...map.entries()].map(([tag, ops]) => ({
				tag,
				ops
			}));
		});
		const keyword = ref("");
		const filteredGroups = computed(() => {
			const k = keyword.value.trim().toLowerCase();
			if (!k) return groups.value;
			return groups.value.map((g) => ({
				tag: g.tag,
				ops: g.ops.filter((o) => `${o.path} ${o.summary}`.toLowerCase().includes(k))
			})).filter((g) => g.ops.length);
		});
		const trying = ref(null);
		const tryResult = ref(null);
		useSeoMeta({
			title: "API 文档 | 虞先森的技术站",
			description: "本站后端（FastAPI）的 OpenAPI 接口文档，登录后可在线调试 GET 接口。"
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-5xl px-4 py-8 animate-fade-in" }, _attrs))}><header class="doc-hero mb-8 animate-fade-in-up"><div class="relative z-10"><div class="mb-3 flex items-center gap-2"><span class="doc-chip">`);
			_push(ssrRenderComponent(unref(Server), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`FastAPI</span><span class="doc-chip">OpenAPI 3.1</span></div><h1 class="mb-2 text-3xl font-bold tracking-tight">API <span class="text-primary-brand">文档</span></h1><p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300"> 本站自身的后端接口（教程与实现互相印证）。数据来自 FastAPI 自动生成的 OpenAPI 规范；登录管理员可在页内调试 GET 接口。 </p><div class="mt-4 max-w-md"><input${ssrRenderAttr("value", unref(keyword))} type="text" placeholder="搜索接口路径或说明…" class="w-full rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm outline-none backdrop-blur-sm focus:border-primary-brand dark:border-slate-600 dark:bg-slate-800/70"></div></div></header>`);
			if (unref(specError)) _push(`<div class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600"> 无法读取 OpenAPI 规范（${ssrInterpolate(unref(config).public.apiBase)}/openapi.json），请确认后端已启动。 </div>`);
			else _push(`<!---->`);
			_push(`<!--[-->`);
			ssrRenderList$2(unref(filteredGroups), (g) => {
				_push(`<section class="mb-8"><h2 class="mb-3 flex items-center gap-2 text-lg font-semibold">`);
				_push(ssrRenderComponent(unref(Send), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`${ssrInterpolate(g.tag)} <span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">${ssrInterpolate(g.ops.length)}</span></h2><div class="site-card divide-y divide-slate-100 overflow-hidden dark:divide-slate-700/60"><!--[-->`);
				ssrRenderList$2(g.ops, (op) => {
					_push(`<div class="flex flex-wrap items-center gap-3 px-4 py-3"><span class="${ssrRenderClass([METHOD_COLORS[op.method], "w-16 shrink-0 rounded px-2 py-0.5 text-center font-mono text-[11px] font-bold uppercase"])}">${ssrInterpolate(op.method)}</span><code class="min-w-0 flex-1 truncate font-mono text-sm text-slate-700 dark:text-slate-200">/api${ssrInterpolate(op.path)}</code><span class="hidden text-xs text-slate-400 sm:block">${ssrInterpolate(op.summary)}</span>`);
					if (op.method === "get" && !op.path.includes("{")) {
						_push(`<button class="flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-500 transition-colors hover:border-primary-brand hover:text-primary-brand disabled:opacity-50 dark:border-slate-600 dark:text-slate-400"${ssrIncludeBooleanAttr(unref(trying) === op.method + op.path) ? " disabled" : ""}>`);
						_push(ssrRenderComponent(unref(Play), { class: "h-3 w-3" }, null, _parent));
						_push(`${ssrInterpolate(unref(trying) === op.method + op.path ? "请求中…" : "调试")}</button>`);
					} else _push(`<!---->`);
					_push(`</div>`);
				});
				_push(`<!--]--></div></section>`);
			});
			_push(`<!--]-->`);
			if (unref(tryResult)) _push(`<div class="site-card mb-8 overflow-hidden p-0"><div class="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-700"><span class="font-mono text-xs">${ssrInterpolate(unref(tryResult).key)}</span><span class="${ssrRenderClass([unref(tryResult).status === "200 OK" ? "text-emerald-500" : "text-red-500", "text-xs"])}">${ssrInterpolate(unref(tryResult).status)}</span></div><pre class="max-h-80 overflow-auto bg-slate-50 p-4 font-mono text-xs leading-relaxed dark:bg-slate-800">${ssrInterpolate(unref(tryResult).body)}</pre></div>`);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// pages/api-docs.vue
var _sfc_setup = api_docs_vue_vue_type_script_setup_true_lang_default.setup;
api_docs_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/api-docs.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var api_docs_default = api_docs_vue_vue_type_script_setup_true_lang_default;

export { api_docs_default as default };
//# sourceMappingURL=api-docs-D7c3h2AC.mjs.map
