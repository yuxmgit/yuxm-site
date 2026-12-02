import { defineComponent, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderSlot } from 'vue/server-renderer';

// components/ProsePre.vue?vue&type=script&setup=true&lang.ts
var ProsePre_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "ProsePre",
	__ssrInlineRender: true,
	props: {
		code: {},
		language: {},
		filename: {},
		highlights: {}
	},
	setup(__props) {
		const copied = ref(false);
		ref(null);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "code-block group relative" }, _attrs))}><div class="mb-0 flex items-center justify-between rounded-t-xl border border-b-0 border-slate-200 bg-slate-50 px-4 py-1.5 dark:border-slate-700 dark:bg-slate-800"><span class="truncate text-xs text-slate-500 dark:text-slate-400">${ssrInterpolate(__props.filename || __props.language || "")}</span><button class="flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200" aria-label="复制代码">${ssrInterpolate(unref(copied) ? "已复制" : "复制")}</button></div><pre class="!mt-0 !rounded-t-none">`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</pre></div>`);
		};
	}
});
// components/ProsePre.vue
var _sfc_setup = ProsePre_vue_vue_type_script_setup_true_lang_default.setup;
ProsePre_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/ProsePre.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ProsePre_default = Object.assign(ProsePre_vue_vue_type_script_setup_true_lang_default, { __name: "ProsePre" });

export { ProsePre_default as default };
//# sourceMappingURL=ProsePre-B4k7cTO_.mjs.map
