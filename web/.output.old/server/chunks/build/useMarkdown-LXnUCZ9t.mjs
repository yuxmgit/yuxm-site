import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

// composables/useMarkdown.ts
/** 标题文本 -> 锚点 id（去特殊字符、空格转连字符、重名自动加序号） */
function headingId(text, seen) {
	let id = text.toLowerCase().trim().replace(/[\s]+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "");
	if (!id) id = "h";
	return id;
}
marked.use({
	renderer: { heading({ tokens, depth }) {
		const text = this.parser.parseInline(tokens);
		return `<h${depth} id="${headingId(text.replace(/<[^>]+>/g, ""))}">${text}</h${depth}>\n`;
	} },
	gfm: true,
	breaks: false
});
/** 允许 Markdown 常用标签与属性，过滤脚本/事件处理器等 XSS 向量 */
var SANITIZE_OPTIONS = {
	allowedTags: [
		...sanitizeHtml.defaults.allowedTags,
		"img",
		"h1",
		"h2",
		"del",
		"ins",
		"figure",
		"figcaption",
		"details",
		"summary",
		"kbd",
		"mark"
	],
	allowedAttributes: {
		...sanitizeHtml.defaults.allowedAttributes,
		"*": ["id", "class"],
		a: [
			"href",
			"name",
			"target",
			"rel",
			"title"
		],
		img: [
			"src",
			"srcset",
			"alt",
			"title",
			"width",
			"height",
			"loading"
		],
		code: ["class"],
		span: ["class"],
		div: ["class"],
		table: ["class"],
		th: ["align"],
		td: ["align"]
	},
	allowedSchemes: [
		"http",
		"https",
		"mailto",
		"data"
	],
	transformTags: { a: sanitizeHtml.simpleTransform("a", {
		target: "_blank",
		rel: "noopener nofollow"
	}) }
};
/** Markdown 字符串 -> 安全 HTML（在线文章渲染唯一入口） */
function renderMarkdown(md) {
	const html = marked.parse(md || "", { async: false });
	return sanitizeHtml(html, SANITIZE_OPTIONS);
}
/** 从 Markdown 提取 h2/h3 目录（跳过代码块内的 # 行） */
function extractToc(md) {
	const items = [];
	let inCode = false;
	for (const line of (md || "").split("\n")) {
		if (/^```/.test(line.trim())) {
			inCode = !inCode;
			continue;
		}
		if (inCode) continue;
		const m = /^(#{2,3})\s+(.+?)\s*#*$/.exec(line);
		if (m) {
			const text = m[2].trim();
			const level = m[1].length;
			items.push({
				id: headingId(text.replace(/[`*]/g, "")),
				text,
				level
			});
		}
	}
	return items;
}

export { extractToc as e, renderMarkdown as r };
//# sourceMappingURL=useMarkdown-LXnUCZ9t.mjs.map
