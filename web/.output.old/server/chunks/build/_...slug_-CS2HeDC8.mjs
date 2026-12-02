import process from 'node:process';globalThis._importMeta_=globalThis._importMeta_||{url:"file:///_entry.js",env:process.env};import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { L as LearningProgress_default } from './LearningProgress-CCCwMiI-.mjs';
import { b as useRoute, $ as $fetch$1, c as createError$2, e as useSeoMeta, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { P as PostInteractive_default } from './PostInteractive-CASoI45c.mjs';
import { A as ArticleCard_default } from './ArticleCard-DZtuT83w.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { q as queryCollection } from './client-B88x1zYE.mjs';
import { a as toArticleMeta } from './useArticleMeta-DejhgLlm.mjs';
import { r as renderMarkdown, e as extractToc } from './useMarkdown-LXnUCZ9t.mjs';
import { g as getCategory, a as getSeries } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, computed, withAsyncContext, ref, mergeProps, unref, withCtx, createTextVNode, toDisplayString, createVNode, toRaw, resolveComponent, defineAsyncComponent, h, getCurrentInstance, reactive, watch, Text, Comment, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderStyle, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrRenderAttr, ssrRenderSlot } from 'vue/server-renderer';
import { ChevronRight, Calendar, Clock, Eye, Tag, ChevronLeft, ListTree } from 'lucide-vue-next';
import { U as pascalCase, V as kebabCase, d as destr } from '../_/nitro.mjs';
import { toHast } from 'minimark/hast';
import { find, html } from 'property-information';
import 'nostics';
import 'nostics/formatters/ansi';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'vue-router';
import 'unhead/plugins';
import 'unhead/utils';
import 'marked';
import 'sanitize-html';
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

// node_modules/@nuxtjs/mdc/dist/runtime/parser/utils/html-tags-list.js
var html_tags_list_default = /* @__PURE__ */ new Set([
	"a",
	"abbr",
	"address",
	"area",
	"article",
	"aside",
	"audio",
	"b",
	"base",
	"bdi",
	"bdo",
	"blockquote",
	"body",
	"br",
	"button",
	"canvas",
	"caption",
	"cite",
	"code",
	"col",
	"colgroup",
	"data",
	"datalist",
	"dd",
	"del",
	"details",
	"dfn",
	"dialog",
	"div",
	"dl",
	"dt",
	"em",
	"embed",
	"fieldset",
	"figcaption",
	"figure",
	"footer",
	"form",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"head",
	"header",
	"hgroup",
	"hr",
	"html",
	"i",
	"iframe",
	"img",
	"input",
	"ins",
	"kbd",
	"label",
	"legend",
	"li",
	"link",
	"main",
	"map",
	"mark",
	"math",
	"menu",
	"menuitem",
	"meta",
	"meter",
	"nav",
	"noscript",
	"object",
	"ol",
	"optgroup",
	"option",
	"output",
	"p",
	"param",
	"picture",
	"pre",
	"progress",
	"q",
	"rb",
	"rp",
	"rt",
	"rtc",
	"ruby",
	"s",
	"samp",
	"script",
	"section",
	"select",
	"slot",
	"small",
	"source",
	"span",
	"strong",
	"style",
	"sub",
	"summary",
	"sup",
	"svg",
	"table",
	"tbody",
	"td",
	"template",
	"textarea",
	"tfoot",
	"th",
	"thead",
	"time",
	"title",
	"tr",
	"track",
	"u",
	"ul",
	"var",
	"video",
	"wbr"
]);
// node_modules/@nuxtjs/mdc/dist/runtime/utils/node.js
var TEXT_TAGS = [
	"p",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"li"
];
function isTag(vnode, tag) {
	if (vnode.type === tag) return true;
	if (typeof vnode.type === "object" && vnode.type.tag === tag) return true;
	if (vnode.tag === tag) return true;
	return false;
}
function isText(vnode) {
	return isTag(vnode, "text") || isTag(vnode, Symbol.for("v-txt"));
}
function nodeChildren(node) {
	if (Array.isArray(node.children) || typeof node.children === "string") return node.children;
	if (typeof node.children?.default === "function") return node.children.default();
	return [];
}
function nodeTextContent(node) {
	if (!node) return "";
	if (Array.isArray(node)) return node.map(nodeTextContent).join("");
	if (isText(node)) return node.value || node.children || "";
	const children = nodeChildren(node);
	if (Array.isArray(children)) return children.map(nodeTextContent).filter(Boolean).join("");
	return "";
}
function unwrap(vnode, tags = []) {
	if (Array.isArray(vnode)) return vnode.flatMap((node) => unwrap(node, tags));
	let result = vnode;
	if (tags.some((tag) => tag === "*" || isTag(vnode, tag))) {
		result = nodeChildren(vnode) || vnode;
		if (!Array.isArray(result) && TEXT_TAGS.some((tag) => isTag(vnode, tag))) result = [result];
	}
	return result;
}
function _flatUnwrap(vnodes, tags = []) {
	vnodes = Array.isArray(vnodes) ? vnodes : [vnodes];
	if (!tags.length) return vnodes;
	return vnodes.flatMap((vnode) => _flatUnwrap(unwrap(vnode, [tags[0]]), tags.slice(1))).filter((vnode) => !(isText(vnode) && nodeTextContent(vnode).trim() === ""));
}
function flatUnwrap(vnodes, tags = []) {
	if (typeof tags === "string") tags = tags.split(/[,\s]/).map((tag) => tag.trim()).filter(Boolean);
	if (!tags.length) return vnodes;
	return _flatUnwrap(vnodes, tags).reduce((acc, item) => {
		if (isText(item)) {
			if (typeof acc[acc.length - 1] === "string") acc[acc.length - 1] += item.children;
			else acc.push(item.children);
		} else acc.push(item);
		return acc;
	}, []);
}
// node_modules/@nuxtjs/mdc/dist/runtime/utils/index.js
function pick(obj, keys) {
	return keys.reduce((acc, key) => {
		const value = get(obj, key);
		if (value !== void 0) acc[key] = value;
		return acc;
	}, {});
}
function get(obj, key) {
	return key.split(".").reduce((acc, k) => acc && acc[k], obj);
}
// node_modules/@nuxtjs/mdc/dist/runtime/parser/utils/props.js
var unsafeTags = ["object"];
var unsafeAttributes = [
	"srcdoc",
	"formaction",
	"innerhtml",
	"outerhtml"
];
var unsafeLinkPrefix = [
	"javascript:",
	"data:text/html",
	"vbscript:",
	"data:text/javascript",
	"data:text/vbscript",
	"data:text/css",
	"data:text/plain",
	"data:text/xml"
];
function isAnchorLinkAllowed(value) {
	const urlSanitized = decodeURIComponent(value).replace(/&#x([0-9a-f]+);?/gi, "").replace(/&#(\d+);?/g, "").replace(/&[a-z]+;?/gi, "");
	try {
		const url = new URL(urlSanitized, "http://example.com");
		if (url.origin === "http://example.com") return true;
		if (unsafeLinkPrefix.some((prefix) => url.href.toLowerCase().startsWith(prefix))) return false;
	} catch {
		return false;
	}
	return true;
}
var componentSelectors = [
	"as",
	"is",
	"tag"
];
var rxSafeSelectorName = /^[a-z][\w-]*$/i;
var unsafeSelectorTags = /* @__PURE__ */ new Set([
	"script",
	"style",
	"iframe",
	"frame",
	"frameset",
	"object",
	"embed",
	"applet",
	"base",
	"link",
	"meta",
	"noscript"
]);
var componentOptionKeys = /* @__PURE__ */ new Set([
	"template",
	"render",
	"ssrrender",
	"setup",
	"extends",
	"mixins"
]);
var vueInternalKeyPrefix = "__v_";
var isComponentPropViolation = (attribute, value) => {
	const name = normalizePropName(attribute);
	if (componentSelectors.includes(name)) {
		if (typeof value !== "string") return true;
		if ((name === "as" || name === "is") && (!rxSafeSelectorName.test(value) || unsafeSelectorTags.has(value.toLowerCase()))) return true;
	}
	const seen = /* @__PURE__ */ new Set();
	const pending = [value];
	while (pending.length) {
		const current = pending.pop();
		if (typeof current !== "object" || current === null || seen.has(current)) continue;
		seen.add(current);
		for (const [key, item] of Object.entries(current)) {
			const name2 = key.toLowerCase();
			if (!Array.isArray(current) && (componentOptionKeys.has(name2) || name2.startsWith(vueInternalKeyPrefix))) return true;
			pending.push(item);
		}
	}
	return false;
};
var rxBinding = /^(?::|v-bind:)/;
function normalizePropName(attribute) {
	return attribute.toLowerCase().replace(/^(?::|v-bind:)?[.^]?/, "").replace(/^(@|v-on:)/, "on");
}
function decodeBoundValue(attribute, value) {
	if ((attribute === "v-bind" || rxBinding.test(attribute)) && typeof value === "string") try {
		return JSON.parse(value);
	} catch {
		return value;
	}
	return value;
}
var validateProp = (attribute, value) => {
	const decoded = decodeBoundValue(attribute, value);
	if (Object.entries(attribute === "v-bind" && typeof decoded === "object" && decoded !== null ? decoded : { [attribute]: decoded }).some(([key, item]) => isComponentPropViolation(key, item))) return false;
	attribute = normalizePropName(attribute);
	if (attribute.startsWith("on") || unsafeAttributes.includes(attribute)) return false;
	if (attribute === "href" || attribute === "src" || attribute === "xlinkhref" || attribute === "action") return isAnchorLinkAllowed(value);
	return true;
};
var validateProps = (type, props) => {
	if (unsafeTags.includes(type.toLowerCase())) return {};
	if (!props) return {};
	props = Object.fromEntries(Object.entries(props).filter(([name, value]) => {
		if (props?.[`:${name}`]) return false;
		const isValid = validateProp(name, value);
		if (!isValid) console.warn(`[@nuxtjs/mdc] removing unsafe attribute: ${name}="${value}"`);
		return isValid;
	}));
	if (type === "pre") {
		if (typeof props.highlights === "string") props.highlights = props.highlights.split(" ").map((i) => Number.parseInt(i));
	}
	return props;
};
// node_modules/@nuxtjs/mdc/dist/runtime/components/MDCRenderer.vue
var DEFAULT_SLOT = "default";
var rxOn = /^@|^v-on:/;
var rxBind = /^:|^v-bind:/;
var rxModel = /^v-model/;
var nativeInputs = [
	"select",
	"textarea",
	"input"
];
var specialParentTags = /* @__PURE__ */ new Set(["math", "svg"]);
var customElements = /* @__PURE__ */ new Set();
var proseComponentMap = Object.fromEntries([
	"p",
	"a",
	"blockquote",
	"code",
	"pre",
	"code",
	"em",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"hr",
	"img",
	"ul",
	"ol",
	"li",
	"strong",
	"table",
	"thead",
	"tbody",
	"td",
	"th",
	"tr",
	"script"
].map((t) => [t, `prose-${t}`]));
var dangerousTags = ["script", "base"];
var unsafeRootTags = /* @__PURE__ */ new Set([
	...dangerousTags,
	"iframe",
	"frame",
	"frameset",
	"embed",
	"object",
	"style",
	"link",
	"meta"
]);
var rxSafeTagName = /^[a-z][\w-]*$/i;
var _sfc_main$1 = defineComponent({
	name: "MDCRenderer",
	props: {
		/**
		* Content to render
		*/
		body: {
			type: Object,
			required: true
		},
		/**
		* Document meta data
		*/
		data: {
			type: Object,
			default: () => ({})
		},
		/**
		* Class(es) to bind to the component
		*/
		class: {
			type: [String, Object],
			default: void 0
		},
		/**
		* Root tag to use for rendering
		*/
		tag: {
			type: [String, Boolean],
			default: void 0
		},
		/**
		* Whether or not to render Prose components instead of HTML tags
		*/
		prose: {
			type: Boolean,
			default: void 0
		},
		/**
		* The map of custom components to use for rendering.
		*/
		components: {
			type: Object,
			default: () => ({})
		},
		/**
		* Tags to unwrap separated by spaces
		* Example: 'ul li'
		*/
		unwrap: {
			type: [Boolean, String],
			default: false
		}
	},
	async setup(props) {
		const $nuxt = (getCurrentInstance()?.appContext?.app)?.$nuxt;
		const route = $nuxt?.$route || $nuxt?._route;
		const { mdc } = $nuxt?.$config?.public || {};
		const customElementTags = mdc?.components?.customElements || mdc?.components?.custom;
		if (customElementTags) customElementTags.forEach((tag) => customElements.add(tag));
		const tags = computed(() => ({
			...mdc?.components?.prose && props.prose !== false ? proseComponentMap : {},
			...mdc?.components?.map || {},
			...Object.fromEntries(Object.entries(toRaw(props.data?.mdc?.components || {})).filter(([, value]) => typeof value === "string")),
			...props.components
		}));
		const contentKey = computed(() => {
			const components = (props.body?.children || []).map((n) => n.tag || n.type).filter((t) => !ignoreTag(t));
			return Array.from(new Set(components)).sort().join(".");
		});
		const runtimeData = reactive({ ...props.data });
		watch(() => props.data, (newData) => {
			Object.assign(runtimeData, newData);
		});
		await resolveContentComponents(props.body, { tags: tags.value });
		function updateRuntimeData(code, value) {
			const lastIndex = code.split(".").length - 1;
			return code.split(".").reduce((o, k, i) => {
				if (i == lastIndex && o) {
					o[k] = value;
					return o[k];
				}
				return typeof o === "object" ? o[k] : void 0;
			}, runtimeData);
		}
		return {
			tags,
			contentKey,
			route,
			runtimeData,
			updateRuntimeData,
			root: computed(() => {
				const component = props.data?.component;
				let tag = props.tag || component?.name || component || "div";
				let rootProps = component?.props;
				if (!props.tag && component) {
					if (typeof tag !== "string" || !rxSafeTagName.test(tag) || unsafeRootTags.has(tag.toLowerCase())) tag = "div";
					if (rootProps) rootProps = validateProps(tag, rootProps);
				}
				return {
					tag,
					props: rootProps
				};
			})
		};
	},
	render(ctx) {
		const { tags, tag, body, data, contentKey, route, unwrap, runtimeData, updateRuntimeData } = ctx;
		if (!body) return null;
		const meta = {
			...data,
			tags,
			$route: route,
			runtimeData,
			updateRuntimeData
		};
		const { tag: rootTag, props: rootProps } = ctx.root;
		const component = tag !== false ? resolveComponentInstance(rootTag) : void 0;
		return component ? h(component, {
			...rootProps,
			class: ctx.class,
			...this.$attrs,
			key: contentKey
		}, { default: defaultSlotRenderer }) : defaultSlotRenderer?.();
		function defaultSlotRenderer() {
			const defaultSlot = _renderSlots(body, h, {
				documentMeta: meta,
				parentScope: meta,
				resolveComponent: resolveComponentInstance
			});
			if (!defaultSlot?.default) return null;
			if (unwrap) return flatUnwrap(defaultSlot.default(), typeof unwrap === "string" ? unwrap.split(" ") : ["*"]);
			return defaultSlot.default();
		}
	}
});
function _renderNode(node, h2, options, keyInParent) {
	const { documentMeta, parentScope, resolveComponent } = options;
	if (node.type === "text") return h2(Text, node.value);
	if (node.type === "comment") return h2(Comment, null, node.value);
	const originalTag = node.tag;
	if (typeof originalTag !== "string") return h2(Comment, null, "invalid tag");
	const renderTag = findMappedTag(node, documentMeta.tags);
	if (node.tag === "binding") return renderBinding(node, h2, documentMeta, parentScope);
	const _resolveComponent = isUnresolvableTag(renderTag) ? (component2) => component2 : resolveComponent;
	if (dangerousTags.includes(pascalCase(renderTag).toLowerCase())) return h2("pre", { class: "mdc-renderer-dangerous-tag" }, "<" + renderTag + ">" + nodeTextContent(node) + "</" + renderTag + ">");
	const component = _resolveComponent(renderTag);
	if (typeof component === "object") component.tag = originalTag;
	const props = propsToData(node, documentMeta);
	if (keyInParent) props.key = keyInParent;
	return h2(component, props, _renderSlots(node, h2, {
		documentMeta,
		parentScope: {
			...parentScope,
			...props
		},
		resolveComponent: _resolveComponent
	}));
}
function _renderSlots(node, h2, options) {
	const { documentMeta, parentScope, resolveComponent } = options;
	const slotNodes = (node.children || []).reduce((data, node2) => {
		if (!isTemplate(node2)) {
			data[DEFAULT_SLOT].children.push(node2);
			return data;
		}
		const slotName = getSlotName(node2);
		data[slotName] = data[slotName] || {
			props: {},
			children: []
		};
		if (node2.type === "element") {
			data[slotName].props = node2.props;
			data[slotName].children.push(...node2.children || []);
		}
		return data;
	}, { [DEFAULT_SLOT]: {
		props: {},
		children: []
	} });
	return Object.entries(slotNodes).reduce((slots2, [name, { props, children: children2 }]) => {
		if (!children2.length) return slots2;
		slots2[name] = (data = {}) => {
			const scopedProps = pick(data, Object.keys(props || {}));
			let vNodes = children2.map((child, index) => {
				return _renderNode(child, h2, {
					documentMeta,
					parentScope: {
						...parentScope,
						...scopedProps
					},
					resolveComponent
				}, String(child.props?.key || index));
			});
			if (props?.unwrap) vNodes = flatUnwrap(vNodes, props.unwrap);
			return mergeTextNodes(vNodes);
		};
		return slots2;
	}, {});
}
function renderBinding(node, h2, documentMeta, parentScope = {}) {
	const data = {
		...documentMeta.runtimeData,
		...parentScope,
		$document: documentMeta,
		$doc: documentMeta
	};
	const value = (node.props?.value.trim().split(/\.|\[(\d+)\]/).filter(Boolean)).reduce((data2, key) => {
		if (data2 && key in data2) {
			if (typeof data2[key] === "function") return data2[key]();
			else return data2[key];
		}
	}, data);
	const defaultValue = node.props?.defaultValue;
	return h2(Text, value ?? defaultValue ?? "");
}
function propsToData(node, documentMeta) {
	const { tag = "", props = {} } = node;
	const data = Object.keys(props).reduce(function(data2, key) {
		if (key === "__ignoreMap") return data2;
		const value = props[key];
		if (rxModel.test(key)) return propsToDataRxModel(key, value, data2, documentMeta, { native: nativeInputs.includes(tag) });
		if (key === "v-bind") return propsToDataVBind(key, value, data2, documentMeta);
		if (rxOn.test(key)) return propsToDataRxOn(key, value, data2, documentMeta);
		if (rxBind.test(key)) return propsToDataRxBind(key, value, data2, documentMeta);
		const { attribute } = find(html, key);
		if (Array.isArray(value) && value.every((v) => typeof v === "string")) {
			data2[attribute] = value.join(" ");
			return data2;
		}
		data2[attribute] = value;
		return data2;
	}, {});
	return Object.fromEntries(Object.entries(data).filter(([key, value]) => !isComponentPropViolation(key, value)));
}
function propsToDataRxModel(key, value, data, documentMeta, { native }) {
	const propName = key.match(/^v-model:([^=]+)/)?.[1] || "modelValue";
	const field = native ? "value" : propName;
	const event = native ? "onInput" : `onUpdate:${propName}`;
	data[field] = evalInContext(value, documentMeta.runtimeData);
	data[event] = (e) => {
		documentMeta.updateRuntimeData(value, native ? e.target?.value : e);
	};
	return data;
}
function propsToDataVBind(_key, value, data, documentMeta) {
	const val = evalInContext(value, documentMeta);
	data = Object.assign(data, val);
	return data;
}
function propsToDataRxOn(key, value, data, documentMeta) {
	key = key.replace(rxOn, "");
	data.on = data.on || {};
	data.on[key] = () => evalInContext(value, documentMeta);
	return data;
}
function propsToDataRxBind(key, value, data, documentMeta) {
	key = key.replace(rxBind, "");
	data[key] = evalInContext(value, documentMeta);
	return data;
}
var resolveComponentInstance = (component) => {
	if (typeof component === "string") {
		if (ignoreTag(component)) return component;
		const _component = resolveComponent(pascalCase(component), false);
		if (!component || _component?.name === "AsyncComponentWrapper") return _component;
		if (typeof _component === "string") return _component;
		if ("setup" in _component) return defineAsyncComponent(() => new Promise((resolve) => resolve(_component)));
		return _component;
	}
	return component;
};
function evalInContext(code, context) {
	const result = code.split(".").reduce((o, k) => typeof o === "object" ? o[k] : void 0, context);
	return typeof result === "undefined" ? destr(code) : result;
}
function getSlotName(node) {
	let name = "";
	for (const propName of Object.keys(node.props || {})) {
		if (!propName.startsWith("#") && !propName.startsWith("v-slot:")) continue;
		name = propName.split(/[:#]/, 2)[1];
		break;
	}
	return name || DEFAULT_SLOT;
}
function isTemplate(node) {
	return node.tag === "template";
}
function isUnresolvableTag(tag) {
	return specialParentTags.has(tag);
}
function mergeTextNodes(nodes) {
	const mergedNodes = [];
	for (const node of nodes) {
		const previousNode = mergedNodes[mergedNodes.length - 1];
		if (node.type === Text && previousNode?.type === Text) previousNode.children = previousNode.children + node.children;
		else mergedNodes.push(node);
	}
	return mergedNodes;
}
async function resolveContentComponents(body, meta) {
	if (!body) return;
	const components = Array.from(new Set(loadComponents(body, meta)));
	await Promise.all(components.map(async (c) => {
		if (c?.render || c?.ssrRender || c?.__ssrInlineRender) return;
		const resolvedComponent = resolveComponentInstance(c);
		if (resolvedComponent?.__asyncLoader && !resolvedComponent.__asyncResolved) await resolvedComponent.__asyncLoader();
	}));
	function loadComponents(node, documentMeta) {
		const tag = node.tag;
		if (node.type === "text" || tag === "binding" || node.type === "comment" || node.type !== "root" && typeof tag !== "string") return [];
		const renderTag = findMappedTag(node, documentMeta.tags);
		if (isUnresolvableTag(renderTag)) return [];
		const components2 = [];
		if (node.type !== "root" && !ignoreTag(renderTag)) components2.push(renderTag);
		for (const child of node.children || []) components2.push(...loadComponents(child, documentMeta));
		return components2;
	}
}
function findMappedTag(node, tags) {
	const tag = node.tag;
	if (!tag || typeof node.props?.__ignoreMap !== "undefined") return tag;
	return tags[tag] || tags[pascalCase(tag)] || tags[kebabCase(node.tag)] || tag;
}
function ignoreTag(tag) {
	return (typeof tag === "string" ? customElements.has(tag) : false) || html_tags_list_default.has(tag);
}
var _sfc_setup$2 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("node_modules/@nuxtjs/mdc/dist/runtime/components/MDCRenderer.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var MDCRenderer_default = Object.assign(_sfc_main$1, { __name: "MDCRenderer" });
// virtual:nuxt:node_modules%2F.cache%2Fnuxt%2F.nuxt%2Fcontent%2Fcomponents.ts
var pickExport = (mod, exportName, componentName, path) => {
	const resolved = exportName === "default" ? mod?.default : mod?.[exportName];
	if (!resolved) throw new Error(`[nuxt-content] Missing export "${exportName}" for component "${componentName}" in "${path}".`);
	return resolved;
};
var localComponentLoaders = {
	Callout: () => import('./Callout-Be-XAYkr.mjs').then((m) => pickExport(m, "default", "Callout", "./../../../../../components/content/Callout.vue")),
	ProsePre: () => import('./ProsePre-B4k7cTO_.mjs').then((m) => pickExport(m, "default", "ProsePre", "./../../../../../components/ProsePre.vue"))
};
var globalComponents = [
	"ProseA",
	"ProseBlockquote",
	"ProseCode",
	"ProseEm",
	"ProseH1",
	"ProseH2",
	"ProseH3",
	"ProseH4",
	"ProseH5",
	"ProseH6",
	"ProseHr",
	"ProseImg",
	"ProseLi",
	"ProseOl",
	"ProseP",
	"ProseScript",
	"ProseStrong",
	"ProseTable",
	"ProseTbody",
	"ProseTd",
	"ProseTh",
	"ProseThead",
	"ProseTr",
	"ProseUl"
];
var localComponents = ["Callout", "ProsePre"];
// node_modules/@nuxt/content/dist/runtime/components/ContentRenderer.vue
var _sfc_main = {
	__name: "ContentRenderer",
	__ssrInlineRender: true,
	props: {
		/**
		* Content to render
		*/
		value: {
			type: Object,
			required: true
		},
		/**
		* Render only the excerpt
		*/
		excerpt: {
			type: Boolean,
			default: false
		},
		/**
		* Root tag to use for rendering
		*/
		tag: {
			type: String,
			default: "div"
		},
		/**
		* The map of custom components to use for rendering.
		*/
		components: {
			type: Object,
			default: () => ({})
		},
		data: {
			type: Object,
			default: () => ({})
		},
		/**
		* Whether or not to render Prose components instead of HTML tags
		*/
		prose: {
			type: Boolean,
			default: void 0
		},
		/**
		* Root tag to use for rendering
		*/
		class: {
			type: [String, Object],
			default: void 0
		},
		/**
		* Tags to unwrap separated by spaces
		* Example: 'ul li'
		*/
		unwrap: {
			type: [Boolean, String],
			default: false
		}
	},
	setup(__props) {
		const renderFunctions = [
			"render",
			"ssrRender",
			"__ssrInlineRender"
		];
		const props = __props;
		const debug = globalThis._importMeta_.preview;
		const body = computed(() => {
			let body2 = props.value.body || props.value;
			if (props.excerpt && props.value.excerpt) body2 = props.value.excerpt;
			if (body2.type === "minimal" || body2.type === "minimark") return toHast({
				type: "minimark",
				value: body2.value
			});
			return body2;
		});
		const isEmpty = computed(() => !body.value?.children?.length);
		const data = computed(() => {
			const { body: body2, excerpt, ...data2 } = props.value;
			return {
				...data2,
				...props.data
			};
		});
		const proseComponentMap = Object.fromEntries([
			"p",
			"a",
			"blockquote",
			"code",
			"pre",
			"code",
			"em",
			"h1",
			"h2",
			"h3",
			"h4",
			"h5",
			"h6",
			"hr",
			"img",
			"ul",
			"ol",
			"li",
			"strong",
			"table",
			"thead",
			"tbody",
			"td",
			"th",
			"tr",
			"script"
		].map((t) => [t, `prose-${t}`]));
		const { mdc } = useRuntimeConfig().public || {};
		const propsDataMDC = computed(() => props.data.mdc);
		const tags = computed(() => ({
			...mdc?.components?.prose && props.prose !== false ? proseComponentMap : {},
			...mdc?.components?.map || {},
			...toRaw(propsDataMDC.value?.components || {}),
			...props.components
		}));
		const componentsMap = computed(() => {
			return body.value ? resolveContentComponents(body.value, { tags: tags.value }) : {};
		});
		const asyncLocalComponents = /* @__PURE__ */ new Map();
		const asyncWrappedComponents = /* @__PURE__ */ new WeakMap();
		function resolveVueComponent(component) {
			let _component = component;
			if (typeof component === "string") {
				if (html_tags_list_default.has(component)) return component;
				const pascalName = pascalCase(component);
				if (globalComponents.includes(pascalName)) _component = resolveComponent(component, false);
				else if (localComponents.includes(pascalName)) {
					let asyncComponent = asyncLocalComponents.get(pascalName);
					if (!asyncComponent) {
						const loader = localComponentLoaders[pascalName];
						asyncComponent = loader ? defineAsyncComponent(loader) : void 0;
						if (asyncComponent) asyncLocalComponents.set(pascalName, asyncComponent);
					}
					_component = asyncComponent;
				}
				if (typeof _component === "string") return _component;
			}
			if (!_component) return _component;
			const componentObject = _component;
			if ("__asyncLoader" in componentObject) return componentObject;
			if ("setup" in componentObject) {
				let asyncComponent = asyncWrappedComponents.get(componentObject);
				if (!asyncComponent) {
					asyncComponent = defineAsyncComponent(() => Promise.resolve(componentObject));
					asyncWrappedComponents.set(componentObject, asyncComponent);
				}
				return asyncComponent;
			}
			return componentObject;
		}
		function resolveContentComponents(body2, meta) {
			if (!body2) return;
			const components = Array.from(new Set(loadComponents(body2, meta)));
			const result = {};
			for (const [tag, component] of components) {
				if (result[tag]) continue;
				if (typeof component === "object" && renderFunctions.some((fn) => Object.hasOwnProperty.call(component, fn))) {
					result[tag] = component;
					continue;
				}
				result[tag] = resolveVueComponent(component);
			}
			return result;
		}
		function loadComponents(node, documentMeta) {
			const tag = node.tag;
			if (node.type === "text" || tag === "binding" || node.type === "comment") return [];
			const renderTag = findMappedTag(node, documentMeta.tags);
			const components2 = [];
			if (node.type !== "root" && !html_tags_list_default.has(renderTag)) components2.push([tag, renderTag]);
			for (const child of node.children || []) components2.push(...loadComponents(child, documentMeta));
			return components2;
		}
		function findMappedTag(node, tags2) {
			const tag = node.tag;
			if (!tag || typeof node.props?.__ignoreMap !== "undefined") return tag;
			return tags2[tag] || tags2[pascalCase(tag)] || tags2[kebabCase(node.tag)] || tag;
		}
		return (_ctx, _push, _parent, _attrs) => {
			if (!isEmpty.value) _push(ssrRenderComponent(MDCRenderer_default, mergeProps({
				body: body.value,
				data: data.value,
				class: props.class,
				tag: props.tag,
				prose: props.prose,
				unwrap: props.unwrap,
				components: componentsMap.value,
				"data-content-id": unref(debug) ? __props.value.id : void 0
			}, _attrs), null, _parent));
			else ssrRenderSlot(_ctx.$slots, "empty", {
				body: body.value,
				data: data.value,
				dataContentId: unref(debug) ? __props.value.id : void 0
			}, null, _push, _parent);
		};
	}
};
var _sfc_setup$1 = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("node_modules/@nuxt/content/dist/runtime/components/ContentRenderer.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
// pages/posts/[...slug].vue?vue&type=script&setup=true&lang.ts
var ____slug__vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "[...slug]",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const route = useRoute();
		const config = useRuntimeConfig();
		const contentPath = computed(() => route.params.slug.join("/"));
		const { data: dbResp } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`post-db-${contentPath.value}`, async () => {
			try {
				const res = await $fetch$1(`/api/posts/${contentPath.value}`, { baseURL: config.public.apiBase });
				return res.code === 0 ? res.data : null;
			} catch {
				return null;
			}
		})), __temp = await __temp, __restore(), __temp);
		const dbArticle = computed(() => dbResp.value);
		const { data: doc, error } = ([__temp, __restore] = withAsyncContext(() => useAsyncData(`post-${contentPath.value}`, () => queryCollection("content").path(`/${contentPath.value}`).first())), __temp = await __temp, __restore(), __temp);
		if (!dbArticle.value && (error.value || !doc.value)) throw createError$2({
			statusCode: 404,
			statusMessage: "文章不存在",
			fatal: true
		});
		const article = computed(() => {
			if (dbArticle.value) return {
				title: dbArticle.value.title,
				description: dbArticle.value.description,
				category: dbArticle.value.category,
				series: dbArticle.value.series || void 0,
				seriesOrder: dbArticle.value.seriesOrder ?? void 0,
				tags: dbArticle.value.tags,
				date: (dbArticle.value.date || "").slice(0, 10),
				sourceRepo: dbArticle.value.sourceRepo || void 0,
				slug: dbArticle.value.slug
			};
			return toArticleMeta(doc.value);
		});
		const dbHtml = computed(() => dbArticle.value ? renderMarkdown(dbArticle.value.contentMd) : "");
		const category = computed(() => getCategory(article.value?.category || ""));
		const series = computed(() => article.value?.series ? getSeries(article.value.series) : void 0);
		const readingMinutes = computed(() => {
			const text = dbArticle.value?.contentMd || JSON.stringify(doc.value?.body || "");
			return Math.max(1, Math.ceil(text.length / 400));
		});
		const { data: siblings } = ([__temp, __restore] = withAsyncContext(() => useAsyncData(`post-siblings-${contentPath.value}`, () => queryCollection("content").where("series", "=", article.value?.series || "__none__").select("title", "path", "seriesOrder", "date").order("seriesOrder", "ASC").order("date", "ASC").all())), __temp = await __temp, __restore(), __temp);
		const { data: relatedDocs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData(`related-${contentPath.value}`, () => queryCollection("content").select("title", "description", "category", "series", "seriesOrder", "tags", "date", "path").all())), __temp = await __temp, __restore(), __temp);
		const relatedArticles = computed(() => {
			const cur = article.value;
			if (!cur) return [];
			return (relatedDocs.value || []).map((d) => toArticleMeta(d)).filter((a) => a !== null).filter((a) => a.slug !== cur.slug).map((a) => {
				let score = 0;
				if (a.category === cur.category) score += 2;
				if (a.series && a.series === cur.series) score += 3;
				score += a.tags.filter((t) => cur.tags.includes(t)).length;
				return {
					a,
					score
				};
			}).filter((x) => x.score > 0).sort((x, y) => y.score - x.score || (y.a.date || "").localeCompare(x.a.date || "")).slice(0, 3).map((x) => x.a);
		});
		/** 系列总章节数（学习进度组件算徽章用） */
		const seriesTotal = computed(() => article.value?.series ? (relatedDocs.value || []).filter((d) => d.series === article.value?.series).length : void 0);
		const READING_SCALES = [
			.9,
			1,
			1.15
		];
		const readingScale = ref(1);
		const siblingList = computed(() => (siblings.value || []).map((d) => toArticleMeta(d)).filter(Boolean));
		const currentIndex = computed(() => siblingList.value.findIndex((a) => a?.slug === article.value?.slug));
		const prevArticle = computed(() => currentIndex.value > 0 ? siblingList.value[currentIndex.value - 1] : null);
		const nextArticle = computed(() => currentIndex.value >= 0 && currentIndex.value < siblingList.value.length - 1 ? siblingList.value[currentIndex.value + 1] : null);
		const toc = computed(() => {
			if (dbArticle.value) return extractToc(dbArticle.value.contentMd);
			const links = doc.value?.body?.toc?.links || [];
			const items = [];
			const walk = (ls) => {
				for (const l of ls) {
					items.push({
						id: l.id,
						text: l.text,
						level: l.depth >= 3 ? 3 : 2
					});
					if (l.children?.length) walk(l.children);
				}
			};
			walk(links);
			return items;
		});
		const progress = ref(0);
		const activeId = ref("");
		const views = ref(null);
		useSeoMeta({
			title: () => `${article.value?.title} | 虞先森的技术站`,
			description: () => article.value?.description || ""
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			const _component_LearningProgress = LearningProgress_default;
			const _component_ContentRenderer = _sfc_main;
			const _component_PostInteractive = PostInteractive_default;
			const _component_ArticleCard = ArticleCard_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "relative mx-auto flex max-w-6xl gap-8 px-4 py-8 animate-fade-in" }, _attrs))}><div class="fixed inset-x-0 top-16 z-40 h-0.5 bg-transparent"><div class="h-full bg-gradient-to-r from-primary-brand to-cyan-400 transition-[width] duration-150 ease-out" style="${ssrRenderStyle({ width: `${unref(progress)}%` })}"></div></div><article class="min-w-0 flex-1"><div class="doc-hero mb-8 animate-fade-in-up"><div class="relative z-10"><nav class="mb-4 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/",
				class: "hover:text-primary-brand"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`首页`);
					else return [createTextVNode("首页")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(unref(ChevronRight), { class: "h-3.5 w-3.5" }, null, _parent));
			if (unref(category)) _push(ssrRenderComponent(_component_NuxtLink, {
				to: `/category/${unref(category).key}`,
				class: "hover:text-primary-brand"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${ssrInterpolate(unref(category).name)}`);
					else return [createTextVNode(toDisplayString(unref(category).name), 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			if (unref(series)) {
				_push(`<!--[-->`);
				_push(ssrRenderComponent(unref(ChevronRight), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: `/series/${unref(series).key}`,
					class: "hover:text-primary-brand"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(unref(series).title)}`);
						else return [createTextVNode(toDisplayString(unref(series).title), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<!--]-->`);
			} else _push(`<!---->`);
			_push(`</nav><div class="mb-3 flex flex-wrap items-center gap-2">`);
			if (unref(dbArticle)) _push(`<span class="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-600 dark:bg-sky-900/30 dark:text-sky-400">在线文章</span>`);
			else _push(`<span class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" title="本站自身的技术实践">本站实际使用的方案</span>`);
			if (unref(series)) _push(`<span class="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">${ssrInterpolate(unref(series).title)} #${ssrInterpolate(unref(article)?.seriesOrder)}</span>`);
			else _push(`<!---->`);
			_push(`</div><h1 class="mb-3 text-2xl font-bold leading-snug md:text-3xl">${ssrInterpolate(unref(article)?.title)}</h1>`);
			if (unref(article)?.description) _push(`<p class="mb-4 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">${ssrInterpolate(unref(article).description)}</p>`);
			else _push(`<!---->`);
			_push(`<div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400"><span class="flex items-center gap-1">`);
			_push(ssrRenderComponent(unref(Calendar), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`${ssrInterpolate(unref(article)?.date)}</span><span class="flex items-center gap-1">`);
			_push(ssrRenderComponent(unref(Clock), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(`约 ${ssrInterpolate(unref(readingMinutes))} 分钟</span>`);
			if (unref(views) !== null) {
				_push(`<span class="flex items-center gap-1">`);
				_push(ssrRenderComponent(unref(Eye), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`${ssrInterpolate(unref(views))} 阅读</span>`);
			} else _push(`<!---->`);
			_push(`<span class="flex items-center gap-1.5"> 字号 <!--[-->`);
			ssrRenderList$2(READING_SCALES, (s, i) => {
				_push(`<button class="${ssrRenderClass([unref(readingScale) === s ? "border-primary-brand text-primary-brand" : "border-slate-200 text-slate-400 hover:text-slate-600 dark:border-slate-600 dark:hover:text-slate-200", "cursor-pointer rounded border px-1.5 py-0.5 transition-colors"])}">${ssrInterpolate([
					"小",
					"中",
					"大"
				][i])}</button>`);
			});
			_push(`<!--]--></span>`);
			_push(ssrRenderComponent(_component_LearningProgress, {
				slug: unref(contentPath),
				series: unref(article)?.series,
				"series-total": unref(seriesTotal)
			}, null, _parent));
			if (unref(article)?.tags?.length) {
				_push(`<span class="flex flex-wrap items-center gap-1">`);
				_push(ssrRenderComponent(unref(Tag), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`<!--[-->`);
				ssrRenderList$2(unref(article).tags, (t) => {
					_push(`<span class="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-700 dark:text-slate-300">#${ssrInterpolate(t)}</span>`);
				});
				_push(`<!--]--></span>`);
			} else _push(`<!---->`);
			if (unref(article)?.sourceRepo) _push(`<a${ssrRenderAttr("href", unref(article).sourceRepo)} target="_blank" rel="noopener" class="text-primary-brand hover:underline">配套仓库 →</a>`);
			else _push(`<!---->`);
			_push(`</div></div></div><div class="prose-nuxt transition-[font-size]" style="${ssrRenderStyle({ fontSize: `${unref(readingScale)}rem` })}">`);
			if (!unref(dbArticle)) _push(ssrRenderComponent(_component_ContentRenderer, { value: unref(doc) }, null, _parent));
			else _push(`<div>${unref(dbHtml) ?? ""}</div>`);
			_push(`</div>`);
			if (unref(prevArticle) || unref(nextArticle)) {
				_push(`<div class="mt-10 grid grid-cols-1 gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-700">`);
				if (unref(prevArticle)) _push(ssrRenderComponent(_component_NuxtLink, {
					to: `/posts/${unref(prevArticle).slug}`,
					class: "site-card group p-4"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<span class="flex items-center gap-1 text-xs text-slate-400"${_scopeId}>`);
							_push(ssrRenderComponent(unref(ChevronLeft), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
							_push(`上一篇</span><span class="mt-1 block text-sm font-medium group-hover:text-primary-brand"${_scopeId}>${ssrInterpolate(unref(prevArticle).title)}</span>`);
						} else return [createVNode("span", { class: "flex items-center gap-1 text-xs text-slate-400" }, [createVNode(unref(ChevronLeft), { class: "h-3.5 w-3.5" }), createTextVNode("上一篇")]), createVNode("span", { class: "mt-1 block text-sm font-medium group-hover:text-primary-brand" }, toDisplayString(unref(prevArticle).title), 1)];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				if (unref(nextArticle)) _push(ssrRenderComponent(_component_NuxtLink, {
					to: `/posts/${unref(nextArticle).slug}`,
					class: "site-card group p-4 sm:text-right"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<span class="flex items-center gap-1 text-xs text-slate-400 sm:justify-end"${_scopeId}>下一篇`);
							_push(ssrRenderComponent(unref(ChevronRight), { class: "h-3.5 w-3.5" }, null, _parent, _scopeId));
							_push(`</span><span class="mt-1 block text-sm font-medium group-hover:text-primary-brand"${_scopeId}>${ssrInterpolate(unref(nextArticle).title)}</span>`);
						} else return [createVNode("span", { class: "flex items-center gap-1 text-xs text-slate-400 sm:justify-end" }, [createTextVNode("下一篇"), createVNode(unref(ChevronRight), { class: "h-3.5 w-3.5" })]), createVNode("span", { class: "mt-1 block text-sm font-medium group-hover:text-primary-brand" }, toDisplayString(unref(nextArticle).title), 1)];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(ssrRenderComponent(_component_PostInteractive, { slug: unref(contentPath) }, null, _parent));
			if (unref(relatedArticles).length) {
				_push(`<section class="mt-10 border-t border-slate-200 pt-8 dark:border-slate-700"><h2 class="mb-4 text-lg font-semibold">相关文章</h2><div class="grid grid-cols-1 gap-4 sm:grid-cols-3"><!--[-->`);
				ssrRenderList$2(unref(relatedArticles), (a) => {
					_push(ssrRenderComponent(_component_ArticleCard, {
						key: a.slug,
						article: a
					}, null, _parent));
				});
				_push(`<!--]--></div></section>`);
			} else _push(`<!---->`);
			_push(`</article><aside class="hidden w-60 shrink-0 xl:block"><div class="sticky top-24 max-h-[calc(100vh-7rem)] space-y-6 overflow-y-auto pl-4">`);
			if (unref(toc).length) {
				_push(`<div><p class="doc-nav-title flex items-center gap-1.5">`);
				_push(ssrRenderComponent(unref(ListTree), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`本页目录</p><div class="mb-2 h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div class="h-full rounded-full bg-primary-brand transition-[width] duration-150" style="${ssrRenderStyle({ width: `${unref(progress)}%` })}"></div></div><ul class="space-y-0.5 border-l border-slate-200 dark:border-slate-700"><!--[-->`);
				ssrRenderList$2(unref(toc), (item) => {
					_push(`<li><a${ssrRenderAttr("href", `#${item.id}`)} class="${ssrRenderClass([[item.level === 3 ? "pl-6" : "pl-3", unref(activeId) === item.id ? "font-semibold text-primary-brand" : "text-slate-500 dark:text-slate-400"], "relative block py-1 text-xs leading-relaxed transition-colors hover:text-primary-brand"])}">`);
					if (unref(activeId) === item.id) _push(`<span class="absolute -left-px inset-y-0.5 w-[2px] rounded-full bg-primary-brand"></span>`);
					else _push(`<!---->`);
					_push(` ${ssrInterpolate(item.text)}</a></li>`);
				});
				_push(`<!--]--></ul></div>`);
			} else _push(`<!---->`);
			if (unref(series) && unref(siblingList).length) {
				_push(`<div><p class="doc-nav-title">系列章节 · ${ssrInterpolate(unref(siblingList).length)}</p><ol class="space-y-0.5"><!--[-->`);
				ssrRenderList$2(unref(siblingList), (s, idx) => {
					_push(`<li>`);
					_push(ssrRenderComponent(_component_NuxtLink, {
						to: `/posts/${s?.slug}`,
						class: ["flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs leading-relaxed transition-colors", s?.slug === unref(article)?.slug ? "bg-primary-brand/5 font-semibold text-primary-brand dark:bg-primary-brand/10" : "text-slate-500 hover:bg-slate-100 hover:text-primary-brand dark:text-slate-400 dark:hover:bg-slate-800"]
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span class="shrink-0 tabular-nums opacity-60"${_scopeId}>${ssrInterpolate(String(idx + 1).padStart(2, "0"))}</span><span class="line-clamp-2"${_scopeId}>${ssrInterpolate(s?.title)}</span>`);
							else return [createVNode("span", { class: "shrink-0 tabular-nums opacity-60" }, toDisplayString(String(idx + 1).padStart(2, "0")), 1), createVNode("span", { class: "line-clamp-2" }, toDisplayString(s?.title), 1)];
						}),
						_: 2
					}, _parent));
					_push(`</li>`);
				});
				_push(`<!--]--></ol>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: `/series/${unref(series).key}`,
					class: "mt-2 block px-2 text-xs text-primary-brand hover:underline"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`查看完整系列 →`);
						else return [createTextVNode("查看完整系列 →")];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div></aside></div>`);
		};
	}
});
// pages/posts/[...slug].vue
var _sfc_setup = ____slug__vue_vue_type_script_setup_true_lang_default.setup;
____slug__vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/posts/[...slug].vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ____slug__default = ____slug__vue_vue_type_script_setup_true_lang_default;

export { ____slug__default as default };
//# sourceMappingURL=_...slug_-CS2HeDC8.mjs.map
