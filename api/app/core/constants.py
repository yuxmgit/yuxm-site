"""内容安全常量：敏感词过滤、上传白名单等。

敏感词仅做演示级配置（可按需扩充或改为读取配置文件/Redis）。
"""
import re

# 评论敏感词：命中后以 * 掩码替换（不拒绝发表，减少误伤）
SENSITIVE_WORDS: list[str] = [
    "赌博", "博彩", "刷单", "代开发票", "办证",
    "诈骗", "洗钱", "色情", "招嫖",
    "加微信抽奖", "兼职日结",
]

_SENSITIVE_PATTERN = re.compile("|".join(re.escape(w) for w in SENSITIVE_WORDS)) if SENSITIVE_WORDS else None


def mask_sensitive(text: str) -> tuple[str, list[str]]:
    """掩码过滤：返回 (替换后的文本, 命中的敏感词列表)。"""
    if not text or _SENSITIVE_PATTERN is None:
        return text, []
    hits = sorted(set(_SENSITIVE_PATTERN.findall(text)))
    masked = _SENSITIVE_PATTERN.sub(lambda m: "*" * len(m.group(0)), text)
    return masked, hits


# 上传文件扩展名白名单（图片为主，附带常见文档/压缩包）
UPLOAD_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico",
    ".md", ".txt", ".pdf", ".zip",
}


def is_upload_allowed(filename: str) -> bool:
    dot = filename.rfind(".")
    if dot < 0:
        return False
    return filename[dot:].lower() in UPLOAD_EXTENSIONS
