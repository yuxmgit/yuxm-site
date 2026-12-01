"""腾讯云 COS 对象存储：管理端上传接口的存储实现。

配置 COS_* 环境变量后，上传文件直接写入 COS 并返回绝对 URL；
未配置时自动回退本地磁盘存储（返回相对路径 /uploads/<file>），
保证本地开发无需密钥也能跑通。

SDK 文档：https://cloud.tencent.com/document/product/436/7751
"""
import asyncio
import logging
import mimetypes
import uuid
from datetime import datetime
from pathlib import Path

from app.core.config import settings

logger = logging.getLogger(__name__)


def cos_enabled() -> bool:
    """COS 四要素齐全才视为已配置，避免半配置状态下上传失败。"""
    return bool(
        settings.cos_secret_id
        and settings.cos_secret_key
        and settings.cos_bucket
        and settings.cos_region
    )


def cos_public_url(key: str) -> str:
    """对象访问 URL：优先自定义/CDN 域名，否则默认 COS 域名。"""
    if settings.cos_cdn_domain:
        return f"https://{settings.cos_cdn_domain}/{key}"
    return f"https://{settings.cos_bucket}.cos.{settings.cos_region}.myqcloud.com/{key}"


def _sync_upload(data: bytes, key: str) -> None:
    # 按需导入：未启用 COS 的环境（如本地开发）无需安装该依赖也能启动
    from qcloud_cos import CosConfig, CosS3Client

    client = CosS3Client(
        CosConfig(
            Region=settings.cos_region,
            SecretId=settings.cos_secret_id,
            SecretKey=settings.cos_secret_key,
            Scheme="https",
        )
    )
    client.put_object(
        Bucket=settings.cos_bucket,
        Body=data,
        Key=key,
        ContentType=mimetypes.guess_type(key)[0] or "application/octet-stream",
    )


async def save_upload(data: bytes, ext: str) -> tuple[str, str]:
    """保存上传字节流，返回 (文件名, 访问 URL)。

    COS 已配置 → 写入 <prefix>/<yyyyMM>/<name> 并返回绝对 URL；
    否则 → 落地本地磁盘（兼容旧行为），返回相对路径 /uploads/<name>。
    """
    name = f"{datetime.now().strftime('%Y%m%d')}_{uuid.uuid4().hex[:8]}{ext}"
    if cos_enabled():
        key = f"{settings.cos_prefix}/{datetime.now().strftime('%Y%m')}/{name}"
        try:
            # qcloud_cos 为同步 SDK，放线程池执行避免阻塞事件循环
            await asyncio.to_thread(_sync_upload, data, key)
        except Exception:
            logger.exception("COS 上传失败 key=%s", key)
            raise
        return name, cos_public_url(key)

    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    (upload_dir / name).write_bytes(data)
    return name, f"/uploads/{name}"
