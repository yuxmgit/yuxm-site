import { u as useAuth, $ as $fetch$1, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, ref, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrIncludeBooleanAttr, ssrRenderComponent, ssrInterpolate, ssrRenderAttr } from 'vue/server-renderer';
import { Heart, Bookmark, NotebookPen, Loader2, MessageSquare, Send, Trash2, ThumbsUp } from 'lucide-vue-next';

// components/PostInteractive.vue?vue&type=script&setup=true&lang.ts
var PostInteractive_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "PostInteractive",
	__ssrInlineRender: true,
	props: {
		slug: {},
		mode: { default: "article" }
	},
	setup(__props) {
		const props = __props;
		const config = useRuntimeConfig();
		const { isLoggedIn, authFetch} = useAuth();
		const status = ref(null);
		const loadStatus = async () => {
			try {
				if (isLoggedIn.value) status.value = await authFetch(`/api/interactive/${props.slug}/status`);
				else {
					const res = await $fetch$1(`/api/interactive/${props.slug}/status`, { baseURL: config.public.apiBase });
					status.value = res.data;
				}
			} catch (err) {
				console.error("互动状态加载失败", err);
			}
		};
		const comments = ref([]);
		const commentTotal = ref(0);
		const commentInput = ref("");
		const replyTo = ref(null);
		const submitting = ref(false);
		const commentsLoading = ref(false);
		const loadComments = async () => {
			commentsLoading.value = true;
			try {
				if (isLoggedIn.value) {
					const data = await authFetch(`/api/interactive/${props.slug}/comments`);
					comments.value = data.list;
					commentTotal.value = data.total;
				} else {
					const res = await $fetch$1(`/api/interactive/${props.slug}/comments`, { baseURL: config.public.apiBase });
					comments.value = res.data.list;
					commentTotal.value = res.data.total;
				}
			} catch (err) {
				console.error("评论加载失败", err);
			} finally {
				commentsLoading.value = false;
			}
		};
		const fmtTime = (iso) => new Date(iso).toLocaleString("zh-CN", { hour12: false });
		const commentLikeLoading = ref(null);
		const toggling = ref(null);
		const noteContent = ref("");
		const noteLoaded = ref(false);
		const noteSaving = ref(false);
		const noteSavedAt = ref("");
		const loadNote = async () => {
			if (!isLoggedIn.value) return;
			try {
				const data = await authFetch(`/api/interactive/${props.slug}/note`);
				if (data) {
					noteContent.value = data.content;
					noteSavedAt.value = fmtTime(data.updated_at);
				}
			} catch (err) {
				console.error("笔记加载失败", err);
			} finally {
				noteLoaded.value = true;
			}
		};
		watch(isLoggedIn, (v) => {
			if (v) {
				loadStatus();
				loadComments();
				loadNote();
			}
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mt-10 space-y-8 border-t border-slate-200 pt-8 dark:border-slate-700" }, _attrs))}>`);
			if (__props.mode !== "guestbook") {
				_push(`<div class="flex items-center justify-center gap-4"><button class="${ssrRenderClass([unref(status)?.liked ? "border-red-200 bg-red-50 text-red-500 dark:border-red-900 dark:bg-red-900/30" : "border-slate-200 text-slate-600 hover:border-red-300 hover:text-red-500 dark:border-slate-600 dark:text-slate-300", "flex cursor-pointer items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-medium transition-colors"])}"${ssrIncludeBooleanAttr(unref(toggling) === "like") ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Heart), {
					class: "h-4 w-4",
					fill: unref(status)?.liked ? "currentColor" : "none"
				}, null, _parent));
				_push(` ${ssrInterpolate(unref(status)?.liked ? "已赞" : "点赞")} · ${ssrInterpolate(unref(status)?.likes ?? 0)}</button><button class="${ssrRenderClass([unref(status)?.favorited ? "border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-900 dark:bg-amber-900/30" : "border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-600 dark:border-slate-600 dark:text-slate-300", "flex cursor-pointer items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-medium transition-colors"])}"${ssrIncludeBooleanAttr(unref(toggling) === "favorite") ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Bookmark), {
					class: "h-4 w-4",
					fill: unref(status)?.favorited ? "currentColor" : "none"
				}, null, _parent));
				_push(` ${ssrInterpolate(unref(status)?.favorited ? "已收藏" : "收藏")} · ${ssrInterpolate(unref(status)?.favorites ?? 0)}</button></div>`);
			} else _push(`<!---->`);
			if (__props.mode !== "guestbook") {
				_push(`<section class="site-card p-5"><div class="mb-3 flex items-center justify-between"><h3 class="flex items-center gap-2 text-sm font-semibold">`);
				_push(ssrRenderComponent(unref(NotebookPen), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
				_push(`我的笔记 <span class="text-xs font-normal text-slate-400">仅自己可见</span></h3>`);
				if (unref(noteSavedAt)) _push(`<span class="text-xs text-slate-400">上次保存 ${ssrInterpolate(unref(noteSavedAt))}</span>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (unref(isLoggedIn)) {
					_push(`<!--[--><textarea rows="4" maxlength="20000" placeholder="记录学习心得、疑问、待办……" class="w-full resize-y rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus:border-primary-brand dark:border-slate-600">${ssrInterpolate(unref(noteContent))}</textarea><div class="mt-2 flex items-center justify-end"><button class="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"${ssrIncludeBooleanAttr(unref(noteSaving)) ? " disabled" : ""}>`);
					if (unref(noteSaving)) _push(ssrRenderComponent(unref(Loader2), { class: "h-3.5 w-3.5 animate-spin" }, null, _parent));
					else _push(`<!---->`);
					_push(` 保存笔记 </button></div><!--]-->`);
				} else _push(`<p class="rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-500 dark:bg-slate-700/50 dark:text-slate-400"> 登录后可在这篇文章下记录私有学习笔记 </p>`);
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`<section><h3 class="mb-4 flex items-center gap-2 text-sm font-semibold">`);
			_push(ssrRenderComponent(unref(MessageSquare), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
			_push(`${ssrInterpolate(__props.mode === "guestbook" ? "留言" : "评论")} · ${ssrInterpolate(unref(commentTotal))}</h3><div class="mb-6">`);
			if (unref(replyTo)) _push(`<p class="mb-2 flex items-center gap-2 text-xs text-slate-500"> 回复 <span class="font-medium text-primary-brand">${ssrInterpolate(unref(replyTo).user.nickname)}</span><button class="cursor-pointer underline hover:text-red-500">取消</button></p>`);
			else _push(`<!---->`);
			_push(`<textarea rows="3" maxlength="500"${ssrRenderAttr("placeholder", unref(isLoggedIn) ? "写下你的评论或疑问…" : "登录后参与评论")} class="w-full resize-y rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus:border-primary-brand dark:border-slate-600">${ssrInterpolate(unref(commentInput))}</textarea><div class="mt-2 flex items-center justify-between"><span class="text-xs text-slate-400">${ssrInterpolate(unref(commentInput).length)}/500 · Ctrl+Enter 发送</span><button class="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"${ssrIncludeBooleanAttr(unref(submitting)) ? " disabled" : ""}>`);
			if (unref(submitting)) _push(ssrRenderComponent(unref(Loader2), { class: "h-3.5 w-3.5 animate-spin" }, null, _parent));
			else _push(ssrRenderComponent(unref(Send), { class: "h-3.5 w-3.5" }, null, _parent));
			_push(` ${ssrInterpolate(unref(replyTo) ? "回复" : "发表评论")}</button></div></div>`);
			if (unref(commentsLoading)) _push(`<div class="py-6 text-center text-sm text-slate-400">加载中…</div>`);
			else if (unref(comments).length === 0) _push(`<div class="py-6 text-center text-sm text-slate-400"> 还没有评论，来抢沙发～ </div>`);
			else {
				_push(`<ul class="space-y-5"><!--[-->`);
				ssrRenderList$2(unref(comments), (item) => {
					_push(`<li class="border-b border-slate-100 pb-5 last:border-0 dark:border-slate-700/60"><div class="flex items-start gap-3"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-brand text-xs font-bold text-white">${ssrInterpolate((item.user.nickname || "U").slice(0, 1))}</span><div class="min-w-0 flex-1"><p class="flex flex-wrap items-center gap-2 text-xs text-slate-400"><span class="font-medium text-slate-700 dark:text-slate-300">${ssrInterpolate(item.user.nickname)}</span><span>${ssrInterpolate(fmtTime(item.created_at))}</span>`);
					if (item.can_delete) {
						_push(`<button class="flex cursor-pointer items-center gap-0.5 hover:text-red-500">`);
						_push(ssrRenderComponent(unref(Trash2), { class: "h-3 w-3" }, null, _parent));
						_push(`删除</button>`);
					} else _push(`<!---->`);
					_push(`</p>`);
					if (item.is_deleted) _push(`<p class="mt-1 text-sm italic text-slate-400">该评论已删除</p>`);
					else _push(`<p class="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">${ssrInterpolate(item.content)}</p>`);
					_push(`<div class="mt-1 flex items-center gap-3"><button class="${ssrRenderClass([item.liked_by_me ? "text-primary-brand" : "text-slate-400 hover:text-primary-brand", "flex cursor-pointer items-center gap-1 text-xs transition-colors"])}"${ssrIncludeBooleanAttr(unref(commentLikeLoading) === item.id) ? " disabled" : ""}>`);
					_push(ssrRenderComponent(unref(ThumbsUp), {
						class: "h-3 w-3",
						fill: item.liked_by_me ? "currentColor" : "none"
					}, null, _parent));
					_push(`${ssrInterpolate(item.likes || 0)}</button><button class="cursor-pointer text-xs text-slate-400 hover:text-primary-brand">回复</button></div>`);
					if (item.replies.length) {
						_push(`<ul class="mt-3 space-y-3 border-l-2 border-slate-100 pl-3 dark:border-slate-700"><!--[-->`);
						ssrRenderList$2(item.replies, (reply) => {
							_push(`<li class="flex items-start gap-2"><span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-400 text-[10px] font-bold text-white">${ssrInterpolate((reply.user.nickname || "U").slice(0, 1))}</span><div class="min-w-0 flex-1"><p class="flex flex-wrap items-center gap-2 text-xs text-slate-400"><span class="font-medium text-slate-600 dark:text-slate-300">${ssrInterpolate(reply.user.nickname)}</span><span>${ssrInterpolate(fmtTime(reply.created_at))}</span>`);
							if (reply.can_delete) {
								_push(`<button class="flex cursor-pointer items-center gap-0.5 hover:text-red-500">`);
								_push(ssrRenderComponent(unref(Trash2), { class: "h-3 w-3" }, null, _parent));
								_push(`删除</button>`);
							} else _push(`<!---->`);
							_push(`</p><p class="mt-0.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 dark:text-slate-200">${ssrInterpolate(reply.content)}</p><div class="mt-0.5 flex items-center gap-3"><button class="${ssrRenderClass([reply.liked_by_me ? "text-primary-brand" : "text-slate-400 hover:text-primary-brand", "flex cursor-pointer items-center gap-1 text-xs transition-colors"])}"${ssrIncludeBooleanAttr(unref(commentLikeLoading) === reply.id) ? " disabled" : ""}>`);
							_push(ssrRenderComponent(unref(ThumbsUp), {
								class: "h-3 w-3",
								fill: reply.liked_by_me ? "currentColor" : "none"
							}, null, _parent));
							_push(`${ssrInterpolate(reply.likes || 0)}</button><button class="cursor-pointer text-xs text-slate-400 hover:text-primary-brand">回复</button></div></div></li>`);
						});
						_push(`<!--]--></ul>`);
					} else _push(`<!---->`);
					_push(`</div></div></li>`);
				});
				_push(`<!--]--></ul>`);
			}
			_push(`</section></div>`);
		};
	}
});
// components/PostInteractive.vue
var _sfc_setup = PostInteractive_vue_vue_type_script_setup_true_lang_default.setup;
PostInteractive_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/PostInteractive.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var PostInteractive_default = Object.assign(PostInteractive_vue_vue_type_script_setup_true_lang_default, { __name: "PostInteractive" });

export { PostInteractive_default as P };
//# sourceMappingURL=PostInteractive-CASoI45c.mjs.map
