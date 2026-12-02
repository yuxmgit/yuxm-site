import { c as defineEventHandler, f as getQuery, h as sendRedirect, u as useRuntimeConfig } from '../../../../_/nitro.mjs';
import 'unhead/server';
import 'vue';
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

const callback_get = defineEventHandler(async (event) => {
  const query = getQuery(event);
  const code = String(query.code || "");
  const state = String(query.state || "");
  const config = useRuntimeConfig();
  const apiBase = config.public.apiBase;
  if (!code || !state) {
    return sendRedirect(event, "/?auth_error=missing_code");
  }
  try {
    const res = await $fetch(
      `/api/auth/oauth/github/callback`,
      { baseURL: apiBase, method: "POST", body: { code, state } }
    );
    const payload = Buffer.from(JSON.stringify(res.data)).toString("base64url");
    return sendRedirect(event, `/#auth_callback=${payload}`);
  } catch (err) {
    console.error("GitHub OAuth \u56DE\u8C03\u5931\u8D25", err);
    return sendRedirect(event, "/?auth_error=github_callback_failed");
  }
});

export { callback_get as default };
//# sourceMappingURL=callback.get.mjs.map
