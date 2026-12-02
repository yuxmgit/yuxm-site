import { e as useSeoMeta, f as useRuntimeConfig } from '../virtual/entry.mjs';
import { s as ssrRenderList$2 } from './render-list-DT6psLkE.mjs';
import { defineComponent, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderStyle, ssrRenderAttr, ssrRenderComponent } from 'vue/server-renderer';
import { Github, Mail } from 'lucide-vue-next';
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

// pages/about.vue?vue&type=script&setup=true&lang.ts
var about_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ defineComponent({
	__name: "about",
	__ssrInlineRender: true,
	setup(__props) {
		const config = useRuntimeConfig();
		const skills = [
			{
				name: "Python / FastAPI",
				level: 90,
				desc: "本站后端即 FastAPI 实现"
			},
			{
				name: "Vue3 / Nuxt3",
				level: 85,
				desc: "SSR/SSG，本站前端技术栈"
			},
			{
				name: "MySQL / 主从架构",
				level: 85,
				desc: "读写分离实践与教程"
			},
			{
				name: "Redis / Cluster",
				level: 80,
				desc: "缓存、黑名单踢下线、3主3从"
			},
			{
				name: "Docker / Compose",
				level: 85,
				desc: "本站五容器编排"
			},
			{
				name: "Jenkins / CI-CD",
				level: 80,
				desc: "共享库与生产治理"
			}
		];
		const projects = [
			{
				name: "fullstack-cluster-tutorial",
				desc: "前后端分离 + Session 集中管理 + MySQL 主从 + 腾讯云部署",
				url: `${config.public.githubUrl}/fullstack-cluster-tutorial`
			},
			{
				name: "sso-oauth-tutorial",
				desc: "SSO 演进、Session vs JWT、手写 OAuth2、OIDC 与安全攻防",
				url: `${config.public.githubUrl}/sso-oauth-tutorial`
			},
			{
				name: "cicd-tutorial",
				desc: "Jenkins Pipeline 与共享库、Docker、Nginx/HTTPS、发布治理",
				url: `${config.public.githubUrl}/cicd-tutorial`
			}
		];
		useSeoMeta({
			title: "关于我 | 虞先森的技术站",
			description: "开发者 yuxiangming：Python 后端 / 全栈，专注 Redis、MySQL、Jenkins、Docker、JWT、OAuth2 的工程化实践。"
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${ssrRenderAttrs(mergeProps({ class: "mx-auto max-w-4xl px-4 py-10 animate-fade-in" }, _attrs))}><section class="mb-10"><h1 class="mb-4 text-3xl font-bold">关于我</h1><p class="mb-3 leading-relaxed text-slate-600 dark:text-slate-300"> 你好，我是虞先森（yuxiangming），一名后端方向的开发者。这个网站是我的技术实践记录： 它不只是教程，教程里讲的每一项技术（JWT 踢下线、OAuth2 登录、Docker 编排、Jenkins 流水线） 都被网站本身真实使用着——教程内容与实现代码互相印证。 </p><p class="leading-relaxed text-slate-600 dark:text-slate-300"> 教程内容来自我持续维护的三个开源项目，覆盖集群、CI/CD 与认证体系，均配有可运行的代码示例。 </p></section><section class="mb-10"><h2 class="mb-5 text-xl font-semibold">技能矩阵</h2><div class="grid grid-cols-1 gap-4 md:grid-cols-2"><!--[-->`);
			ssrRenderList$2(skills, (s) => {
				_push(`<div class="site-card p-4"><div class="mb-1.5 flex items-center justify-between text-sm"><span class="font-medium">${ssrInterpolate(s.name)}</span><span class="text-slate-400">${ssrInterpolate(s.level)}%</span></div><div class="mb-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"><div class="h-full rounded-full bg-primary-brand transition-all" style="${ssrRenderStyle({ width: `${s.level}%` })}"></div></div><p class="text-xs text-slate-500 dark:text-slate-400">${ssrInterpolate(s.desc)}</p></div>`);
			});
			_push(`<!--]--></div></section><section class="mb-10"><h2 class="mb-5 text-xl font-semibold">开源项目</h2><div class="space-y-3"><!--[-->`);
			ssrRenderList$2(projects, (p) => {
				_push(`<a${ssrRenderAttr("href", p.url)} target="_blank" rel="noopener" class="site-card group flex items-start gap-3 p-4">`);
				_push(ssrRenderComponent(unref(Github), { class: "mt-0.5 h-5 w-5 shrink-0 text-slate-400 group-hover:text-primary-brand" }, null, _parent));
				_push(`<span><span class="block font-mono text-sm font-semibold group-hover:text-primary-brand">${ssrInterpolate(p.name)}</span><span class="block text-sm text-slate-500 dark:text-slate-400">${ssrInterpolate(p.desc)}</span></span></a>`);
			});
			_push(`<!--]--></div></section><section><h2 class="mb-5 text-xl font-semibold">联系方式</h2><div class="flex flex-wrap gap-3"><a href="mailto:me@yuxm.site" class="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600">`);
			_push(ssrRenderComponent(unref(Mail), { class: "h-4 w-4" }, null, _parent));
			_push(`me@yuxm.site</a><a${ssrRenderAttr("href", unref(config).public.githubUrl)} target="_blank" rel="noopener" class="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600">`);
			_push(ssrRenderComponent(unref(Github), { class: "h-4 w-4" }, null, _parent));
			_push(`GitHub</a><a${ssrRenderAttr("href", unref(config).public.giteeUrl)} target="_blank" rel="noopener" class="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm transition-colors hover:border-primary-brand hover:text-primary-brand dark:border-slate-600">Gitee</a></div></section></div>`);
		};
	}
});
// pages/about.vue
var _sfc_setup = about_vue_vue_type_script_setup_true_lang_default.setup;
about_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = useSSRContext();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/about.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var about_default = about_vue_vue_type_script_setup_true_lang_default;

export { about_default as default };
//# sourceMappingURL=about-r__JWWxh.mjs.map
