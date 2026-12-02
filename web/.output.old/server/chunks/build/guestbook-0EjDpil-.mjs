import { P as PostInteractive_default } from './PostInteractive-CASoI45c.mjs';
import { e as useSeoMeta } from '../virtual/entry.mjs';
import { defineComponent, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent } from 'vue/server-renderer';
import { MessagesSquare } from 'lucide-vue-next';
import './render-list-DT6psLkE.mjs';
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

// pages/guestbook.vue?vue&type=script&setup=true&lang.ts
var guestbook_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "guestbook",
	__ssrInlineRender: true,
	setup(__props) {
		useSeoMeta({
			title: "留言板 | 虞先森的技术站",
			description: "留下你的问题、建议或打个招呼，我会尽量一一回复。"
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_PostInteractive = PostInteractive_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-3xl px-4 py-8 animate-fade-in" }, _attrs))}><header class="doc-hero mb-8 animate-fade-in-up"><div class="relative z-10"><div class="mb-3 flex items-center gap-2"><span class="doc-chip">`);
			_push(ssrRenderComponent(unref(MessagesSquare), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`互动区</span><span class="doc-chip">欢迎灌水</span></div><h1 class="mb-2 text-3xl font-bold tracking-tight">留言<span class="text-primary-brand">板</span></h1><p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300"> 学习中遇到问题、对教程有建议，或者单纯想打个招呼，都可以在这里留言。我会尽量一一回复。 </p></div></header>`);
			_push(ssrRenderComponent(_component_PostInteractive, {
				slug: "guestbook",
				mode: "guestbook"
			}, null, _parent));
			_push(`</div>`);
		};
	}
});
// pages/guestbook.vue
var _sfc_setup = guestbook_vue_vue_type_script_setup_true_lang_default.setup;
guestbook_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/guestbook.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var guestbook_default = guestbook_vue_vue_type_script_setup_true_lang_default;

export { guestbook_default as default };
//# sourceMappingURL=guestbook-0EjDpil-.mjs.map
