import { b as useRoute, a as useRouter, u as useAuth } from '../virtual/entry.mjs';
import { r as renderMarkdown } from './useMarkdown-LXnUCZ9t.mjs';
import { C as CATEGORIES } from './useCategories-CxDqxrHT.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, computed, reactive, ref, withAsyncContext, mergeProps, unref, createVNode, resolveDynamicComponent, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrRenderVNode, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderAttr, ssrRenderStyle } from 'vue/server-renderer';
import { ArrowLeft, Trash2, PencilLine, Columns2, Eye, ImagePlus, Save, CalendarClock, X, History, Loader2 } from 'lucide-vue-next';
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
import 'marked';
import 'sanitize-html';

// pages/admin/posts-edit.vue?vue&type=script&setup=true&lang.ts
var posts_edit_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "posts-edit",
	__ssrInlineRender: true,
	async setup(__props) {
		let __temp, __restore;
		const route = useRoute();
		useRouter();
		const { authFetch } = useAuth();
		const editId = computed(() => route.query.id ? Number(route.query.id) : null);
		const form = reactive({
			slug: "",
			title: "",
			description: "",
			category: "docker",
			tags: "",
			date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			series: "",
			seriesOrder: null,
			sourceRepo: "",
			contentMd: "",
			status: "draft",
			featured: false,
			pinned: false
		});
		const viewMode = ref("write");
		const saving = ref(false);
		const errorMsg = ref("");
		const okMsg = ref("");
		const loaded = ref(!editId.value);
		if (editId.value) try {
			const res = ([__temp, __restore] = withAsyncContext(() => authFetch(`/api/admin/posts/${editId.value}`, { method: "GET" })), __temp = await __temp, __restore(), __temp);
			Object.assign(form, {
				slug: res.slug,
				title: res.title,
				description: res.description,
				category: res.category,
				tags: (res.tags || []).join(", "),
				date: res.date || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				series: res.series,
				seriesOrder: res.seriesOrder,
				sourceRepo: res.sourceRepo,
				contentMd: res.contentMd,
				status: res.status,
				featured: res.featured,
				pinned: res.pinned
			});
			loaded.value = true;
		} catch (err) {
			console.error("加载文章失败", err);
			errorMsg.value = "文章加载失败";
		}
		const wordCount = computed(() => form.contentMd.length);
		ref(null);
		ref(null);
		const uploading = ref(false);
		const scheduleAt = ref("");
		const scheduleRow = ref(null);
		const scheduleSaving = ref(false);
		const versions = ref([]);
		const versionsLoading = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-3"><button class="cursor-pointer rounded-lg border border-slate-300 p-2 dark:border-slate-600" title="返回列表">`);
			_push(ssrRenderComponent(unref(ArrowLeft), { class: "h-4 w-4" }, null, _parent));
			_push(`</button><h1 class="text-xl font-semibold">${ssrInterpolate(unref(editId) ? "编辑文章" : "新增文章")}</h1></div><div class="flex flex-wrap items-center gap-2">`);
			if (unref(okMsg)) _push(`<span class="rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">${ssrInterpolate(unref(okMsg))}</span>`);
			else _push(`<!---->`);
			if (unref(editId)) {
				_push(`<button class="cursor-pointer rounded-lg border border-rose-300 px-3 py-2 text-xs text-rose-500 hover:bg-rose-50 dark:border-rose-800">`);
				_push(ssrRenderComponent(unref(Trash2), { class: "inline h-3.5 w-3.5" }, null, _parent));
				_push(` 删除 </button>`);
			} else _push(`<!---->`);
			_push(`<div class="flex overflow-hidden rounded-lg border border-slate-300 text-xs dark:border-slate-600"><!--[-->`);
			ssrRenderList$2([
				{
					k: "write",
					label: "编辑",
					icon: unref(PencilLine)
				},
				{
					k: "split",
					label: "分屏",
					icon: unref(Columns2)
				},
				{
					k: "preview",
					label: "预览",
					icon: unref(Eye)
				}
			], (m) => {
				_push(`<button class="${ssrRenderClass([unref(viewMode) === m.k ? "bg-primary-brand text-white" : "hover:bg-slate-100 dark:hover:bg-slate-700", "flex cursor-pointer items-center gap-1 px-2.5 py-2 transition-colors"])}">`);
				ssrRenderVNode(_push, createVNode(resolveDynamicComponent(m.icon), { class: "h-3.5 w-3.5" }, null), _parent);
				_push(`${ssrInterpolate(m.label)}</button>`);
			});
			_push(`<!--]--></div><button class="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-600"${ssrIncludeBooleanAttr(unref(uploading)) ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(ImagePlus), { class: "inline h-3.5 w-3.5" }, null, _parent));
			_push(` ${ssrInterpolate(unref(uploading) ? "上传中…" : "传图")}</button><input type="file" class="hidden"><select class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-600 dark:bg-slate-800"><option value="draft"${ssrIncludeBooleanAttr(Array.isArray(unref(form).status) ? ssrLooseContain(unref(form).status, "draft") : ssrLooseEqual(unref(form).status, "draft")) ? " selected" : ""}>草稿</option><option value="published"${ssrIncludeBooleanAttr(Array.isArray(unref(form).status) ? ssrLooseContain(unref(form).status, "published") : ssrLooseEqual(unref(form).status, "published")) ? " selected" : ""}>发布</option></select><button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50"${ssrIncludeBooleanAttr(unref(saving)) ? " disabled" : ""}>`);
			_push(ssrRenderComponent(unref(Save), { class: "inline h-3.5 w-3.5" }, null, _parent));
			_push(` ${ssrInterpolate(unref(saving) ? "保存中…" : "保存")}</button></div></div>`);
			if (unref(errorMsg)) _push(`<p class="mb-3 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">${ssrInterpolate(unref(errorMsg))}</p>`);
			else _push(`<!---->`);
			if (!unref(loaded)) _push(`<p class="text-sm text-slate-400">加载中…</p>`);
			else {
				_push(`<div class="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]"><div class="site-card p-4"><input${ssrRenderAttr("value", unref(form).title)} type="text" placeholder="文章标题" class="mb-3 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 text-lg font-semibold outline-none focus:border-primary-brand dark:border-slate-600"><div class="${ssrRenderClass(unref(viewMode) === "split" ? "grid grid-cols-1 gap-3 md:grid-cols-2" : "")}"><textarea placeholder="用 Markdown 写正文……" class="min-h-[480px] w-full resize-y rounded-lg border border-slate-300 bg-transparent p-3 font-mono text-sm leading-relaxed outline-none focus:border-primary-brand dark:border-slate-600" style="${ssrRenderStyle(unref(viewMode) !== "preview" ? null : { display: "none" })}">${ssrInterpolate(unref(form).contentMd)}</textarea>`);
				if (unref(viewMode) !== "write") _push(`<div class="prose-nuxt min-h-[480px] rounded-lg border border-slate-200 p-3 dark:border-slate-700">${("renderMarkdown" in _ctx ? _ctx.renderMarkdown : unref(renderMarkdown))(unref(form).contentMd) ?? ""}</div>`);
				else _push(`<!---->`);
				_push(`</div><p class="mt-1 text-right text-xs text-slate-400">${ssrInterpolate(unref(wordCount))} 字符 · ${ssrInterpolate(unref(form).contentMd.split("\n").length)} 行</p></div><div class="space-y-4"><div class="site-card p-4"><p class="mb-2 text-xs font-semibold text-slate-500">发布设置</p><label class="mb-1 block text-xs text-slate-400">Slug（URL 路径，创建后改动会影响已有链接）</label><div class="flex gap-1.5"><input${ssrRenderAttr("value", unref(form).slug)} type="text" placeholder="blog/hello-world" class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 font-mono text-xs outline-none focus:border-primary-brand dark:border-slate-600"><button class="shrink-0 cursor-pointer rounded-md border border-slate-300 px-2 text-xs dark:border-slate-600" title="从标题生成">生成</button></div><label class="mb-1 mt-3 block text-xs text-slate-400">分类</label><select class="w-full cursor-pointer rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800"><!--[-->`);
				ssrRenderList$2("CATEGORIES" in _ctx ? _ctx.CATEGORIES : unref(CATEGORIES), (c) => {
					_push(`<option${ssrRenderAttr("value", c.key)}${ssrIncludeBooleanAttr(Array.isArray(unref(form).category) ? ssrLooseContain(unref(form).category, c.key) : ssrLooseEqual(unref(form).category, c.key)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
				});
				_push(`<!--]--></select><label class="mb-1 mt-3 block text-xs text-slate-400">标签（英文逗号分隔）</label><input${ssrRenderAttr("value", unref(form).tags)} type="text" placeholder="Docker, 部署" class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><label class="mb-1 mt-3 block text-xs text-slate-400">发布日期</label><input${ssrRenderAttr("value", unref(form).date)} type="date" class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-primary-brand dark:border-slate-600"></div><div class="site-card p-4"><p class="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">`);
				_push(ssrRenderComponent(unref(CalendarClock), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`定时发布</p>`);
				if (unref(scheduleRow)) {
					_push(`<!--[--><p class="rounded-lg bg-sky-50 px-2.5 py-2 text-xs text-sky-600 dark:bg-sky-900/30 dark:text-sky-300"> 将于 ${ssrInterpolate(unref(scheduleRow).publishAt.replace("T", " "))} 自动发布 </p><button class="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-md border border-slate-300 px-2 py-1.5 text-xs text-slate-500 hover:border-rose-300 hover:text-rose-500 dark:border-slate-600">`);
					_push(ssrRenderComponent(unref(X), { class: "h-3 w-3" }, null, _parent));
					_push(`取消定时 </button><!--]-->`);
				} else _push(`<!--[--><input${ssrRenderAttr("value", unref(scheduleAt))} type="datetime-local" class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-xs outline-none focus:border-primary-brand dark:border-slate-600"><button class="mt-2 w-full cursor-pointer rounded-md bg-primary-brand px-2 py-1.5 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50"${ssrIncludeBooleanAttr(!unref(editId) || !unref(scheduleAt) || unref(scheduleSaving)) ? " disabled" : ""}${ssrRenderAttr("title", unref(editId) ? "" : "请先保存文章")}>${ssrInterpolate(unref(scheduleSaving) ? "设置中…" : "设定发布时间")}</button><!--]-->`);
				_push(`</div><div class="site-card p-4"><p class="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500"><span class="flex items-center gap-1.5">`);
				_push(ssrRenderComponent(unref(History), { class: "h-3.5 w-3.5" }, null, _parent));
				_push(`版本历史</span><button class="cursor-pointer text-slate-400 hover:text-primary-brand" title="刷新">刷新</button></p>`);
				if (unref(versionsLoading)) {
					_push(`<p class="flex items-center gap-1.5 text-xs text-slate-400">`);
					_push(ssrRenderComponent(unref(Loader2), { class: "h-3 w-3 animate-spin" }, null, _parent));
					_push(`加载中…</p>`);
				} else if (!unref(versions).length) _push(`<p class="text-xs text-slate-400">暂无历史版本（每次修改正文并保存会自动快照）</p>`);
				else {
					_push(`<ul class="max-h-52 space-y-1.5 overflow-y-auto"><!--[-->`);
					ssrRenderList$2(unref(versions), (v) => {
						_push(`<li class="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-2 py-1.5 text-xs dark:bg-slate-700/50"><span class="min-w-0 flex-1"><span class="block text-slate-600 dark:text-slate-300">${ssrInterpolate(v.createdAt.slice(0, 19).replace("T", " "))}</span><span class="block text-[10px] text-slate-400">${ssrInterpolate(v.editor)} · ${ssrInterpolate(v.size)} 字符</span></span><button class="shrink-0 cursor-pointer text-primary-brand hover:underline">恢复</button></li>`);
					});
					_push(`<!--]--></ul>`);
				}
				_push(`</div><div class="site-card p-4"><p class="mb-2 text-xs font-semibold text-slate-500">可选字段</p><label class="mb-1 block text-xs text-slate-400">系列（如 auth-state-lab）</label><input${ssrRenderAttr("value", unref(form).series)} type="text" class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 font-mono text-xs outline-none focus:border-primary-brand dark:border-slate-600"><label class="mb-1 mt-3 block text-xs text-slate-400">系列序号</label><input${ssrRenderAttr("value", unref(form).seriesOrder)} type="number" min="1" class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><label class="mb-1 mt-3 block text-xs text-slate-400">摘要/描述（SEO 与卡片展示）</label><textarea rows="3" class="w-full resize-y rounded-md border border-slate-300 bg-transparent px-2 py-1.5 text-xs outline-none focus:border-primary-brand dark:border-slate-600">${ssrInterpolate(unref(form).description)}</textarea><label class="mb-1 mt-3 block text-xs text-slate-400">配套仓库 URL</label><input${ssrRenderAttr("value", unref(form).sourceRepo)} type="text" placeholder="https://github.com/..." class="w-full rounded-md border border-slate-300 bg-transparent px-2 py-1.5 font-mono text-xs outline-none focus:border-primary-brand dark:border-slate-600"><div class="mt-3 flex gap-4 text-sm"><label class="flex cursor-pointer items-center gap-1.5"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).featured) ? ssrLooseContain(unref(form).featured, null) : unref(form).featured) ? " checked" : ""} type="checkbox"> 精选</label><label class="flex cursor-pointer items-center gap-1.5"><input${ssrIncludeBooleanAttr(Array.isArray(unref(form).pinned) ? ssrLooseContain(unref(form).pinned, null) : unref(form).pinned) ? " checked" : ""} type="checkbox"> 置顶</label></div></div></div></div>`);
			}
			_push(`</div>`);
		};
	}
});
// pages/admin/posts-edit.vue
var _sfc_setup = posts_edit_vue_vue_type_script_setup_true_lang_default.setup;
posts_edit_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/posts-edit.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var posts_edit_default = posts_edit_vue_vue_type_script_setup_true_lang_default;

export { posts_edit_default as default };
//# sourceMappingURL=posts-edit-CWTSHgNV.mjs.map
