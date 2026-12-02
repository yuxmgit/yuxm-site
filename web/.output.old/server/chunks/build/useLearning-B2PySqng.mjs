import { a as getSeries, g as getCategory } from './useCategories-CxDqxrHT.mjs';

// composables/useLearning.ts
/** 系列完成徽章的 code 规则：series:<系列key>（后端授予，前端解析展示） */
function badgeCodeOf(seriesKey) {
	return `series:${seriesKey}`;
}
/** 徽章展示信息：code 反查系列标题；未知 code 返回 null */
function badgeInfoOf(code) {
	if (!code.startsWith("series:")) return null;
	const series = getSeries(code.slice(7));
	if (!series) return null;
	const cat = getCategory(series.category);
	return {
		title: `${series.title} 毕业`,
		desc: `学完「${series.title}」全部章节`,
		color: cat?.color || "#2563EB"
	};
}
/** 学习进度接口路径（配合 useAuth().authFetch 使用） */
var LEARNING_API = {
	progress: "/api/learning/progress",
	badges: "/api/learning/badges"
};

export { LEARNING_API as L, badgeCodeOf as a, badgeInfoOf as b };
//# sourceMappingURL=useLearning-B2PySqng.mjs.map
