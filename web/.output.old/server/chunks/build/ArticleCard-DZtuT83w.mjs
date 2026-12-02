import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { g as getCategory } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2, r as renderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, computed, mergeProps, withCtx, unref, createVNode, openBlock, createBlock, toDisplayString, createCommentVNode, createTextVNode, Fragment, useSSRContext } from 'vue';
import { ssrRenderComponent, ssrRenderStyle, ssrInterpolate } from 'vue/server-renderer';
import { ArrowUpRight, Calendar, Eye } from 'lucide-vue-next';

// components/ArticleCard.vue?vue&type=script&setup=true&lang.ts
var ArticleCard_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ArticleCard",
	__ssrInlineRender: true,
	props: {
		article: {},
		views: {}
	},
	setup(__props) {
		const props = __props;
		const category = computed(() => getCategory(props.article.category));
		const chapterNo = computed(() => props.article.seriesOrder !== void 0 ? String(props.article.seriesOrder).padStart(2, "0") : "");
		const accent = computed(() => `linear-gradient(90deg, ${category.value?.color || "#2563EB"} 0%, transparent 85%)`);
		return (_ctx, _push, _parent, _attrs) => {
			_push(ssrRenderComponent(NuxtLink, mergeProps({
				to: `/posts/${__props.article.slug}`,
				class: "site-card group relative block overflow-hidden p-5"
			}, _attrs), {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<span class="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-75 transition-transform duration-300 group-hover:scale-x-100" style="${ssrRenderStyle({ background: unref(accent) })}"${_scopeId}></span><div class="mb-3 flex items-start justify-between gap-2"${_scopeId}><div class="flex flex-wrap items-center gap-1.5"${_scopeId}>`);
						if (unref(category)) _push(`<span class="rounded-full px-2.5 py-0.5 text-xs font-medium text-white shadow-sm" style="${ssrRenderStyle({ backgroundColor: unref(category).color })}"${_scopeId}>${ssrInterpolate(unref(category).name)}</span>`);
						else _push(`<!---->`);
						if (unref(chapterNo)) _push(`<span class="rounded-full border border-primary-brand/20 bg-primary-brand/5 px-2.5 py-0.5 text-xs font-medium text-primary-brand dark:border-primary-brand/30"${_scopeId}>第 ${ssrInterpolate(unref(chapterNo))} 章</span>`);
						else _push(`<!---->`);
						_push(`</div>`);
						_push(ssrRenderComponent(unref(ArrowUpRight), { class: "h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-brand dark:text-slate-600" }, null, _parent, _scopeId));
						_push(`</div><h3 class="mb-1.5 text-lg font-semibold leading-snug transition-colors group-hover:text-primary-brand"${_scopeId}>${ssrInterpolate(__props.article.title)}</h3><p class="mb-4 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-slate-500 dark:text-slate-400"${_scopeId}>${ssrInterpolate(__props.article.description)}</p><div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500"${_scopeId}><span class="flex items-center gap-1"${_scopeId}>`);
						_push(ssrRenderComponent(unref(Calendar), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
						_push(`${ssrInterpolate(__props.article.date)}</span>`);
						if (__props.views !== void 0) {
							_push(`<span class="flex items-center gap-1"${_scopeId}>`);
							_push(ssrRenderComponent(unref(Eye), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
							_push(`${ssrInterpolate(__props.views)} 阅读</span>`);
						} else _push(`<!---->`);
						_push(`<!--[-->`);
						ssrRenderList$2(__props.article.tags.slice(0, 2), (tag) => {
							_push(`<span class="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500 dark:bg-slate-700 dark:text-slate-300"${_scopeId}>#${ssrInterpolate(tag)}</span>`);
						});
						_push(`<!--]--><span class="ml-auto font-medium text-primary-brand opacity-0 transition-opacity group-hover:opacity-100"${_scopeId}>开始阅读 →</span></div>`);
					} else return [
						createVNode("span", {
							class: "absolute inset-x-0 top-0 h-[3px] origin-left scale-x-75 transition-transform duration-300 group-hover:scale-x-100",
							style: { background: unref(accent) }
						}, null, 4),
						createVNode("div", { class: "mb-3 flex items-start justify-between gap-2" }, [createVNode("div", { class: "flex flex-wrap items-center gap-1.5" }, [unref(category) ? (openBlock(), createBlock("span", {
							key: 0,
							class: "rounded-full px-2.5 py-0.5 text-xs font-medium text-white shadow-sm",
							style: { backgroundColor: unref(category).color }
						}, toDisplayString(unref(category).name), 5)) : createCommentVNode("", true), unref(chapterNo) ? (openBlock(), createBlock("span", {
							key: 1,
							class: "rounded-full border border-primary-brand/20 bg-primary-brand/5 px-2.5 py-0.5 text-xs font-medium text-primary-brand dark:border-primary-brand/30"
						}, "第 " + toDisplayString(unref(chapterNo)) + " 章", 1)) : createCommentVNode("", true)]), createVNode(unref(ArrowUpRight), { class: "h-4 w-4 shrink-0 text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-brand dark:text-slate-600" })]),
						createVNode("h3", { class: "mb-1.5 text-lg font-semibold leading-snug transition-colors group-hover:text-primary-brand" }, toDisplayString(__props.article.title), 1),
						createVNode("p", { class: "mb-4 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-slate-500 dark:text-slate-400" }, toDisplayString(__props.article.description), 1),
						createVNode("div", { class: "flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500" }, [
							createVNode("span", { class: "flex items-center gap-1" }, [createVNode(unref(Calendar), { class: "h-3.5 w-3.5" }), createTextVNode(toDisplayString(__props.article.date), 1)]),
							__props.views !== void 0 ? (openBlock(), createBlock("span", {
								key: 0,
								class: "flex items-center gap-1"
							}, [createVNode(unref(Eye), { class: "h-3.5 w-3.5" }), createTextVNode(toDisplayString(__props.views) + " 阅读", 1)])) : createCommentVNode("", true),
							(openBlock(true), createBlock(Fragment, null, renderList$2(__props.article.tags.slice(0, 2), (tag) => {
								return openBlock(), createBlock("span", {
									key: tag,
									class: "rounded bg-slate-100 px-1.5 py-0.5 text-slate-500 dark:bg-slate-700 dark:text-slate-300"
								}, "#" + toDisplayString(tag), 1);
							}), 128)),
							createVNode("span", { class: "ml-auto font-medium text-primary-brand opacity-0 transition-opacity group-hover:opacity-100" }, "开始阅读 →")
						])
					];
				}),
				_: 1
			}, _parent));
		};
	}
});
// components/ArticleCard.vue
var _sfc_setup = ArticleCard_vue_vue_type_script_setup_true_lang_default.setup;
ArticleCard_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ArticleCard.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ArticleCard_default = Object.assign(ArticleCard_vue_vue_type_script_setup_true_lang_default, { __name: "ArticleCard" });

export { ArticleCard_default as A };
//# sourceMappingURL=ArticleCard-DZtuT83w.mjs.map
