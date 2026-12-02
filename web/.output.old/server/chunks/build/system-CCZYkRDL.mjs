import { u as useAuth } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderClass, ssrInterpolate } from 'vue/server-renderer';
import { Loader2, Database, Activity, Clock, ShieldCheck, Mail, Trash2 } from 'lucide-vue-next';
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

// pages/admin/system.vue?vue&type=script&setup=true&lang.ts
var system_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "system",
	__ssrInlineRender: true,
	setup(__props) {
		useAuth();
		const health = ref(null);
		const healthLoading = ref(true);
		const subscribers = ref([]);
		const auditLogs = ref([]);
		const fmtDuration = (sec) => {
			const d = Math.floor(sec / 86400);
			const h = Math.floor(sec % 86400 / 3600);
			const m = Math.floor(sec % 3600 / 60);
			return d > 0 ? `${d} 天 ${h} 时 ${m} 分` : h > 0 ? `${h} 时 ${m} 分` : `${m} 分`;
		};
		const fmtTime = (iso) => iso ? iso.replace("T", " ").slice(0, 19) : "尚未运行";
		const ACTION_COLORS = {
			article_create: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
			article_update: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
			article_delete: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
			comment_delete: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
		};
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><h1 class="mb-6 text-xl font-semibold">系统监控</h1>`);
			if (unref(healthLoading)) {
				_push(`<div class="site-card p-12 text-center text-slate-400">`);
				_push(ssrRenderComponent(unref(Loader2), { class: "mx-auto h-6 w-6 animate-spin" }, null, _parent));
				_push(`</div>`);
			} else if (unref(health)) {
				_push(`<!--[--><div class="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4"><div class="site-card p-4"><div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">MySQL</span>`);
				_push(ssrRenderComponent(unref(Database), { class: ["h-4 w-4", unref(health).mysql.ok ? "text-emerald-500" : "text-rose-500"] }, null, _parent));
				_push(`</div><p class="${ssrRenderClass([unref(health).mysql.ok ? "text-emerald-500" : "text-rose-500", "mt-1.5 text-sm font-semibold"])}">${ssrInterpolate(unref(health).mysql.ok ? "连接正常" : "连接异常")}</p>`);
				if (unref(health).mysql.error) _push(`<p class="mt-1 line-clamp-2 text-[10px] text-rose-400">${ssrInterpolate(unref(health).mysql.error)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="site-card p-4"><div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">Redis</span>`);
				_push(ssrRenderComponent(unref(Activity), { class: ["h-4 w-4", unref(health).redis.ok ? "text-emerald-500" : "text-rose-500"] }, null, _parent));
				_push(`</div><p class="${ssrRenderClass([unref(health).redis.ok ? "text-emerald-500" : "text-rose-500", "mt-1.5 text-sm font-semibold"])}">${ssrInterpolate(unref(health).redis.ok ? "连接正常" : "连接异常")}</p>`);
				if (unref(health).redis.error) _push(`<p class="mt-1 line-clamp-2 text-[10px] text-rose-400">${ssrInterpolate(unref(health).redis.error)}</p>`);
				else _push(`<!---->`);
				_push(`</div><div class="site-card p-4"><div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">运行时长</span>`);
				_push(ssrRenderComponent(unref(Clock), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`</div><p class="mt-1.5 text-sm font-semibold">${ssrInterpolate(fmtDuration(unref(health).uptimeSeconds))}</p><p class="mt-1 text-[10px] text-slate-400">环境：${ssrInterpolate(unref(health).env)}</p></div><div class="site-card p-4"><div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">调度器</span>`);
				_push(ssrRenderComponent(unref(ShieldCheck), { class: ["h-4 w-4", unref(health).scheduler.errors ? "text-amber-500" : "text-emerald-500"] }, null, _parent));
				_push(`</div><p class="mt-1.5 text-sm font-semibold">已发布 ${ssrInterpolate(unref(health).scheduler.publishedTotal)} 篇</p><p class="mt-1 text-[10px] text-slate-400">最近：${ssrInterpolate(fmtTime(unref(health).scheduler.lastRun))} · 异常 ${ssrInterpolate(unref(health).scheduler.errors)} 次</p></div></div><div class="site-card mb-6 p-5"><h2 class="mb-3 text-base font-semibold">数据量</h2><div class="grid grid-cols-2 gap-3 text-sm sm:grid-cols-5"><!--[-->`);
				ssrRenderList$2(unref(health).counts, (v, k) => {
					_push(`<div class="rounded-lg bg-slate-50 p-3 text-center dark:bg-slate-700/50"><p class="text-lg font-bold text-primary-brand">${ssrInterpolate(v)}</p><p class="text-xs text-slate-400">${ssrInterpolate(k)}</p></div>`);
				});
				_push(`<!--]--></div></div><div class="site-card mb-6 p-5"><h2 class="mb-3 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Mail), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`邮件订阅者</h2>`);
				if (!unref(subscribers).length) _push(`<p class="text-sm text-slate-400">暂无订阅（前台 /about 等处可预留订阅入口）</p>`);
				else {
					_push(`<ul class="divide-y divide-slate-100 dark:divide-slate-700/60"><!--[-->`);
					ssrRenderList$2(unref(subscribers), (s) => {
						_push(`<li class="flex items-center justify-between gap-3 py-2 text-sm"><span class="min-w-0 flex-1 truncate font-mono text-xs">${ssrInterpolate(s.email)}</span><span class="${ssrRenderClass([s.confirmed ? "text-emerald-500" : "text-slate-400", "shrink-0 text-xs"])}">${ssrInterpolate(s.confirmed ? "已确认" : "已退订")}</span><span class="shrink-0 text-xs text-slate-400">${ssrInterpolate(s.createdAt.slice(0, 10))}</span><button class="shrink-0 cursor-pointer text-slate-400 hover:text-rose-500">`);
						_push(ssrRenderComponent(unref(Trash2), { class: "h-3.5 w-3.5" }, null, _parent));
						_push(`</button></li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(`</div><div class="site-card mb-6 p-5"><h2 class="mb-3 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(ShieldCheck), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`审计日志（最近 50 条）</h2>`);
				if (!unref(auditLogs).length) _push(`<p class="text-sm text-slate-400">暂无记录（后台的增删改操作都会留痕）</p>`);
				else {
					_push(`<ul class="space-y-1.5 font-mono text-xs"><!--[-->`);
					ssrRenderList$2(unref(auditLogs), (l) => {
						_push(`<li class="flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-700/50"><span class="shrink-0 text-slate-400">${ssrInterpolate(l.createdAt.slice(0, 19).replace("T", " "))}</span><span class="${ssrRenderClass([ACTION_COLORS[l.action] || "bg-slate-200 text-slate-600 dark:bg-slate-600 dark:text-slate-200", "shrink-0 rounded px-1.5 py-0.5 font-sans"])}">${ssrInterpolate(l.action)}</span><span class="shrink-0 text-slate-600 dark:text-slate-300">${ssrInterpolate(l.username)}</span><span class="min-w-0 flex-1 truncate text-slate-500 dark:text-slate-400">${ssrInterpolate(l.target)}`);
						if (l.detail) _push(`<!--[--> · ${ssrInterpolate(l.detail)}<!--]-->`);
						else _push(`<!---->`);
						_push(`</span><span class="shrink-0 text-slate-400">${ssrInterpolate(l.ip)}</span></li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(`</div><!--]-->`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// pages/admin/system.vue
var _sfc_setup = system_vue_vue_type_script_setup_true_lang_default.setup;
system_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/system.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var system_default = system_vue_vue_type_script_setup_true_lang_default;

export { system_default as default };
//# sourceMappingURL=system-CCZYkRDL.mjs.map
