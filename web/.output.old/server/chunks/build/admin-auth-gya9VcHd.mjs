import { d as defineNuxtRouteMiddleware, u as useAuth, n as navigateTo } from '../virtual/entry.mjs';
import 'nostics';
import 'nostics/formatters/ansi';
import 'vue';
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
import 'vue/server-renderer';
import 'vue-bundle-renderer/runtime';
import 'devalue';
import 'vue-router';
import 'unhead/utils';
import 'lucide-vue-next';

// middleware/admin-auth.ts
/** 管理端路由守卫：非管理员访问 /admin/* 时跳转管理端登录页。 */
var admin_auth_default = defineNuxtRouteMiddleware((to) => {
	if (to.path === "/admin/login") return;
	const auth = useAuth();
	if (!auth.isLoggedIn.value || !auth.isAdmin.value) return navigateTo("/admin/login");
});

export { admin_auth_default as default };
//# sourceMappingURL=admin-auth-gya9VcHd.mjs.map
