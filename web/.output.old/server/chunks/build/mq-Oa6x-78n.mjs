import { u as useAuth, s as setInterval } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, ref, reactive, watch, computed, mergeProps, unref, createVNode, resolveDynamicComponent, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrIncludeBooleanAttr, ssrLooseContain, ssrRenderComponent, ssrRenderStyle, ssrRenderClass, ssrLooseEqual, ssrRenderAttr, ssrRenderVNode } from 'vue/server-renderer';
import { Zap, Inbox, CheckCircle2, Clock, XCircle, Server, RefreshCw, Trash2, Loader2, Activity, ArrowRight, Send, Play, Pause, Timer } from 'lucide-vue-next';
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

// pages/admin/mq.vue?vue&type=script&setup=true&lang.ts
var mq_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "mq",
	__ssrInlineRender: true,
	setup(__props) {
		useAuth();
		const queueKeys = [
			"rabbitmq",
			"kafka",
			"rocketmq"
		];
		const FALLBACK_COLORS = {
			rabbitmq: "#F97316",
			kafka: "#2563EB",
			rocketmq: "#10B981"
		};
		const overview = ref(null);
		const events = ref([]);
		const total = ref(0);
		const loading = ref(true);
		const publishing = ref(false);
		const errorMsg = ref("");
		const autoRefresh = ref(true);
		const autoDemo = ref(false);
		const form = reactive({
			event_type: "order.created",
			count: 1,
			order_id: ""
		});
		const modes = [
			"auto",
			"cloud",
			"simulation"
		];
		let refreshTimer = null;
		let demoTimer = null;
		const stopRefresh = () => {
			if (refreshTimer) {
				clearInterval(refreshTimer);
				refreshTimer = null;
			}
		};
		const startRefresh = () => {
			stopRefresh();
			if (autoRefresh.value) refreshTimer = setInterval();
		};
		watch(autoRefresh, startRefresh);
		watch(autoDemo, (v) => {
			if (demoTimer) {
				clearInterval(demoTimer);
				demoTimer = null;
			}
			if (v) demoTimer = setInterval();
		});
		const statOf = (q) => overview.value?.queues?.[q];
		const rtOf = (q) => overview.value?.runtime?.queues?.[q];
		const colorOf = (q) => rtOf(q)?.meta?.color || FALLBACK_COLORS[q];
		const maxTrend = computed(() => Math.max(1, ...(overview.value?.trend || []).flatMap((r) => queueKeys.map((q) => r[q]))));
		const barHeight = (r, q) => `${Math.max(r[q] / maxTrend.value * 84, 2)}px`;
		const fmtTime = (iso) => iso ? iso.replace("T", " ").slice(0, 19) : "—";
		const STATUS_CLASSES = {
			consumed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
			pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
			failed: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300"
		};
		const statusClass = (s) => STATUS_CLASSES[s] || "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300";
		const colorOfKey = (key) => FALLBACK_COLORS[key] || "#64748B";
		const configLines = (q) => {
			const c = overview.value?.config;
			if (!c) return [];
			if (q === "rabbitmq") return [
				`Vhost: ${c.rabbitmq.vhost}`,
				`Exchange: ${c.rabbitmq.exchange}`,
				`Queue: ${c.rabbitmq.queue}`,
				`接入参数: ${c.rabbitmq.configured ? "已配置" : "未配置"}`
			];
			if (q === "kafka") return [
				`Topic: ${c.kafka.topic}`,
				`Group: ${c.kafka.group}`,
				`协议: ${c.kafka.securityProtocol}`,
				`接入参数: ${c.kafka.configured ? "已配置" : "未配置"}`
			];
			return [
				`Topic: ${c.rocketmq.topic}`,
				`Group: ${c.rocketmq.group}`,
				`定时延迟: ${c.demoDelaySeconds}s`,
				`接入参数: ${c.rocketmq.configured ? "已配置" : "未配置"}`
			];
		};
		const summaryCards = computed(() => {
			const s = overview.value?.summary;
			return [
				{
					label: "演示事件",
					value: s?.events ?? 0,
					icon: Zap,
					color: "#8B5CF6"
				},
				{
					label: "链路消息",
					value: s?.messages ?? 0,
					icon: Inbox,
					color: "#0EA5E9"
				},
				{
					label: "已消费",
					value: s?.consumed ?? 0,
					icon: CheckCircle2,
					color: "#10B981"
				},
				{
					label: "待消费",
					value: s?.pending ?? 0,
					icon: Clock,
					color: "#F59E0B"
				},
				{
					label: "失败",
					value: s?.failed ?? 0,
					icon: XCircle,
					color: "#EF4444"
				},
				{
					label: "云端 / 模拟",
					value: `${s?.cloud ?? 0} / ${s?.simulation ?? 0}`,
					icon: Server,
					color: "#2563EB"
				}
			];
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><div class="mb-6 flex flex-wrap items-center gap-3"><h1 class="text-xl font-semibold">消息队列</h1>`);
			if (unref(overview)) _push(`<span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-500 dark:bg-slate-700 dark:text-slate-300"> 运行模式：${ssrInterpolate(unref(overview).runtime.mode)}</span>`);
			else _push(`<!---->`);
			if (unref(overview) && !unref(overview).summary.cloud && unref(overview).summary.messages) _push(`<span class="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"> 当前为内存模拟演示（云参数未配置或连接失败自动降级） </span>`);
			else _push(`<!---->`);
			_push(`<div class="ml-auto flex items-center gap-2"><label class="flex cursor-pointer items-center gap-1.5 text-xs text-slate-500"><input${ssrIncludeBooleanAttr(Array.isArray(unref(autoRefresh)) ? ssrLooseContain(unref(autoRefresh), null) : unref(autoRefresh)) ? " checked" : ""} type="checkbox" class="accent-primary-brand">自动刷新(5s) </label><button class="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-500 hover:border-primary-brand hover:text-primary-brand dark:border-slate-600">`);
			_push(ssrRenderComponent(unref(RefreshCw), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`刷新</button><button class="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-400 hover:border-rose-400 hover:text-rose-500 dark:border-slate-600">`);
			_push(ssrRenderComponent(unref(Trash2), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`清空</button></div></div>`);
			if (unref(errorMsg)) _push(`<p class="mb-4 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-600 dark:bg-rose-900/20 dark:text-rose-300">${ssrInterpolate(unref(errorMsg))}</p>`);
			else _push(`<!---->`);
			if (unref(loading)) {
				_push(`<div class="site-card p-12 text-center text-slate-400">`);
				_push(ssrRenderComponent(unref(Loader2), { class: "mx-auto h-6 w-6 animate-spin" }, null, _parent));
				_push(`加载中…</div>`);
			} else if (unref(overview)) {
				_push(`<!--[--><div class="site-card mb-6 p-5"><h2 class="mb-4 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Activity), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`演示流程 · 订单事件流水线</h2><div class="flex flex-col gap-4 lg:flex-row lg:items-stretch"><div class="rounded-xl border border-dashed border-primary-brand/40 bg-primary-brand/5 p-4 lg:w-52"><p class="text-xs text-slate-400">事件源</p><p class="mt-1 text-sm font-semibold">订单事件 Producer</p><p class="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">一条订单事件同时投递三条链路，用三款 MQ 各做最擅长的环节；消费结果统一写 MySQL，本页面实时统计。</p><p class="mt-3 font-mono text-[11px] text-primary-brand">order.created / paid / timeout</p></div><div class="hidden items-center text-slate-300 lg:flex">`);
				_push(ssrRenderComponent(unref(ArrowRight), { class: "h-5 w-5" }, null, _parent));
				_push(`</div><div class="grid flex-1 grid-cols-1 gap-3 md:grid-cols-3"><!--[-->`);
				ssrRenderList$2(queueKeys, (q) => {
					_push(`<div class="rounded-xl border border-slate-200 p-4 dark:border-slate-700"><div class="mb-2 flex items-center gap-2"><span class="h-2.5 w-2.5 rounded-full" style="${ssrRenderStyle({ backgroundColor: colorOf(q) })}"></span><span class="text-sm font-semibold">${ssrInterpolate(rtOf(q)?.meta?.label || q)}</span><span class="${ssrRenderClass([rtOf(q)?.mode === "cloud" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300", "ml-auto rounded px-1.5 py-0.5 text-[10px]"])}">${ssrInterpolate(rtOf(q)?.mode === "cloud" ? "云端" : "模拟")}</span></div><p class="text-[11px] text-slate-500 dark:text-slate-400">${ssrInterpolate(rtOf(q)?.meta?.scene)}</p><p class="mt-2 flex items-center gap-1 font-mono text-[11px] text-slate-400">`);
					_push(ssrRenderComponent(unref(ArrowRight), { class: "h-3 w-3" }, null, _parent));
					_push(`${ssrInterpolate(rtOf(q)?.meta?.consumer)}</p><p class="mt-2 text-xs">已消费 <span class="font-bold" style="${ssrRenderStyle({ color: colorOf(q) })}">${ssrInterpolate(statOf(q)?.consumed ?? 0)}</span> 条<span class="ml-2 text-slate-400">待消费 ${ssrInterpolate(statOf(q)?.pending ?? 0)}</span></p></div>`);
				});
				_push(`<!--]--></div></div></div><div class="site-card mb-6 p-5"><h2 class="mb-3 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Send), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`一键发送演示事件</h2><div class="flex flex-wrap items-center gap-2"><select class="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><option value="order.created"${ssrIncludeBooleanAttr(Array.isArray(unref(form).event_type) ? ssrLooseContain(unref(form).event_type, "order.created") : ssrLooseEqual(unref(form).event_type, "order.created")) ? " selected" : ""}>order.created · 下单</option><option value="order.paid"${ssrIncludeBooleanAttr(Array.isArray(unref(form).event_type) ? ssrLooseContain(unref(form).event_type, "order.paid") : ssrLooseEqual(unref(form).event_type, "order.paid")) ? " selected" : ""}>order.paid · 支付</option><option value="order.timeout"${ssrIncludeBooleanAttr(Array.isArray(unref(form).event_type) ? ssrLooseContain(unref(form).event_type, "order.timeout") : ssrLooseEqual(unref(form).event_type, "order.timeout")) ? " selected" : ""}>order.timeout · 超时</option></select><input${ssrRenderAttr("value", unref(form).count)} type="number" min="1" max="50" class="w-20 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><input${ssrRenderAttr("value", unref(form).order_id)} type="text" placeholder="订单号（留空自动生成）" class="w-52 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><button class="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50"${ssrIncludeBooleanAttr(unref(publishing)) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Send), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`${ssrInterpolate(unref(publishing) ? "发送中…" : "发送演示事件")}</button><button class="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-500 hover:border-primary-brand hover:text-primary-brand dark:border-slate-600">`);
				if (!unref(autoDemo)) _push(ssrRenderComponent(unref(Play), { class: "h-3.5 w-3.5" }, null, _parent));
				else _push(ssrRenderComponent(unref(Pause), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`${ssrInterpolate(unref(autoDemo) ? "停止自动流量" : "自动演示流量(6s)")}</button><div class="ml-auto flex items-center gap-1 text-[11px] text-slate-400"> 模式： <!--[-->`);
				ssrRenderList$2(modes, (m) => {
					_push(`<button class="${ssrRenderClass([unref(overview).runtime.mode === m ? "bg-primary-brand text-white" : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-700", "cursor-pointer rounded px-2 py-1 font-mono"])}">${ssrInterpolate(m)}</button>`);
				});
				_push(`<!--]--></div></div><p class="mt-2 text-[11px] text-slate-400">每次发送 1 个事件 = 3 条链路消息；RocketMQ 链路固定 ${ssrInterpolate(unref(overview).config.demoDelaySeconds)} 秒定时消息，可在下方流水看到「待消费 → 已消费」的全过程。</p></div><div class="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6"><!--[-->`);
				ssrRenderList$2(unref(summaryCards), (c) => {
					_push(`<div class="site-card p-4"><div class="flex items-center justify-between"><span class="text-xs text-slate-500 dark:text-slate-400">${ssrInterpolate(c.label)}</span>`);
					ssrRenderVNode(_push, createVNode(resolveDynamicComponent(c.icon), {
						class: "h-4 w-4",
						style: { color: c.color }
					}, null), _parent);
					_push(`</div><p class="mt-1.5 text-2xl font-bold">${ssrInterpolate(c.value)}</p></div>`);
				});
				_push(`<!--]--></div><div class="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3"><!--[-->`);
				ssrRenderList$2(queueKeys, (q) => {
					_push(`<div class="site-card p-5"><div class="mb-3 flex items-center gap-2"><span class="h-3 w-3 rounded-full" style="${ssrRenderStyle({ backgroundColor: colorOf(q) })}"></span><h3 class="text-sm font-semibold">${ssrInterpolate(rtOf(q)?.meta?.label || q)}</h3><span class="${ssrRenderClass([rtOf(q)?.mode === "cloud" ? "text-emerald-500" : "text-amber-500", "ml-auto flex items-center gap-1 text-[11px]"])}">`);
					if (rtOf(q)?.mode === "cloud") _push(ssrRenderComponent(unref(CheckCircle2), { class: "h-3.5 w-3.5" }, null, _parent));
					else _push(ssrRenderComponent(unref(Timer), { class: "h-3.5 w-3.5" }, null, _parent));
					_push(` ${ssrInterpolate(rtOf(q)?.mode === "cloud" ? "云端已连接" : rtOf(q)?.configured ? "云端重试中/模拟" : "内存模拟")}</span></div><p class="mb-3 truncate font-mono text-[11px] text-slate-400"${ssrRenderAttr("title", rtOf(q)?.endpoint || "")}>接入点：${ssrInterpolate(rtOf(q)?.endpoint || "未配置（模拟）")}</p><div class="mb-3 grid grid-cols-4 gap-2 text-center"><div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold">${ssrInterpolate(statOf(q)?.total ?? 0)}</p><p class="text-[10px] text-slate-400">总量</p></div><div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold text-emerald-500">${ssrInterpolate(statOf(q)?.consumed ?? 0)}</p><p class="text-[10px] text-slate-400">已消费</p></div><div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold text-amber-500">${ssrInterpolate(statOf(q)?.pending ?? 0)}</p><p class="text-[10px] text-slate-400">待消费</p></div><div class="rounded-lg bg-slate-50 p-2 dark:bg-slate-700/50"><p class="text-base font-bold text-rose-500">${ssrInterpolate(statOf(q)?.failed ?? 0)}</p><p class="text-[10px] text-slate-400">失败</p></div></div><div class="mb-2 flex items-center justify-between text-[11px]"><span class="text-slate-400">消费成功率 ${ssrInterpolate(statOf(q)?.successRate ?? 0)}%</span><span class="text-slate-400">平均延迟 ${ssrInterpolate(statOf(q)?.avgLatencyMs ?? 0)} ms</span></div><div class="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full transition-all duration-500" style="${ssrRenderStyle({
						width: `${statOf(q)?.successRate ?? 0}%`,
						backgroundColor: colorOf(q)
					})}"></div></div><p class="text-[11px] text-slate-400">最近消费：${ssrInterpolate(fmtTime(statOf(q)?.lastConsumedAt || null))} · 消费者 ${ssrInterpolate(rtOf(q)?.consumerAlive ? "在线" : "离线")}</p>`);
					if (rtOf(q)?.lastError) {
						_push(`<p class="mt-2 line-clamp-2 rounded bg-rose-50 p-2 text-[10px] text-rose-500 dark:bg-rose-900/20">${ssrInterpolate(rtOf(q)?.lastError)}`);
						if (rtOf(q)?.cooldownLeft) _push(`<span>（${ssrInterpolate(rtOf(q)?.cooldownLeft)}s 后重试云端）</span>`);
						else _push(`<!---->`);
						_push(`</p>`);
					} else _push(`<!---->`);
					_push(`</div>`);
				});
				_push(`<!--]--></div><div class="site-card mb-6 p-5"><h2 class="mb-4 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Activity), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`近 30 分钟消费趋势 <span class="ml-auto flex gap-3 text-[11px] font-normal text-slate-400"><!--[-->`);
				ssrRenderList$2(queueKeys, (q) => {
					_push(`<span class="flex items-center gap-1"><i class="h-2 w-2 rounded-sm" style="${ssrRenderStyle({ backgroundColor: colorOf(q) })}"></i>${ssrInterpolate(rtOf(q)?.meta?.label || q)}</span>`);
				});
				_push(`<!--]--></span></h2><div class="flex h-24 items-end gap-1"><!--[-->`);
				ssrRenderList$2(unref(overview).trend, (r, i) => {
					_push(`<div class="group relative flex min-w-0 flex-1 items-end justify-center gap-px"${ssrRenderAttr("title", `${r.time} · Rabbit ${r.rabbitmq} / Kafka ${r.kafka} / Rocket ${r.rocketmq}`)}><!--[-->`);
					ssrRenderList$2(queueKeys, (q) => {
						_push(`<div class="w-1/4 rounded-t transition-all" style="${ssrRenderStyle({
							height: barHeight(r, q),
							backgroundColor: colorOf(q)
						})}"></div>`);
					});
					_push(`<!--]--></div>`);
				});
				_push(`<!--]--></div><p class="mt-2 text-[10px] text-slate-400">${ssrInterpolate(unref(overview).trend[0]?.time)} — ${ssrInterpolate(unref(overview).trend[unref(overview).trend.length - 1]?.time)}（每分钟成功消费数，UTC）</p></div><div class="site-card mb-6 p-5"><h2 class="mb-3 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Clock), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`最近事件流水<span class="text-xs font-normal text-slate-400">（共 ${ssrInterpolate(unref(total))} 条）</span></h2>`);
				if (!unref(events).length) _push(`<div class="py-8 text-center text-sm text-slate-400">还没有演示事件，点上方「发送演示事件」立即跑一遍完整流程</div>`);
				else {
					_push(`<div class="overflow-x-auto"><table class="w-full min-w-[860px] text-left text-xs"><thead class="border-b border-slate-200 text-slate-400 dark:border-slate-700"><tr><th class="py-2 pr-3">时间</th><th class="pr-3">Trace</th><th class="pr-3">队列</th><th class="pr-3">事件 / 订单</th><th class="pr-3">状态</th><th class="pr-3">模式</th><th class="pr-3">延迟</th><th>路由 / 说明</th></tr></thead><tbody class="divide-y divide-slate-100 dark:divide-slate-700/60"><!--[-->`);
					ssrRenderList$2(unref(events), (e) => {
						_push(`<tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30"><td class="whitespace-nowrap py-2 pr-3 font-mono text-[11px] text-slate-400">${ssrInterpolate(fmtTime(e.publishedAt))}</td><td class="pr-3 font-mono text-[11px] text-slate-500">${ssrInterpolate(e.traceId)}</td><td class="pr-3"><span class="rounded px-1.5 py-0.5 text-[10px] text-white" style="${ssrRenderStyle({ backgroundColor: colorOfKey(e.queue) })}">${ssrInterpolate(e.queue)}</span></td><td class="pr-3"><span class="font-mono">${ssrInterpolate(e.eventType)}</span><span class="ml-1 text-slate-400">${ssrInterpolate(e.orderId)}</span></td><td class="pr-3"><span class="${ssrRenderClass([statusClass(e.status), "rounded px-1.5 py-0.5 text-[10px]"])}">${ssrInterpolate(e.status)}</span></td><td class="${ssrRenderClass([e.mode === "cloud" ? "text-emerald-500" : "text-slate-400", "pr-3 text-[11px]"])}">${ssrInterpolate(e.mode)}</td><td class="pr-3 font-mono text-[11px]">${ssrInterpolate(e.latencyMs !== null ? `${e.latencyMs}ms` : "—")}</td><td class="max-w-[240px] truncate text-[11px] text-slate-400"${ssrRenderAttr("title", e.error || e.routing)}>${ssrInterpolate(e.error || e.routing || "—")}</td></tr>`);
					});
					_push(`<!--]--></tbody></table></div>`);
				}
				_push(`</div><div class="site-card p-5"><h2 class="mb-3 flex items-center gap-2 text-base font-semibold">`);
				_push(ssrRenderComponent(unref(Server), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`云队列接入提示</h2><div class="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3"><!--[-->`);
				ssrRenderList$2(queueKeys, (q) => {
					_push(`<div class="rounded-lg bg-slate-50 p-3 text-[11px] dark:bg-slate-700/50"><p class="mb-1.5 font-semibold">${ssrInterpolate(rtOf(q)?.meta?.label || q)}</p><!--[-->`);
					ssrRenderList$2(configLines(q), (line) => {
						_push(`<p class="font-mono text-slate-500 dark:text-slate-400">${ssrInterpolate(line)}</p>`);
					});
					_push(`<!--]--></div>`);
				});
				_push(`<!--]--></div><p class="text-[11px] leading-5 text-slate-400"> 参数写在 <code class="font-mono text-slate-500">deploy/.env</code>（模板见根目录 <code class="font-mono text-slate-500">.env.example</code> 末尾），compose 通过 env_file 自动注入 api 容器，改完 <code class="font-mono text-slate-500">docker compose up -d api</code> 生效。 取值位置：TDMQ RabbitMQ → Vhost「查看接入点」+「用户与权限」；CKafka → 实例「接入方式」VPC 内网地址；TDMQ RocketMQ 5.x → 集群「接入点」gRPC Proxy（需先建 Topic/Group）。 三款实例需与 CVM 同地域同 VPC、安全组放通；子账号需授予 QcloudTDMQFullAccess。连不上时本页自动降级为内存模拟并给出原因，30 秒后自动重试云端。 </p></div><!--]-->`);
			} else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// pages/admin/mq.vue
var _sfc_setup = mq_vue_vue_type_script_setup_true_lang_default.setup;
mq_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/mq.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var mq_default = mq_vue_vue_type_script_setup_true_lang_default;

export { mq_default as default };
//# sourceMappingURL=mq-Oa6x-78n.mjs.map
