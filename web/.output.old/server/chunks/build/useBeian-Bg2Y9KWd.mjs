// composables/useBeian.ts
/** 备案信息与官方查询链接（前台页脚 / 后台预览共用，避免两处各写一份解析逻辑）。 */
/** 工信部 ICP 备案查询 */
var ICP_BEIAN_URL = "https://beian.miit.gov.cn/";
/** 公安部联网备案查询首页 */
var POLICE_BEIAN_HOME = "https://beian.mps.gov.cn/";
/** 公安备案查询编号：优先用后台显式配置，否则从备案号里提取数字串 */
function policeCodeFrom(fields) {
	const explicit = (fields.police_code || "").trim();
	if (explicit) return explicit;
	return (fields.police || "").match(/\d{6,}/)?.[0] || "";
}
/** 公安网备查询链接；没有编号时退回公安部备案首页，避免生成无效链接 */
function policeBeianUrl(fields) {
	const code = policeCodeFrom(fields);
	return code ? `https://beian.mps.gov.cn/#/query/webSearch?code=${encodeURIComponent(code)}` : POLICE_BEIAN_HOME;
}

export { ICP_BEIAN_URL as I, policeBeianUrl as p };
//# sourceMappingURL=useBeian-Bg2Y9KWd.mjs.map
