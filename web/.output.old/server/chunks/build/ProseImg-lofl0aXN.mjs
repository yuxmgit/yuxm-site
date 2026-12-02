import { f as useRuntimeConfig } from '../virtual/entry.mjs';
import { computed, createVNode, resolveDynamicComponent, unref, mergeProps, useSSRContext } from 'vue';
import { Z as withLeadingSlash, Y as withTrailingSlash, H as joinURL } from '../_/nitro.mjs';
import { ssrRenderVNode } from 'vue/server-renderer';
import 'nostics';
import 'nostics/formatters/ansi';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'vue-router';
import 'unhead/plugins';
import 'unhead/utils';
import 'lucide-vue-next';
import 'unhead/legacy';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import 'better-sqlite3';

// node_modules/@nuxtjs/mdc/dist/runtime/components/prose/ProseImg.vue
var _sfc_main = {
	__name: "ProseImg",
	__ssrInlineRender: true,
	props: {
		src: {
			type: String,
			default: ""
		},
		alt: {
			type: String,
			default: ""
		},
		width: {
			type: [String, Number],
			default: void 0
		},
		height: {
			type: [String, Number],
			default: void 0
		}
	},
	setup(__props) {
		const props = __props;
		const refinedSrc = computed(() => {
			if (props.src?.startsWith("/") && !props.src.startsWith("//")) {
				const _base = withLeadingSlash(withTrailingSlash(useRuntimeConfig().app.baseURL));
				if (_base !== "/" && !props.src.startsWith(_base)) return joinURL(_base, props.src);
			}
			return props.src;
		});
		return (_ctx, _push, _parent, _attrs) => {
			ssrRenderVNode(_push, createVNode(resolveDynamicComponent(unref("img")), mergeProps({
				src: unref(refinedSrc),
				alt: props.alt,
				width: props.width,
				height: props.height
			}, _attrs), null), _parent);
		};
	}
};
var _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("node_modules/@nuxtjs/mdc/dist/runtime/components/prose/ProseImg.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=ProseImg-lofl0aXN.mjs.map
