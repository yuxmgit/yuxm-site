// composables/useArticleMeta.ts
/** 把 @nuxt/content 查询结果规整为 ArticleMeta。 */
function toArticleMeta(doc) {
	const rawPath = doc?.path || doc?._path;
	if (!doc?.title || !rawPath) return null;
	return {
		title: doc.title,
		description: doc.description || "",
		category: doc.category || "docker",
		series: doc.series,
		seriesOrder: doc.seriesOrder,
		tags: doc.tags || [],
		date: doc.date || "",
		sourceRepo: doc.sourceRepo,
		demoLink: doc.demoLink,
		slug: rawPath.replace(/^\/?posts\//, "").replace(/^\//, "")
	};
}
/** 把在线文章行规整为 ArticleMeta（与静态文章共用卡片渲染）。 */
function toDbArticleMeta(row) {
	return {
		title: row.title,
		description: row.description || "",
		category: row.category,
		series: row.series || void 0,
		seriesOrder: row.seriesOrder ?? void 0,
		tags: row.tags || [],
		date: (row.date || "").slice(0, 10),
		sourceRepo: row.sourceRepo || void 0,
		slug: row.slug
	};
}

export { toArticleMeta as a, toDbArticleMeta as t };
//# sourceMappingURL=useArticleMeta-DejhgLlm.mjs.map
