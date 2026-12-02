import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { x as useState, y as useLoginModal, u as useAuth, b as useRoute, a as useRouter, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { u as useAsyncData } from './asyncData-C3K3iEdr.mjs';
import { q as queryCollection } from './client-B88x1zYE.mjs';
import { C as CATEGORIES, g as getCategory } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { _ as _plugin_vue_export_helper_default } from './_plugin-vue_export-helper-DjkACiAr.mjs';
import { u as useFetch } from './fetch-DfWqX7lb.mjs';
import { p as policeBeianUrl, I as ICP_BEIAN_URL } from './useBeian-Bg2Y9KWd.mjs';
import { defineComponent, mergeProps, ref, computed, watch, withAsyncContext, nextTick, withCtx, createVNode, unref, toDisplayString, createTextVNode, openBlock, createBlock, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderSlot, ssrRenderStyle, ssrInterpolate, ssrRenderTeleport, ssrRenderAttr } from 'vue/server-renderer';
import { ChevronDown, Search, Sun, Moon, UserCircle, Settings, LogOut, User, X, FileText, ShieldCheck } from 'lucide-vue-next';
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
import '@vue/shared';
import 'fnv1a-64';
import 'object-identity';

// composables/useDarkMode.ts
/** 暗色模式切换：class 策略 + localStorage 持久化。 */
var useDarkMode = () => {
	const isDark = useState("dark-mode", () => false);
	const toggle = () => {
		isDark.value = !isDark.value;
	};
	const init = () => {};
	return {
		isDark,
		toggle,
		init
	};
};
// components/SiteHeader.vue?vue&type=script&setup=true&lang.ts
var SiteHeader_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "SiteHeader",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const { isDark} = useDarkMode();
		useLoginModal();
		const { isLoggedIn, user, isAdmin } = useAuth();
		const mobileOpen = ref(false);
		const catOpen = ref(false);
		const userMenuOpen = ref(false);
		const route = useRoute();
		useRouter();
		const loginVisible = computed(() => route.path.startsWith("/admin") === false);
		const navClass = (prefix) => route.path.startsWith(prefix) ? "text-primary-brand bg-primary-brand/5 dark:bg-primary-brand/10" : "hover:bg-slate-100 dark:hover:bg-slate-800";
		watch(() => route.fullPath, () => {
			mobileOpen.value = false;
			catOpen.value = false;
			userMenuOpen.value = false;
			searchOpen.value = false;
		});
		const searchOpen = ref(false);
		const keyword = ref("");
		const searchInput = ref(null);
		const { data: searchDocs } = ([__temp, __restore] = withAsyncContext(() => useAsyncData("header-search-docs", () => queryCollection("content").select("title", "description", "category", "tags", "path", "date").all())), __temp = await __temp, __restore(), __temp);
		const searchResults = computed(() => {
			const k = keyword.value.trim().toLowerCase();
			if (!k) return [];
			return (searchDocs.value || []).filter((d) => [
				d.title,
				d.description,
				d.category,
				...d.tags || []
			].filter(Boolean).join(" ").toLowerCase().includes(k)).slice(0, 8);
		});
		const remoteItems = ref([]);
		const hotWords = ref([]);
		watch(keyword, (val) => {});
		watch(searchOpen, async (v) => {
			if (v) {
				await nextTick();
				searchInput.value?.focus();
			} else {
				keyword.value = "";
				remoteItems.value = [];
			}
		});
		const mergedResults = computed(() => {
			const local = searchResults.value.map((r) => ({
				...r,
				remote: false
			}));
			const seen = new Set(local.map((r) => (r.path || "").replace(/^\//, "")));
			const remote = remoteItems.value.filter((r) => !seen.has(r.slug)).map((r) => ({
				title: r.title,
				description: r.description,
				category: r.category,
				tags: r.tags,
				path: r.slug,
				remote: true
			}));
			return [...local, ...remote].slice(0, 10);
		});
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<!--[--><header class="fixed inset-x-0 top-0 z-50 h-16 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/85" data-v-9ea15c9e><nav class="mx-auto flex h-full max-w-6xl items-center justify-between px-4" data-v-9ea15c9e>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/",
				class: "flex items-center gap-2"
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span class="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-brand to-cyan-400 font-mono text-sm font-bold text-white shadow-sm" data-v-9ea15c9e${_scopeId}>Y</span><span class="text-lg font-semibold" data-v-9ea15c9e${_scopeId}>虞先森的技术站</span>`);
					else return [createVNode("span", { class: "flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-brand to-cyan-400 font-mono text-sm font-bold text-white shadow-sm" }, "Y"), createVNode("span", { class: "text-lg font-semibold" }, "虞先森的技术站")];
				}),
				_: 1
			}, _parent));
			_push(`<div class="hidden items-center gap-1 md:flex" data-v-9ea15c9e><div class="relative" data-v-9ea15c9e><button class="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800" data-v-9ea15c9e> 分类 `);
			_push(ssrRenderComponent(unref(ChevronDown), { class: ["h-4 w-4 transition-transform", unref(catOpen) ? "rotate-180" : ""] }, null, _parent));
			_push(`</button>`);
			if (unref(catOpen)) {
				_push(`<div class="absolute left-0 top-full w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-soft dark:border-slate-700 dark:bg-slate-800" data-v-9ea15c9e><!--[-->`);
				ssrRenderList$2("CATEGORIES" in _ctx ? _ctx.CATEGORIES : unref(CATEGORIES), (cat) => {
					_push(ssrRenderComponent(_component_NuxtLink, {
						key: cat.key,
						to: `/category/${cat.key}`,
						class: "flex items-start gap-3 rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-slate-700"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span class="mt-1 h-2 w-2 shrink-0 rounded-full" style="${ssrRenderStyle({ backgroundColor: cat.color })}" data-v-9ea15c9e${_scopeId}></span><span data-v-9ea15c9e${_scopeId}><span class="block text-sm font-medium" data-v-9ea15c9e${_scopeId}>${ssrInterpolate(cat.name)}</span><span class="block text-xs text-slate-500 dark:text-slate-400" data-v-9ea15c9e${_scopeId}>${ssrInterpolate(cat.description)}</span></span>`);
							else return [createVNode("span", {
								class: "mt-1 h-2 w-2 shrink-0 rounded-full",
								style: { backgroundColor: cat.color }
							}, null, 4), createVNode("span", null, [createVNode("span", { class: "block text-sm font-medium" }, toDisplayString(cat.name), 1), createVNode("span", { class: "block text-xs text-slate-500 dark:text-slate-400" }, toDisplayString(cat.description), 1)])];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/series",
				class: ["rounded-lg px-3 py-2 text-sm font-medium transition-colors", navClass("/series")]
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`学习路径`);
					else return [createTextVNode("学习路径")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/guestbook",
				class: ["rounded-lg px-3 py-2 text-sm font-medium transition-colors", navClass("/guestbook")]
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`留言板`);
					else return [createTextVNode("留言板")];
				}),
				_: 1
			}, _parent));
			_push(ssrRenderComponent(_component_NuxtLink, {
				to: "/about",
				class: ["rounded-lg px-3 py-2 text-sm font-medium transition-colors", navClass("/about")]
			}, {
				default: withCtx((_, _push, _parent, _scopeId) => {
					if (_push) _push(`关于`);
					else return [createTextVNode("关于")];
				}),
				_: 1
			}, _parent));
			_push(`</div><div class="flex items-center gap-1" data-v-9ea15c9e><button class="group flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-700" aria-label="搜索" title="搜索（Ctrl+K 或 /）" data-v-9ea15c9e>`);
			_push(ssrRenderComponent(unref(Search), { class: "h-4 w-4" }, null, _parent));
			_push(`<span class="hidden lg:inline" data-v-9ea15c9e>搜索教程</span><kbd class="hidden rounded border border-slate-200 px-1 font-mono text-[10px] lg:inline dark:border-slate-600" data-v-9ea15c9e>Ctrl K</kbd></button><button class="cursor-pointer rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="切换暗色模式" data-v-9ea15c9e>`);
			if (unref(isDark)) _push(ssrRenderComponent(unref(Sun), { class: "h-5 w-5" }, null, _parent));
			else _push(ssrRenderComponent(unref(Moon), { class: "h-5 w-5" }, null, _parent));
			_push(`</button>`);
			if (unref(isLoggedIn) && unref(loginVisible)) {
				_push(`<div class="relative" data-v-9ea15c9e><button class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" data-v-9ea15c9e><span class="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary-brand to-cyan-400 text-xs font-bold text-white" data-v-9ea15c9e>${ssrInterpolate((unref(user)?.nickname || "U").slice(0, 1))}</span><span class="hidden text-sm font-medium sm:block" data-v-9ea15c9e>${ssrInterpolate(unref(user)?.nickname)}</span>`);
				_push(ssrRenderComponent(unref(ChevronDown), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`</button>`);
				if (unref(userMenuOpen)) {
					_push(`<div class="absolute right-0 top-full mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-soft dark:border-slate-700 dark:bg-slate-800" data-v-9ea15c9e><button class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700" data-v-9ea15c9e>`);
					_push(ssrRenderComponent(unref(UserCircle), { class: "h-4 w-4" }, null, _parent));
					_push(`个人中心 </button>`);
					if (unref(isAdmin)) {
						_push(`<button class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700" data-v-9ea15c9e>`);
						_push(ssrRenderComponent(unref(Settings), { class: "h-4 w-4" }, null, _parent));
						_push(`管理后台 </button>`);
					} else _push(`<!---->`);
					_push(`<button class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700" data-v-9ea15c9e>`);
					_push(ssrRenderComponent(unref(LogOut), { class: "h-4 w-4" }, null, _parent));
					_push(`退出登录 </button><button class="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30" data-v-9ea15c9e>`);
					_push(ssrRenderComponent(unref(LogOut), { class: "h-4 w-4" }, null, _parent));
					_push(`退出所有设备 </button></div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else if (unref(loginVisible)) {
				_push(`<button class="ml-1 cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark" data-v-9ea15c9e><span class="flex items-center gap-1.5" data-v-9ea15c9e>`);
				_push(ssrRenderComponent(unref(User), { class: "h-4 w-4" }, null, _parent));
				_push(`登录</span></button>`);
			} else _push(`<!---->`);
			_push(`<button class="cursor-pointer rounded-lg p-2 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800" aria-label="菜单" data-v-9ea15c9e><svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" data-v-9ea15c9e>`);
			if (!unref(mobileOpen)) _push(`<path d="M4 6h16M4 12h16M4 18h16" data-v-9ea15c9e></path>`);
			else _push(`<path d="M6 6l12 12M18 6L6 18" data-v-9ea15c9e></path>`);
			_push(`</svg></button></div></nav>`);
			if (unref(mobileOpen)) {
				_push(`<div class="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-700 dark:bg-slate-900" data-v-9ea15c9e>`);
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: "/",
					class: "block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`首页`);
						else return [createTextVNode("首页")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: "/series",
					class: "block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`学习路径`);
						else return [createTextVNode("学习路径")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: "/guestbook",
					class: "block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`留言板`);
						else return [createTextVNode("留言板")];
					}),
					_: 1
				}, _parent));
				_push(ssrRenderComponent(_component_NuxtLink, {
					to: "/about",
					class: "block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`关于`);
						else return [createTextVNode("关于")];
					}),
					_: 1
				}, _parent));
				_push(`<div class="mt-1 border-t border-slate-200 pt-2 dark:border-slate-700" data-v-9ea15c9e><!--[-->`);
				ssrRenderList$2("CATEGORIES" in _ctx ? _ctx.CATEGORIES : unref(CATEGORIES), (cat) => {
					_push(ssrRenderComponent(_component_NuxtLink, {
						key: cat.key,
						to: `/category/${cat.key}`,
						class: "block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
					}, {
						default: withCtx((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${ssrInterpolate(cat.name)}`);
							else return [createTextVNode(toDisplayString(cat.name), 1)];
						}),
						_: 2
					}, _parent));
				});
				_push(`<!--]--></div></div>`);
			} else _push(`<!---->`);
			_push(`</header>`);
			ssrRenderTeleport(_push, (_push) => {
				if (unref(searchOpen)) {
					_push(`<div class="fixed inset-0 z-[60] flex items-start justify-center bg-slate-900/40 px-4 pt-24 backdrop-blur-sm" data-v-9ea15c9e><div class="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800" data-v-9ea15c9e><div class="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700" data-v-9ea15c9e>`);
					_push(ssrRenderComponent(unref(Search), { class: "h-5 w-5 shrink-0 text-primary-brand" }, null, _parent));
					_push(`<input${ssrRenderAttr("value", unref(keyword))} type="text" placeholder="搜索教程标题、分类或标签…" class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" data-v-9ea15c9e><button class="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700" aria-label="关闭搜索" data-v-9ea15c9e>`);
					_push(ssrRenderComponent(unref(X), { class: "h-4 w-4" }, null, _parent));
					_push(`</button></div><div class="max-h-80 overflow-y-auto p-2" data-v-9ea15c9e>`);
					if (!unref(keyword)) {
						_push(`<div class="px-2 py-2" data-v-9ea15c9e><p class="doc-nav-title" data-v-9ea15c9e>大家在搜</p><div class="flex flex-wrap gap-2 pb-2" data-v-9ea15c9e><!--[-->`);
						ssrRenderList$2(unref(hotWords), (w) => {
							_push(`<button class="cursor-pointer rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600 transition-colors hover:bg-primary-brand/10 hover:text-primary-brand dark:bg-slate-700 dark:text-slate-300" data-v-9ea15c9e>${ssrInterpolate(w.keyword)}<span class="ml-1 text-[10px] opacity-60" data-v-9ea15c9e>${ssrInterpolate(w.count)}</span></button>`);
						});
						_push(`<!--]-->`);
						if (!unref(hotWords).length) _push(`<span class="py-4 text-center text-sm text-slate-400" data-v-9ea15c9e>暂无热词，输入关键词开始搜索，例如：消息队列、Redis、Docker</span>`);
						else _push(`<!---->`);
						_push(`</div></div>`);
					} else {
						_push(`<!--[-->`);
						if (!unref(mergedResults).length) _push(`<p class="px-3 py-8 text-center text-sm text-slate-400" data-v-9ea15c9e>没有找到「${ssrInterpolate(unref(keyword))}」相关的教程</p>`);
						else _push(`<!---->`);
						_push(`<!--[-->`);
						ssrRenderList$2(unref(mergedResults), (r) => {
							_push(ssrRenderComponent(_component_NuxtLink, {
								key: r.path,
								to: `/posts/${(r.path || "").replace(/^\//, "")}`,
								class: "flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700",
								onClick: ($event) => searchOpen.value = false
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) {
										_push(ssrRenderComponent(unref(FileText), { class: "mt-0.5 h-4 w-4 shrink-0 text-slate-400" }, null, _parent, _scopeId));
										_push(`<span class="min-w-0 flex-1" data-v-9ea15c9e${_scopeId}><span class="block truncate text-sm font-medium" data-v-9ea15c9e${_scopeId}>${ssrInterpolate(r.title)}</span><span class="block truncate text-xs text-slate-500 dark:text-slate-400" data-v-9ea15c9e${_scopeId}>${ssrInterpolate(r.description)}</span></span>`);
										if (r.remote) _push(`<span class="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-600 dark:bg-sky-900/30 dark:text-sky-400" data-v-9ea15c9e${_scopeId}>在线</span>`);
										else _push(`<!---->`);
										if (("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(r.category || "")) _push(`<span class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium text-white" style="${ssrRenderStyle({ backgroundColor: ("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(r.category || "")?.color })}" data-v-9ea15c9e${_scopeId}>${ssrInterpolate(("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(r.category || "")?.name)}</span>`);
										else _push(`<!---->`);
									} else return [
										createVNode(unref(FileText), { class: "mt-0.5 h-4 w-4 shrink-0 text-slate-400" }),
										createVNode("span", { class: "min-w-0 flex-1" }, [createVNode("span", { class: "block truncate text-sm font-medium" }, toDisplayString(r.title), 1), createVNode("span", { class: "block truncate text-xs text-slate-500 dark:text-slate-400" }, toDisplayString(r.description), 1)]),
										r.remote ? (openBlock(), createBlock("span", {
											key: 0,
											class: "shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-600 dark:bg-sky-900/30 dark:text-sky-400"
										}, "在线")) : createCommentVNode("", true),
										("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(r.category || "") ? (openBlock(), createBlock("span", {
											key: 1,
											class: "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium text-white",
											style: { backgroundColor: ("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(r.category || "")?.color }
										}, toDisplayString(("getCategory" in _ctx ? _ctx.getCategory : unref(getCategory))(r.category || "")?.name), 5)) : createCommentVNode("", true)
									];
								}),
								_: 2
							}, _parent));
						});
						_push(`<!--]--><!--]-->`);
					}
					_push(`</div><div class="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-[11px] text-slate-400 dark:border-slate-700" data-v-9ea15c9e><span data-v-9ea15c9e>${ssrInterpolate(unref(keyword) ? `共 ${unref(mergedResults).length} 条结果` : "Ctrl+K 打开 · 输入关键词后回车搜索")}</span><span data-v-9ea15c9e><kbd class="rounded border border-slate-200 px-1 font-mono dark:border-slate-600" data-v-9ea15c9e>Esc</kbd> 关闭 · <kbd class="rounded border border-slate-200 px-1 font-mono dark:border-slate-600" data-v-9ea15c9e>Ctrl K</kbd> 打开</span></div></div></div>`);
				} else _push(`<!---->`);
			}, "body", false, _parent);
			_push(`<!--]-->`);
		};
	}
});
// components/SiteHeader.vue
var _sfc_setup$2 = SiteHeader_vue_vue_type_script_setup_true_lang_default.setup;
SiteHeader_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/SiteHeader.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var SiteHeader_default = /*#__PURE__*/ Object.assign(_plugin_vue_export_helper_default(SiteHeader_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-9ea15c9e"]]), { __name: "SiteHeader" });
// components/SiteFooter.vue?vue&type=script&setup=true&lang.ts
var SiteFooter_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "SiteFooter",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const config = useRuntimeConfig();
		const year = (/* @__PURE__ */ new Date()).getFullYear();
		const { data: resp } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/site/settings", {
			baseURL: config.public.apiBase,
			key: "site-settings-footer",
			server: true,
			default: () => ({
				code: 0,
				data: {}
			})
		}, "$nzzOB9HHc5")), __temp = await __temp, __restore(), __temp);
		const beian = computed(() => resp.value?.data || {});
		const policeUrl = computed(() => policeBeianUrl(beian.value));
		const { data: linksResp } = ([__temp, __restore] = withAsyncContext(() => useFetch("/api/site/links", {
			baseURL: config.public.apiBase,
			key: "site-links-footer",
			server: true,
			default: () => ({
				code: 0,
				data: []
			})
		}, "$fdIN-G0lJo")), __temp = await __temp, __restore(), __temp);
		const links = computed(() => linksResp.value?.data || []);
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<footer${ssrRenderAttrs(mergeProps({ class: "border-t border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-900/50" }, _attrs))}><div class="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500 dark:text-slate-400"><div class="mb-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"><!--[-->`);
			ssrRenderList$2("CATEGORIES" in _ctx ? _ctx.CATEGORIES : unref(CATEGORIES), (cat) => {
				_push(ssrRenderComponent(_component_NuxtLink, {
					key: cat.key,
					to: `/category/${cat.key}`,
					class: "transition-colors hover:text-primary-brand"
				}, {
					default: withCtx((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${ssrInterpolate(cat.name)}`);
						else return [createTextVNode(toDisplayString(cat.name), 1)];
					}),
					_: 2
				}, _parent));
			});
			_push(`<!--]--></div><div class="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1"><a${ssrRenderAttr("href", unref(config).public.githubUrl)} target="_blank" rel="noopener" class="transition-colors hover:text-primary-brand">GitHub</a><a${ssrRenderAttr("href", unref(config).public.giteeUrl)} target="_blank" rel="noopener" class="transition-colors hover:text-primary-brand">Gitee</a><span>© ${ssrInterpolate(unref(year))} yuxm.site</span><a href="/api-docs" class="transition-colors hover:text-primary-brand">API 文档</a><a href="/feed.xml" target="_blank" rel="noopener" class="transition-colors hover:text-primary-brand">RSS</a></div>`);
			if (unref(links).length) {
				_push(`<div class="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500"><span>友情链接</span><!--[-->`);
				ssrRenderList$2(unref(links), (l) => {
					_push(`<a${ssrRenderAttr("href", l.url)} target="_blank" rel="noopener" class="transition-colors hover:text-primary-brand">${ssrInterpolate(l.name)}</a>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			_push(`<div class="flex flex-col items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500"><div class="footer-beian-item flex flex-wrap items-center justify-center gap-1">`);
			if (unref(beian).icp) _push(`<a id="icp_mit_gov_cn"${ssrRenderAttr("href", "ICP_BEIAN_URL" in _ctx ? _ctx.ICP_BEIAN_URL : unref(ICP_BEIAN_URL))} target="_blank" rel="noopener noreferrer" class="transition-colors hover:text-primary-brand">${ssrInterpolate(unref(beian).icp)}</a>`);
			else _push(`<span>ICP 备案号（备案通过后在后台配置）</span>`);
			_push(`</div><div class="footer-beian-item flex flex-wrap items-center justify-center gap-1">`);
			_push(ssrRenderComponent(unref(ShieldCheck), {
				class: "h-3.5 w-3.5 shrink-0",
				"aria-hidden": "true"
			}, null, _parent));
			if (unref(beian).police) _push(`<a id="b_police"${ssrRenderAttr("href", unref(policeUrl))} target="_blank" rel="noopener noreferrer" class="transition-colors hover:text-primary-brand">${ssrInterpolate(unref(beian).police)}</a>`);
			else _push(`<span>公安网备号（备案通过后在后台配置）</span>`);
			_push(`</div></div></div></footer>`);
		};
	}
});
// components/SiteFooter.vue
var _sfc_setup$1 = SiteFooter_vue_vue_type_script_setup_true_lang_default.setup;
SiteFooter_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/SiteFooter.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var SiteFooter_default = Object.assign(SiteFooter_vue_vue_type_script_setup_true_lang_default, { __name: "SiteFooter" });
// layouts/default.vue?vue&type=script&setup=true&lang.ts
var default_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "default",
	__ssrInlineRender: true,
	setup(__props) {
		useDarkMode();
		return (_ctx, _push, _parent, _attrs) => {
			const _component_SiteHeader = SiteHeader_default;
			const _component_SiteFooter = SiteFooter_default;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "flex min-h-screen flex-col" }, _attrs))}>`);
			_push(ssrRenderComponent(_component_SiteHeader, null, null, _parent));
			_push(`<main class="flex-1 pt-16">`);
			ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</main>`);
			_push(ssrRenderComponent(_component_SiteFooter, null, null, _parent));
			_push(`</div>`);
		};
	}
});
// layouts/default.vue
var _sfc_setup = default_vue_vue_type_script_setup_true_lang_default.setup;
default_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/default.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var default_default = default_vue_vue_type_script_setup_true_lang_default;

export { default_default as default };
//# sourceMappingURL=default-pLn-l2rl.mjs.map
