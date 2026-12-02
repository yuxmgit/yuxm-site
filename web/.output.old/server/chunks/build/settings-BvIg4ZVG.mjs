import { u as useAuth } from '../virtual/entry.mjs';
import { p as policeBeianUrl, I as ICP_BEIAN_URL } from './useBeian-Bg2Y9KWd.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, computed, ref, reactive, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderAttr, ssrRenderComponent, ssrRenderClass, ssrIncludeBooleanAttr } from 'vue/server-renderer';
import { ShieldCheck, Save, KeyRound } from 'lucide-vue-next';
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

// pages/admin/settings.vue?vue&type=script&setup=true&lang.ts
var settings_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "settings",
	__ssrInlineRender: true,
	setup(__props) {
		useAuth();
		const groups = [
			"基础信息",
			"备案信息",
			"开源链接"
		];
		const fieldsOf = (group) => fields.filter((f) => f.group === group);
		const fields = [
			{
				key: "site_name",
				label: "站点名称",
				group: "基础信息"
			},
			{
				key: "seo_description",
				label: "SEO 描述",
				group: "基础信息",
				type: "textarea"
			},
			{
				key: "hero_intro",
				label: "首页 Hero 简介",
				group: "基础信息",
				type: "textarea"
			},
			{
				key: "announcement",
				label: "全站公告",
				group: "基础信息",
				help: "留空则不展示"
			},
			{
				key: "icp",
				label: "ICP 备案号",
				group: "备案信息",
				placeholder: "粤ICP备XXXXXXXX号",
				help: "备案通过后填写，首页底部自动链接到工信部 beian.miit.gov.cn"
			},
			{
				key: "police",
				label: "公安网备号",
				group: "备案信息",
				placeholder: "京公网安备 11010802036736号",
				help: "完整展示文案；首页底部自动链接到公安部备案查询"
			},
			{
				key: "police_code",
				label: "公安备案查询编号",
				group: "备案信息",
				placeholder: "11010802036736",
				help: "备案号中的数字；留空会自动从上面的文案提取"
			},
			{
				key: "github_url",
				label: "GitHub 主页",
				group: "开源链接"
			},
			{
				key: "gitee_url",
				label: "Gitee 主页",
				group: "开源链接"
			}
		];
		const previewFields = computed(() => ({
			icp: form.value.icp || "",
			police: form.value.police || "",
			police_code: form.value.police_code || ""
		}));
		const previewPoliceUrl = computed(() => policeBeianUrl(previewFields.value));
		const links = ref([]);
		const linkForm = reactive({
			name: "",
			url: "",
			logo: "",
			sort: 0,
			enabled: true
		});
		const linkSaving = ref(false);
		const form = ref({});
		const loaded = ref(false);
		const saving = ref(false);
		const saved = ref(false);
		const errorMsg = ref("");
		const oldPwd = ref("");
		const newPwd = ref("");
		const pwdMsg = ref("");
		const pwdError = ref("");
		const changing = ref(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "animate-fade-in" }, _attrs))}><h1 class="mb-6 text-xl font-semibold">站点设置</h1>`);
			if (!unref(loaded)) {
				_push(`<div class="site-card mb-8 p-6 text-sm">`);
				if (unref(errorMsg)) _push(`<span class="text-red-500">${ssrInterpolate(unref(errorMsg))}</span>`);
				else _push(`<span class="text-slate-400">加载中…</span>`);
				_push(`</div>`);
			} else {
				_push(`<!--[--><!--[-->`);
				ssrRenderList$2(groups, (g) => {
					_push(`<div class="site-card mb-6 p-6"><h2 class="mb-4 text-base font-semibold">${ssrInterpolate(g)}</h2><div class="max-w-xl space-y-4"><!--[-->`);
					ssrRenderList$2(fieldsOf(g), (f) => {
						_push(`<div><label class="mb-1.5 block text-sm font-medium">${ssrInterpolate(f.label)}</label>`);
						if (f.type === "textarea") _push(`<textarea rows="3" class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600">${ssrInterpolate(unref(form)[f.key])}</textarea>`);
						else _push(`<input${ssrRenderAttr("value", unref(form)[f.key])} type="text"${ssrRenderAttr("placeholder", f.placeholder)} class="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600">`);
						if (f.help) _push(`<p class="mt-1 text-xs text-slate-400">${ssrInterpolate(f.help)}</p>`);
						else _push(`<!---->`);
						_push(`</div>`);
					});
					_push(`<!--]--></div></div>`);
				});
				_push(`<!--]--><div class="site-card mb-6 p-6"><h2 class="mb-1 text-base font-semibold">页脚备案预览</h2><p class="mb-4 text-xs text-slate-400">保存后首页底部按此样式展示；未填写时前台显示占位提示</p><div class="max-w-xl space-y-2 rounded-lg border border-dashed border-slate-300 p-4 text-sm dark:border-slate-600"><div class="flex flex-wrap items-center gap-2"><span class="w-20 shrink-0 text-xs text-slate-400">ICP 备案</span><a${ssrRenderAttr("href", "ICP_BEIAN_URL" in _ctx ? _ctx.ICP_BEIAN_URL : unref(ICP_BEIAN_URL))} target="_blank" rel="noopener" class="text-primary-brand hover:underline">${ssrInterpolate(unref(previewFields).icp || "ICP 备案号（备案通过后在后台配置）")}</a></div><div class="flex flex-wrap items-center gap-2"><span class="w-20 shrink-0 text-xs text-slate-400">公安网备</span>`);
				_push(ssrRenderComponent(unref(ShieldCheck), { class: "h-4 w-4 shrink-0 text-slate-400" }, null, _parent));
				_push(`<a${ssrRenderAttr("href", unref(previewPoliceUrl))} target="_blank" rel="noopener" class="text-primary-brand hover:underline">${ssrInterpolate(unref(previewFields).police || "公安网备号（备案通过后在后台配置）")}</a></div></div><p class="mt-3 break-all text-xs text-slate-400"> 官方链接：工信部 ${ssrInterpolate("ICP_BEIAN_URL" in _ctx ? _ctx.ICP_BEIAN_URL : unref(ICP_BEIAN_URL))} · 公安备案查询 ${ssrInterpolate(unref(previewPoliceUrl))}</p></div><div class="site-card mb-6 p-6"><h2 class="mb-1 text-base font-semibold">友情链接</h2><p class="mb-4 text-xs text-slate-400">增删改即时生效，首页底部自动展示启用的链接</p><ul class="mb-4 space-y-2"><!--[-->`);
				ssrRenderList$2(unref(links), (l) => {
					_push(`<li class="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-700/50"><span class="font-medium">${ssrInterpolate(l.name)}</span><a${ssrRenderAttr("href", l.url)} target="_blank" rel="noopener" class="min-w-0 flex-1 truncate font-mono text-xs text-slate-400 hover:text-primary-brand">${ssrInterpolate(l.url)}</a><span class="shrink-0 text-xs text-slate-400">排序 ${ssrInterpolate(l.sort)}</span><button class="${ssrRenderClass([l.enabled ? "text-emerald-500" : "text-slate-400", "shrink-0 cursor-pointer text-xs"])}">${ssrInterpolate(l.enabled ? "启用中" : "已停用")}</button><button class="shrink-0 cursor-pointer text-xs text-slate-400 hover:text-rose-500">删除</button></li>`);
				});
				_push(`<!--]-->`);
				if (!unref(links).length) _push(`<li class="text-sm text-slate-400">暂无友链，在下方添加</li>`);
				else _push(`<!---->`);
				_push(`</ul><div class="flex flex-wrap items-center gap-2"><input${ssrRenderAttr("value", unref(linkForm).name)} type="text" placeholder="站点名称" class="w-36 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><input${ssrRenderAttr("value", unref(linkForm).url)} type="text" placeholder="https://example.com" class="min-w-48 flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 font-mono text-sm outline-none focus:border-primary-brand dark:border-slate-600"><input${ssrRenderAttr("value", unref(linkForm).sort)} type="number" min="0" placeholder="排序" class="w-20 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><button class="cursor-pointer rounded-lg bg-primary-brand px-4 py-2 text-xs font-medium text-white hover:bg-primary-brand-dark disabled:opacity-50"${ssrIncludeBooleanAttr(unref(linkSaving) || !unref(linkForm).name.trim() || !unref(linkForm).url.trim()) ? " disabled" : ""}>${ssrInterpolate(unref(linkSaving) ? "添加中…" : "添加友链")}</button></div></div><div class="mb-8 flex items-center gap-3"><button class="flex cursor-pointer items-center gap-2 rounded-lg bg-primary-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-brand-dark disabled:cursor-not-allowed disabled:opacity-50"${ssrIncludeBooleanAttr(unref(saving)) ? " disabled" : ""}>`);
				_push(ssrRenderComponent(unref(Save), { class: "h-4 w-4" }, null, _parent));
				_push(`${ssrInterpolate(unref(saving) ? "保存中…" : unref(saved) ? "已保存" : "保存设置")}</button>`);
				if (unref(errorMsg)) _push(`<span class="text-sm text-red-500">${ssrInterpolate(unref(errorMsg))}</span>`);
				else _push(`<!---->`);
				_push(`</div><!--]-->`);
			}
			_push(`<div class="site-card p-6"><h2 class="mb-1 flex items-center gap-2 text-base font-semibold">`);
			_push(ssrRenderComponent(unref(KeyRound), { class: "h-4 w-4 text-primary-brand" }, null, _parent));
			_push(`修改管理员密码 </h2><p class="mb-4 text-xs text-slate-400">上线后首次登录请立即修改默认密码；改密后所有设备将被踢下线</p><div class="flex max-w-xl flex-col gap-3 sm:flex-row"><input${ssrRenderAttr("value", unref(oldPwd))} type="password" placeholder="原密码" class="flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><input${ssrRenderAttr("value", unref(newPwd))} type="password" placeholder="新密码（至少 8 位）" class="flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-primary-brand dark:border-slate-600"><button class="shrink-0 cursor-pointer rounded-lg border border-primary-brand px-4 py-2 text-sm text-primary-brand hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-700"${ssrIncludeBooleanAttr(unref(changing)) ? " disabled" : ""}>${ssrInterpolate(unref(changing) ? "修改中…" : "修改密码")}</button></div>`);
			if (unref(pwdMsg)) _push(`<p class="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">${ssrInterpolate(unref(pwdMsg))}</p>`);
			else _push(`<!---->`);
			if (unref(pwdError)) _push(`<p class="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-900/30 dark:text-red-400">${ssrInterpolate(unref(pwdError))}</p>`);
			else _push(`<!---->`);
			_push(`</div></div>`);
		};
	}
});
// pages/admin/settings.vue
var _sfc_setup = settings_vue_vue_type_script_setup_true_lang_default.setup;
settings_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/admin/settings.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var settings_default = settings_vue_vue_type_script_setup_true_lang_default;

export { settings_default as default };
//# sourceMappingURL=settings-BvIg4ZVG.mjs.map
