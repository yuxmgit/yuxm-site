import { N as NuxtLink } from './nuxt-link-Lvr6LNsx.mjs';
import { u as useAuth, e as useSeoMeta } from '../virtual/entry.mjs';
import { a as badgeCodeOf, b as badgeInfoOf, L as LEARNING_API } from './useLearning-B2PySqng.mjs';
import { S as SERIES, g as getCategory } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, ref, watch, computed, mergeProps, unref, createVNode, resolveDynamicComponent, withCtx, toDisplayString, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderClass, ssrRenderVNode, ssrRenderComponent, ssrRenderStyle, ssrIncludeBooleanAttr, ssrRenderAttr } from 'vue/server-renderer';
import { BookOpen, Bookmark, NotebookPen, MessageSquare, UserCog, Loader2, Award, Star, Download, Trash2 } from 'lucide-vue-next';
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

// pages/profile.vue?vue&type=script&setup=true&lang.ts
var profile_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "profile",
	__ssrInlineRender: true,
	setup(__props) {
		const { isLoggedIn, user, authFetch} = useAuth();
		const tab = ref("learning");
		const loading = ref(false);
		const overview = ref(null);
		const titleMap = ref({});
		const seriesChapters = ref({});
		const titleOf = (slug) => titleMap.value[slug] || slug;
		const favorites = ref([]);
		const notes = ref([]);
		const comments = ref([]);
		const progressRows = ref([]);
		const myBadges = ref([]);
		const loadedTabs = ref(/* @__PURE__ */ new Set());
		const loadTab = async () => {
			if (!isLoggedIn.value) return;
			if (loadedTabs.value.has(tab.value)) return;
			loading.value = true;
			try {
				if (tab.value === "learning") {
					progressRows.value = await authFetch(LEARNING_API.progress);
					myBadges.value = await authFetch(LEARNING_API.badges);
				} else if (tab.value === "favorites") favorites.value = await authFetch("/api/interactive/my/favorites");
				else if (tab.value === "notes") notes.value = await authFetch("/api/interactive/my/notes");
				else if (tab.value === "comments") comments.value = await authFetch("/api/interactive/my/comments");
				loadedTabs.value.add(tab.value);
			} catch (err) {
				console.error("个人中心数据加载失败", err);
			} finally {
				loading.value = false;
			}
		};
		const loadOverview = async () => {
			if (!isLoggedIn.value) return;
			try {
				overview.value = await authFetch("/api/interactive/my/overview");
			} catch (err) {
				console.error("统计数据加载失败", err);
			}
		};
		watch(isLoggedIn, (v) => {
			if (v) {
				loadOverview();
				loadTab();
			}
		}, { immediate: true });
		const fmtTime = (iso) => new Date(iso).toLocaleString("zh-CN", { hour12: false });
		computed(() => new Set(progressRows.value.filter((r) => r.completed).map((r) => r.slug)));
		const seriesProgressList = computed(() => SERIES.filter((s) => (seriesChapters.value[s.key] || 0) > 0).map((s) => {
			const total = seriesChapters.value[s.key] || 0;
			const done = progressRows.value.filter((r) => r.completed && r.series === s.key).length;
			const cat = getCategory(s.category);
			return {
				key: s.key,
				title: s.title,
				total,
				done,
				percent: total ? Math.round(done / total * 100) : 0,
				color: cat?.color || "#2563EB"
			};
		}));
		/** 继续学习：最近更新的未完成章节 */
		const continueReading = computed(() => progressRows.value.filter((r) => !r.completed).slice(0, 5).map((r) => ({
			slug: r.slug,
			title: titleOf(r.slug),
			updatedAt: r.updatedAt
		})));
		const badgeUnlocked = (code) => myBadges.value.some((b) => b.code === code);
		const exporting = ref(false);
		const nicknameInput = ref("");
		const avatarInput = ref("");
		const profileSaving = ref(false);
		const profileMsg = ref("");
		const initSettings = () => {
			nicknameInput.value = user.value?.nickname || "";
			avatarInput.value = user.value?.avatar || "";
		};
		const oldPassword = ref("");
		const newPassword = ref("");
		const confirmPassword = ref("");
		const pwdSaving = ref(false);
		const pwdMsg = ref("");
		const pwdError = ref(false);
		watch(isLoggedIn, (v) => {
			if (v) initSettings();
		}, { immediate: true });
		watch(tab, () => {
			if (tab.value === "settings") initSettings();
		});
		useSeoMeta({ title: "个人中心 | 虞先森的技术站" });
		return (_ctx, _push, _parent, _attrs) => {
			const _component_NuxtLink = NuxtLink;
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-4xl px-4 py-8 pt-24 animate-fade-in" }, _attrs))}>`);
			if (!unref(isLoggedIn)) _push(`<div class="site-card mx-auto mt-16 max-w-md p-8 text-center"><h1 class="mb-2 text-xl font-bold">个人中心</h1><p class="mb-6 text-sm text-slate-500 dark:text-slate-400">登录后可以管理你的收藏、笔记与评论</p><button class="cursor-pointer rounded-lg bg-primary-brand px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark">立即登录</button></div>`);
			else {
				_push(`<!--[--><div class="site-card mb-6 flex flex-wrap items-center justify-between gap-4 p-6"><div class="flex items-center gap-4"><span class="flex h-14 w-14 items-center justify-center rounded-full bg-primary-brand text-xl font-bold text-white">${ssrInterpolate((unref(user)?.nickname || "U").slice(0, 1))}</span><div><p class="text-lg font-bold">${ssrInterpolate(unref(user)?.nickname)}</p><p class="text-xs text-slate-400">欢迎回来，继续你的学习之旅</p></div></div><div class="flex gap-6 text-center"><div><p class="text-xl font-bold text-primary-brand">${ssrInterpolate(unref(overview)?.favorites ?? "-")}</p><p class="text-xs text-slate-400">收藏</p></div><div><p class="text-xl font-bold text-primary-brand">${ssrInterpolate(unref(overview)?.notes ?? "-")}</p><p class="text-xs text-slate-400">笔记</p></div><div><p class="text-xl font-bold text-primary-brand">${ssrInterpolate(unref(overview)?.comments ?? "-")}</p><p class="text-xs text-slate-400">评论</p></div></div></div><div class="mb-5 flex gap-2"><!--[-->`);
				ssrRenderList$2([
					{
						key: "learning",
						label: "我的学习",
						icon: unref(BookOpen)
					},
					{
						key: "favorites",
						label: "我的收藏",
						icon: unref(Bookmark)
					},
					{
						key: "notes",
						label: "我的笔记",
						icon: unref(NotebookPen)
					},
					{
						key: "comments",
						label: "我的评论",
						icon: unref(MessageSquare)
					},
					{
						key: "settings",
						label: "账号设置",
						icon: unref(UserCog)
					}
				], (t) => {
					_push(`<button class="${ssrRenderClass([unref(tab) === t.key ? "bg-primary-brand text-white" : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700", "flex cursor-pointer items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors"])}">`);
					ssrRenderVNode(_push, createVNode(resolveDynamicComponent(t.icon), { class: "h-4 w-4" }, null), _parent);
					_push(`${ssrInterpolate(t.label)}</button>`);
				});
				_push(`<!--]--></div>`);
				if (unref(loading)) {
					_push(`<div class="py-16 text-center text-slate-400">`);
					_push(ssrRenderComponent(unref(Loader2), { class: "mx-auto h-6 w-6 animate-spin" }, null, _parent));
					_push(`</div>`);
				} else if (unref(tab) === "learning") {
					_push(`<div class="space-y-5"><div class="site-card p-5"><h3 class="mb-3 text-sm font-semibold">继续学习</h3>`);
					if (unref(continueReading).length === 0) _push(`<div class="text-sm text-slate-400"> 还没有学习记录，去<span class="text-primary-brand">学习路径</span>挑一个系列开始吧 </div>`);
					else {
						_push(`<ul class="space-y-2"><!--[-->`);
						ssrRenderList$2(unref(continueReading), (c) => {
							_push(`<li>`);
							_push(ssrRenderComponent(_component_NuxtLink, {
								to: `/posts/${c.slug}`,
								class: "flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) _push(`<span class="min-w-0 flex-1 truncate"${_scopeId}>${ssrInterpolate(c.title)}</span><span class="shrink-0 text-xs text-slate-400"${_scopeId}>${ssrInterpolate(fmtTime(c.updatedAt))}</span>`);
									else return [createVNode("span", { class: "min-w-0 flex-1 truncate" }, toDisplayString(c.title), 1), createVNode("span", { class: "shrink-0 text-xs text-slate-400" }, toDisplayString(fmtTime(c.updatedAt)), 1)];
								}),
								_: 2
							}, _parent));
							_push(`</li>`);
						});
						_push(`<!--]--></ul>`);
					}
					_push(`</div><div class="site-card p-5"><h3 class="mb-3 text-sm font-semibold">系列进度</h3>`);
					if (unref(seriesProgressList).length === 0) _push(`<div class="text-sm text-slate-400">暂无数据</div>`);
					else {
						_push(`<div class="space-y-3"><!--[-->`);
						ssrRenderList$2(unref(seriesProgressList), (s) => {
							_push(`<div><div class="mb-1 flex items-center justify-between text-xs">`);
							_push(ssrRenderComponent(_component_NuxtLink, {
								to: `/series/${s.key}`,
								class: "font-medium hover:text-primary-brand"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) _push(`${ssrInterpolate(s.title)}`);
									else return [createTextVNode(toDisplayString(s.title), 1)];
								}),
								_: 2
							}, _parent));
							_push(`<span class="text-slate-400">${ssrInterpolate(s.done)}/${ssrInterpolate(s.total)}</span></div><div class="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full transition-all duration-500" style="${ssrRenderStyle({
								width: `${s.percent}%`,
								backgroundColor: s.color
							})}"></div></div></div>`);
						});
						_push(`<!--]--></div>`);
					}
					_push(`</div><div class="site-card p-5"><h3 class="mb-3 flex items-center gap-1.5 text-sm font-semibold">`);
					_push(ssrRenderComponent(unref(Award), { class: "h-4 w-4 text-amber-500" }, null, _parent));
					_push(`徽章墙</h3><div class="grid grid-cols-2 gap-3 sm:grid-cols-3"><!--[-->`);
					ssrRenderList$2("SERIES" in _ctx ? _ctx.SERIES : unref(SERIES), (s) => {
						_push(`<div class="${ssrRenderClass([badgeUnlocked(("badgeCodeOf" in _ctx ? _ctx.badgeCodeOf : unref(badgeCodeOf))(s.key)) ? "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-900/20" : "border-slate-200 bg-slate-50 opacity-60 dark:border-slate-700 dark:bg-slate-800", "rounded-xl border p-4 text-center transition-colors"])}">`);
						_push(ssrRenderComponent(unref(Award), { class: ["mx-auto mb-2 h-6 w-6", badgeUnlocked(("badgeCodeOf" in _ctx ? _ctx.badgeCodeOf : unref(badgeCodeOf))(s.key)) ? "text-amber-500" : "text-slate-300"] }, null, _parent));
						_push(`<p class="${ssrRenderClass([badgeUnlocked(("badgeCodeOf" in _ctx ? _ctx.badgeCodeOf : unref(badgeCodeOf))(s.key)) ? "" : "text-slate-400", "truncate text-xs font-medium"])}">${ssrInterpolate(("badgeInfoOf" in _ctx ? _ctx.badgeInfoOf : unref(badgeInfoOf))(("badgeCodeOf" in _ctx ? _ctx.badgeCodeOf : unref(badgeCodeOf))(s.key))?.title || s.title)}</p><p class="mt-0.5 text-[11px] text-slate-400">${ssrInterpolate(badgeUnlocked(("badgeCodeOf" in _ctx ? _ctx.badgeCodeOf : unref(badgeCodeOf))(s.key)) ? "已获得" : "未解锁")}</p></div>`);
					});
					_push(`<!--]--></div></div></div>`);
				} else if (unref(tab) === "favorites") {
					_push(`<div>`);
					if (unref(favorites).length === 0) _push(`<div class="site-card p-10 text-center text-sm text-slate-400"> 还没有收藏，去文章页点「收藏」吧 </div>`);
					else {
						_push(`<ul class="space-y-3"><!--[-->`);
						ssrRenderList$2(unref(favorites), (f) => {
							_push(`<li class="site-card flex items-center justify-between gap-4 p-4">`);
							_push(ssrRenderComponent(_component_NuxtLink, {
								to: `/posts/${f.slug}`,
								class: "min-w-0 flex-1"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) _push(`<span class="block truncate text-sm font-medium hover:text-primary-brand"${_scopeId}>${ssrInterpolate(titleOf(f.slug))}</span><span class="mt-1 block text-xs text-slate-400"${_scopeId}>收藏于 ${ssrInterpolate(fmtTime(f.created_at))}</span>`);
									else return [createVNode("span", { class: "block truncate text-sm font-medium hover:text-primary-brand" }, toDisplayString(titleOf(f.slug)), 1), createVNode("span", { class: "mt-1 block text-xs text-slate-400" }, "收藏于 " + toDisplayString(fmtTime(f.created_at)), 1)];
								}),
								_: 2
							}, _parent));
							_push(`<button class="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-red-300 hover:text-red-500 dark:border-slate-600">`);
							_push(ssrRenderComponent(unref(Star), { class: "h-3.5 w-3.5" }, null, _parent));
							_push(`取消收藏</button></li>`);
						});
						_push(`<!--]--></ul>`);
					}
					_push(`</div>`);
				} else if (unref(tab) === "notes") {
					_push(`<div><div class="mb-3 flex items-center justify-between"><p class="text-xs text-slate-400">笔记仅自己可见，支持导出为 Markdown 归档</p><button class="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-primary-brand hover:text-primary-brand disabled:opacity-50 dark:border-slate-600"${ssrIncludeBooleanAttr(unref(exporting) || unref(notes).length === 0) ? " disabled" : ""}>`);
					_push(ssrRenderComponent(unref(Download), { class: "h-3.5 w-3.5" }, null, _parent));
					_push(`${ssrInterpolate(unref(exporting) ? "导出中…" : "导出全部笔记 (.md)")}</button></div>`);
					if (unref(notes).length === 0) _push(`<div class="site-card p-10 text-center text-sm text-slate-400"> 还没有笔记，去文章页「我的笔记」里记录学习心得吧 </div>`);
					else {
						_push(`<ul class="space-y-3"><!--[-->`);
						ssrRenderList$2(unref(notes), (n) => {
							_push(`<li class="site-card p-4">`);
							_push(ssrRenderComponent(_component_NuxtLink, {
								to: `/posts/${n.slug}`,
								class: "text-sm font-medium hover:text-primary-brand"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) _push(`${ssrInterpolate(titleOf(n.slug))}`);
									else return [createTextVNode(toDisplayString(titleOf(n.slug)), 1)];
								}),
								_: 2
							}, _parent));
							_push(`<p class="mt-1.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">${ssrInterpolate(n.excerpt || "（空笔记）")}</p><p class="mt-1.5 text-xs text-slate-400">更新于 ${ssrInterpolate(fmtTime(n.updated_at))}</p></li>`);
						});
						_push(`<!--]--></ul>`);
					}
					_push(`</div>`);
				} else if (unref(tab) === "settings") {
					_push(`<div class="grid grid-cols-1 gap-5 lg:grid-cols-2"><div class="site-card p-5"><h3 class="mb-4 text-sm font-semibold">个人资料</h3><div class="space-y-3"><div><label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">昵称</label><input${ssrRenderAttr("value", unref(nicknameInput))} type="text" maxlength="32" class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-primary-brand dark:border-slate-600"></div><div><label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">头像图片 URL（选填）</label><input${ssrRenderAttr("value", unref(avatarInput))} type="url" maxlength="512" placeholder="https://..." class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-primary-brand dark:border-slate-600"></div>`);
					if (unref(profileMsg)) _push(`<p class="${ssrRenderClass([unref(profileMsg) === "资料已更新" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" : "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400", "rounded-lg px-3 py-2 text-xs"])}">${ssrInterpolate(unref(profileMsg))}</p>`);
					else _push(`<!---->`);
					_push(`<button class="w-full cursor-pointer rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"${ssrIncludeBooleanAttr(unref(profileSaving)) ? " disabled" : ""}>${ssrInterpolate(unref(profileSaving) ? "保存中…" : "保存资料")}</button></div></div><div class="site-card p-5"><h3 class="mb-4 text-sm font-semibold">${ssrInterpolate(unref(user)?.has_password ? "修改密码" : "设置密码")} `);
					if (!unref(user)?.has_password) _push(`<span class="ml-1 text-xs font-normal text-slate-400"> 当前是短信/第三方登录，设置密码后可用账号密码登录 </span>`);
					else _push(`<!---->`);
					_push(`</h3><div class="space-y-3">`);
					if (unref(user)?.has_password) _push(`<div><label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">旧密码</label><input${ssrRenderAttr("value", unref(oldPassword))} type="password" maxlength="64" class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-primary-brand dark:border-slate-600"></div>`);
					else _push(`<!---->`);
					_push(`<div><label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">新密码（至少 8 位）</label><input${ssrRenderAttr("value", unref(newPassword))} type="password" maxlength="64" class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-primary-brand dark:border-slate-600"></div><div><label class="mb-1 block text-xs text-slate-500 dark:text-slate-400">确认新密码</label><input${ssrRenderAttr("value", unref(confirmPassword))} type="password" maxlength="64" class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-primary-brand dark:border-slate-600"></div>`);
					if (unref(pwdMsg)) _push(`<p class="${ssrRenderClass([unref(pwdError) ? "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400", "rounded-lg px-3 py-2 text-xs"])}">${ssrInterpolate(unref(pwdMsg))}</p>`);
					else _push(`<!---->`);
					_push(`<button class="w-full cursor-pointer rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"${ssrIncludeBooleanAttr(unref(pwdSaving)) ? " disabled" : ""}>${ssrInterpolate(unref(pwdSaving) ? "提交中…" : unref(user)?.has_password ? "修改密码" : "设置密码")}</button></div></div></div>`);
				} else {
					_push(`<div>`);
					if (unref(comments).length === 0) _push(`<div class="site-card p-10 text-center text-sm text-slate-400"> 还没有发表过评论 </div>`);
					else {
						_push(`<ul class="space-y-3"><!--[-->`);
						ssrRenderList$2(unref(comments), (c) => {
							_push(`<li class="site-card p-4"><div class="flex items-start justify-between gap-3"><div class="min-w-0 flex-1">`);
							_push(ssrRenderComponent(_component_NuxtLink, {
								to: `/posts/${c.slug}`,
								class: "text-xs text-primary-brand hover:underline"
							}, {
								default: withCtx((_, _push, _parent, _scopeId) => {
									if (_push) _push(`${ssrInterpolate(titleOf(c.slug))}`);
									else return [createTextVNode(toDisplayString(titleOf(c.slug)), 1)];
								}),
								_: 2
							}, _parent));
							_push(`<p class="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">${ssrInterpolate(c.content)}</p><p class="mt-1.5 text-xs text-slate-400">发表于 ${ssrInterpolate(fmtTime(c.created_at))}</p></div><button class="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-red-300 hover:text-red-500 dark:border-slate-600">`);
							_push(ssrRenderComponent(unref(Trash2), { class: "h-3.5 w-3.5" }, null, _parent));
							_push(`删除</button></div></li>`);
						});
						_push(`<!--]--></ul>`);
					}
					_push(`</div>`);
				}
				_push(`<!--]-->`);
			}
			_push(`</div>`);
		};
	}
});
// pages/profile.vue
var _sfc_setup = profile_vue_vue_type_script_setup_true_lang_default.setup;
profile_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/profile.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var profile_default = profile_vue_vue_type_script_setup_true_lang_default;

export { profile_default as default };
//# sourceMappingURL=profile-CWcRiWfR.mjs.map
