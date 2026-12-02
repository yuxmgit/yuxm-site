import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { L as LearningProgress_default } from './LearningProgress-CCCwMiI-.mjs';
import { b as useRoute, c as createError$2, u as useAuth, e as useSeoMeta } from '../virtual/entry.mjs';
import { a as getSeries, g as getCategory } from './useCategories-CxDqxrHT.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { q as queryCollection } from './client-B88x1zYE.mjs';
import { a as toArticleMeta } from './useArticleMeta-DejhgLlm.mjs';
import { L as LEARNING_API, b as badgeInfoOf, a as badgeCodeOf } from './useLearning-B2PySqng.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, computed, withAsyncContext, ref, watch, mergeProps, unref, withCtx, createVNode, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderStyle, ssrInterpolate, ssrRenderComponent, ssrRenderClass } from 'vue/server-renderer';
import { BookOpen, Award, CheckCircle2 } from 'lucide-vue-next';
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

// pages/series/[name].vue?vue&type=script&setup=true&lang.ts
var _name__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[name]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const route = useRoute();
		const seriesKey = computed(() => route.params.name);
		const series = computed(() => getSeries(seriesKey.value));
		if (!series.value) throw createError$2({
			statusCode: 404,
			statusMessage: "系列不存在",
			fatal: true
		});
		const { data: docs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData(`series-${seriesKey.value}`, () => queryCollection("content").where("series", "=", seriesKey.value).select("title", "description", "category", "series", "seriesOrder", "tags", "date", "path").order("seriesOrder", "ASC").order("date", "ASC").all())), __temp = await __temp, __restore(), __temp);
		const articles = computed(() => (docs.value || []).map((d) => toArticleMeta(d)).filter((a) => a !== null));
		const { isLoggedIn, authFetch } = useAuth();
		const progressRows = ref([]);
		const badgeMsg = ref("");
		const progressLoading = ref(false);
		const loadProgress = async () => {
			progressRows.value = [];
			badgeMsg.value = "";
			if (!isLoggedIn.value) return;
			progressLoading.value = true;
			try {
				progressRows.value = await authFetch(LEARNING_API.progress);
			} catch (err) {
				console.error("学习进度加载失败", err);
			} finally {
				progressLoading.value = false;
			}
		};
		watch(isLoggedIn, loadProgress);
		const completedSlugs = computed(() => new Set(progressRows.value.filter((r) => r.completed).map((r) => r.slug)));
		const completedCount = computed(() => articles.value.filter((a) => completedSlugs.value.has(a.slug)).length);
		const percent = computed(() => articles.value.length ? Math.round(completedCount.value / articles.value.length * 100) : 0);
		/** 下一个未完成章节（续读入口） */
		const nextChapter = computed(() => articles.value.find((a) => !completedSlugs.value.has(a.slug)) || null);
		const onChapterChange = (slug, done) => {
			badgeMsg.value = "";
			const row = progressRows.value.find((r) => r.slug === slug);
			if (row) row.completed = done;
			else progressRows.value.unshift({
				slug,
				series: seriesKey.value,
				completed: done,
				position: 0,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			if (done && completedCount.value >= articles.value.length && articles.value.length > 0) {
				const info = badgeInfoOf(badgeCodeOf(seriesKey.value));
				badgeMsg.value = info ? `恭喜！你已学完本系列，获得徽章「${info.title}」` : "恭喜！你已学完本系列";
			}
		};
		useSeoMeta({
			title: () => `${series.value?.title}系列 | 虞先森的技术站`,
			description: () => series.value?.description || ""
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			const _component_LearningProgress = LearningProgress_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-4xl px-4 py-8 animate-fade-in" }, _attrs))}><header class="doc-hero mb-8 animate-fade-in-up"><div class="relative z-10"><div class="mb-3 flex flex-wrap items-center gap-2">`);
			if (("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(unref(series)?.category || "")) _push(`<span class="rounded-full px-2.5 py-0.5 text-xs font-medium text-white" style="${ssrRenderStyle({ backgroundColor: ("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(unref(series)?.category || "")?.color })}">${ssrInterpolate(("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(unref(series)?.category || "")?.name)}</span>`);
			else _push(`<!---->`);
			_push(`<span class="doc-chip">系列教程</span><span class="doc-chip">${ssrInterpolate(unref(articles).length)} 章</span></div><h1 class="mb-2 text-3xl font-bold tracking-tight">${ssrInterpolate(unref(series)?.title)}</h1><p class="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">${ssrInterpolate(unref(series)?.description)}</p>`);
			if (unref(isLoggedIn)) {
				_push(`<div class="mt-5 max-w-xl rounded-xl border border-slate-200 bg-white/70 p-4 backdrop-blur-sm dark:border-slate-600 dark:bg-slate-800/70"><div class="mb-2 flex items-center justify-between text-sm"><span class="font-medium">学习进度</span><span class="tabular-nums text-slate-500 dark:text-slate-400">${ssrInterpolate(unref(completedCount))}/${ssrInterpolate(unref(articles).length)} · ${ssrInterpolate(unref(percent))}%</span></div><div class="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full bg-gradient-to-r from-primary-brand to-cyan-400 transition-all duration-500" style="${ssrRenderStyle({ width: `${unref(percent)}%` })}"></div></div><div class="mt-3 flex flex-wrap items-center gap-3">`);
				if (unref(nextChapter) && unref(percent) < 100) _push(ssrRenderComponent(_component_NuxtLink, {
					to: `/posts/${unref(nextChapter).slug}`,
					class: "inline-flex items-center gap-1.5 rounded-lg bg-primary-brand px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(ssrRenderComponent(unref(BookOpen), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
							_push(`继续学习：${ssrInterpolate(unref(nextChapter).title)}`);
						} else return [createVNode(unref(BookOpen), { class: "h-3.5 w-3.5" }), createTextVNode("继续学习：" + toDisplayString(unref(nextChapter).title), 1)];
					}),
					_: 1
				}, _parent));
				else if (unref(percent) === 100) {
					_push(`<span class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">`);
					_push(ssrRenderComponent(unref(Award), { class: "h-3.5 w-3.5" }, null, _parent));
					_push(`已全部学完 </span>`);
				} else _push(`<!---->`);
				if (unref(badgeMsg)) _push(`<span class="text-xs text-amber-500">${ssrInterpolate(unref(badgeMsg))}</span>`);
				else _push(`<!---->`);
				_push(`</div></div>`);
			} else _push(`<p class="mt-4 text-xs text-slate-400">登录后可标记章节完成、追踪学习进度并赢取系列徽章</p>`);
			_push(`</div></header>`);
			if (unref(articles).length) {
				_push(`<div class="space-y-4"><!--[-->`);
				ssrRenderList$2(unref(articles), (a, idx) => {
					_push(`<div class="site-card group relative flex items-start gap-4 p-5"><span class="${ssrRenderClass([unref(completedSlugs).has(a.slug) ? "border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "border-slate-200 bg-white text-slate-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300", "z-10 mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold tabular-nums transition-colors"])}">`);
					if (unref(completedSlugs).has(a.slug)) _push(ssrRenderComponent(unref(CheckCircle2), { class: "h-5 w-5" }, null, _parent));
					else _push(`<!--[-->${ssrInterpolate(String(idx + 1).padStart(2, "0"))}<!--]-->`);
					_push(`</span><div class="min-w-0 flex-1">`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: `/posts/${a.slug}`,
						class: "text-lg font-semibold leading-snug transition-colors hover:text-primary-brand"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${ssrInterpolate(a.title)}`);
							else return [createTextVNode(toDisplayString(a.title), 1)];
						}),
						_: 2
					}, _parent));
					_push(`<p class="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">${ssrInterpolate(a.description)}</p><div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400"><span>${ssrInterpolate(a.date)}</span><!--[-->`);
					ssrRenderList$2(a.tags.slice(0, 3), (t) => {
						_push(`<span>#${ssrInterpolate(t)}</span>`);
					});
					_push(`<!--]--></div></div><div class="shrink-0">`);
					_push(ssrRenderComponent(_component_LearningProgress, {
						slug: a.slug,
						series: unref(seriesKey),
						"series-total": unref(articles).length,
						initial: unref(completedSlugs).has(a.slug),
						compact: "",
						onChange: (done) => onChapterChange(a.slug, done)
					}, null, _parent));
					_push(`</div></div>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<div class="rounded-xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-600"> 该系列文章正在迁移中 </div>`);
			_push(`</div>`);
		};
	}
});
// pages/series/[name].vue
var _sfc_setup = _name__vue_vue_type_script_setup_true_lang_default.setup;
_name__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/series/[name].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var _name__default = _name__vue_vue_type_script_setup_true_lang_default;

export { _name__default as default };
//# sourceMappingURL=_name_-DXBo-ugu.mjs.map
