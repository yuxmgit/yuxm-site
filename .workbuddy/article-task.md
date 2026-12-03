# 文章优化任务规范（务必严格执行）

## 背景
我们在优化 yuxm-site 站点 `web/content/**/*.md` 的技术文章，让它们更贴合本站真实项目。你负责其中一组文件。

## 动手前必读
1. `I:/work-body-dir/yuxm-site/.workbuddy/site-facts.md` —— 本站真实配置事实清单，**所有"本站对照"内容必须严格基于它，不得编造本站不存在的实现**。
2. 待处理文章的全文。

## 对每篇文章只做两件事

### 任务 A：修复 description（按需）
检查 frontmatter 的 `description` 字段。如果它符合以下任一"坏特征"，就**重写**：
- 以元信息开头：`难度：`、`配套实验：`、`对应代码：`、`本章目标：`、`用途：`、`全教程` 等
- 含代码块标记（三个反引号）、markdown 链接 `[...](...)`、或正文摘录残留
- 长度超过 130 字
- 不是以句号（。或 .）结尾
- 明显是正文的粗暴截断（读起来不完整）

**重写要求**：
- 一条准确概括本文核心内容的单句摘要，40-130 字，**以句号结尾**
- 不含代码块、链接、难度/耗时/配套实验等元信息
- 保留原文中真正有价值的要点（可重新组织语言）
- 语言风格贴近开发者，通俗生动
- 如果 description 已经合格（是完整、准确、句号结尾的单句），**不要改动它**

### 任务 B：补充"本站对照"段落（每篇都要）
在 frontmatter 结束的 `---` 之后、正文第一个内容块（引用块或标题）之前，插入一段：

```
> **本站对照**：……（2-5 句话）
```

内容要求（严格按 site-facts.md）：
- **本站实战类文章**（deploy-full-guide、server-security-notes、redis-blacklist-kick-offline、tencent-cloud-auto-deploy 等讲本站的）：点明"本文即本站真实实现的记录"，并补充文中对应的真实文件路径，2-3 句即可，不要啰嗦。
- **外部教程类文章**（来自 fullstack-cluster-tutorial / sso-oauth-tutorial 等独立项目）：先用一句话明确"本文 demo 出自独立教学项目 xxx，本站并未原样复刻"，再说清本站的对应实现或选型差异。例如：讲 Session 集群的文章 → 本站不用 Session，改用 JWT 双 token + Redis jti 黑名单/版本号踢下线，代码在 `api/app/core/security.py`；讲手写 OAuth 授权服务器的文章 → 本站是 GitHub/Gitee OAuth 客户端而非授权服务器；讲 Redis Cluster / MySQL 主从的文章 → 本站生产是单节点，集群仅在 `deploy/docker-compose.demo.yml` 演示线。
- 引用的文件路径必须是 site-facts.md 中真实存在的，用反引号包裹；不确定的不要写。
- 保留教程独立性：**是补充对照，不是否定教程内容**。

## 绝对禁止
- 不改动正文其它任何内容（不删、不改、不重排章节）
- 不改动 frontmatter 中除 `description` 外的任何字段（title/category/series/tags/date/sourceRepo 等一律不动）
- 不编造本站不存在的文件、配置、功能
- 不新增/删除文件

## 完成后报告
列出你处理的文件，每个文件说明：description 是否改动（改了写新摘要前20字，没改写"保持"）、本站对照段落的核心要点一句话。
