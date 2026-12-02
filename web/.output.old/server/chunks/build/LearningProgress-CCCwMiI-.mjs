import { u as useAuth } from '../virtual/entry.mjs';
import { defineComponent, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrIncludeBooleanAttr, ssrRenderAttr, ssrRenderComponent, ssrInterpolate } from 'vue/server-renderer';
import { Check, Award } from 'lucide-vue-next';

// components/LearningProgress.vue?vue&type=script&setup=true&lang.ts
var LearningProgress_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "LearningProgress",
	__ssrInlineRender: true,
	props: {
		slug: {},
		series: {},
		seriesTotal: {},
		initial: { type: Boolean },
		compact: { type: Boolean }
	},
	emits: ["change"],
	setup(__props, { emit: __emit }) {
		const props = __props;
		useAuth();
		const completed = ref(props.initial ?? false);
		const ready = ref(props.initial !== void 0);
		const badgeMsg = ref("");
		const loading = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "inline-flex flex-col items-start gap-1" }, _attrs))}><button class="${ssrRenderClass([unref(completed) ? "border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" : "border-slate-300 text-slate-500 hover:border-primary-brand hover:text-primary-brand dark:border-slate-600 dark:text-slate-400", "flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"])}"${ssrIncludeBooleanAttr(unref(loading)) ? " disabled" : ""}${ssrRenderAttr("title", unref(ready) ? "" : "加载中")}>`);
			if (unref(completed)) _push(ssrRenderComponent(unref(Check), { class: "h-3.5 w-3.5" }, null, _parent));
			else _push(ssrRenderComponent(unref(Award), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(` ${ssrInterpolate(unref(completed) ? "已学完" : "标记学完")}</button>`);
			if (unref(badgeMsg)) _push(`<span class="text-[11px] text-amber-500">${ssrInterpolate(unref(badgeMsg))}</span>`);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
// components/LearningProgress.vue
var _sfc_setup = LearningProgress_vue_vue_type_script_setup_true_lang_default.setup;
LearningProgress_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/LearningProgress.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var LearningProgress_default = Object.assign(LearningProgress_vue_vue_type_script_setup_true_lang_default, { __name: "LearningProgress" });

export { LearningProgress_default as L };
//# sourceMappingURL=LearningProgress-CCCwMiI-.mjs.map
