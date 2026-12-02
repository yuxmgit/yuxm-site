import { t as tryUseNuxtApp } from '../virtual/entry.mjs';
import { renderList } from 'vue';
import { ssrRenderList } from 'vue/server-renderer';

// node_modules/nuxt/dist/app/components/vfor.js
/**
* Upper bound on `v-for` iterations expanded server-side in a server component or island.
* Island props are attacker-controllable, so a large numeric `v-for` source is a
* memory-amplification vector; this caps it.
*
* @internal
*/
var MAX_VFOR_LENGTH = 1e4;
/**
* Clamp a numeric `v-for` source before iteration. Only numbers are bounded (the
* amplification vector); other sources are returned unchanged.
*
* @internal
*/
function vforBound(source) {
	if (typeof source !== "number" || source <= 1e4) return source;
	return MAX_VFOR_LENGTH;
}

// node_modules/nuxt/dist/app/components/render-list.js
function bound(source) {
	if (typeof source === "number" && source > 1e4 && tryUseNuxtApp()?.ssrContext?.islandContext) return vforBound(source);
	return source;
}
/**
* `renderList` from `vue`, with numeric sources clamped to `MAX_VFOR_LENGTH`
* while rendering a server component or island.
*
* @internal
*/
var renderList$2 = ((source, ...rest) => renderList(bound(source), ...rest));
/**
* `ssrRenderList` from `vue/server-renderer`, with numeric sources clamped to
* `MAX_VFOR_LENGTH` while rendering a server component or island.
*
* @internal
*/
function ssrRenderList$2(source, renderItem) {
	ssrRenderList(bound(source), renderItem);
}

export { renderList$2 as r, ssrRenderList$2 as s };
//# sourceMappingURL=render-list-DT6psLkE.mjs.map
