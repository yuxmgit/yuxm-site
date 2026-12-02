import { defineComponent, computed, mergeProps, unref, createVNode, resolveDynamicComponent, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderVNode, ssrInterpolate, ssrRenderSlot } from 'vue/server-renderer';
import { OctagonAlert, AlertTriangle, Info, Lightbulb } from 'lucide-vue-next';

// components/content/Callout.vue?vue&type=script&setup=true&lang.ts
var Callout_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "Callout",
	__ssrInlineRender: true,
	props: {
		type: { default: "note" },
		title: {}
	},
	setup(__props) {
		const props = __props;
		const config = {
			tip: {
				icon: Lightbulb,
				label: "提示",
				box: "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100",
				iconColor: "text-emerald-500 dark:text-emerald-400"
			},
			note: {
				icon: Info,
				label: "说明",
				box: "border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-100",
				iconColor: "text-sky-500 dark:text-sky-400"
			},
			warning: {
				icon: AlertTriangle,
				label: "注意",
				box: "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100",
				iconColor: "text-amber-500 dark:text-amber-400"
			},
			danger: {
				icon: OctagonAlert,
				label: "警告",
				box: "border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-100",
				iconColor: "text-rose-500 dark:text-rose-400"
			}
		};
		const current = computed(() => config[props.type] || config.note);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: ["my-5 flex gap-3 rounded-xl border px-4 py-3.5 shadow-sm", unref(current).box] }, _attrs))}>`);
			ssrRenderVNode(_push, createVNode(resolveDynamicComponent(unref(current).icon), { class: ["mt-0.5 h-5 w-5 shrink-0", unref(current).iconColor] }, null), _parent);
			_push(`<div class="min-w-0 flex-1"><p class="mb-1 flex items-center gap-2 text-sm font-semibold">${ssrInterpolate(__props.title || unref(current).label)} <span class="rounded bg-black/5 px-1.5 py-0.5 text-[10px] font-normal opacity-60 dark:bg-white/10">${ssrInterpolate(String(__props.type || "note").toUpperCase())}</span></p><div class="callout-body text-sm leading-relaxed opacity-90 [&amp;&gt;p]:my-1.5 [&amp;&gt;p:first-child]:mt-0 [&amp;&gt;p:last-child]:mb-0 [&amp;_code]:rounded [&amp;_code]:bg-black/5 [&amp;_code]:px-1 [&amp;_code]:py-0.5 dark:[&amp;_code]:bg-white/10">`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</div></div></div>`);
		};
	}
});
// components/content/Callout.vue
var _sfc_setup = Callout_vue_vue_type_script_setup_true_lang_default.setup;
Callout_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/content/Callout.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Callout_default = Object.assign(Callout_vue_vue_type_script_setup_true_lang_default, { __name: "Callout" });

export { Callout_default as default };
//# sourceMappingURL=Callout-Be-XAYkr.mjs.map
