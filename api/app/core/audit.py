"""后台操作审计：统一写 audit_logs 表，失败不阻断主流程。"""
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.extend import AuditLog
from app.models.user import User


async def write_audit(
    db: AsyncSession,
    user: User | None,
    action: str,
    target: str = "",
    detail: str = "",
    ip: str = "",
) -> None:
    """记录一条审计日志；审计写入失败仅打日志，不影响业务请求。"""
    try:
        db.add(AuditLog(
            user_id=user.id if user else 0,
            username=(user.username or user.nickname) if user else "-",
            action=action,
            target=target[:256],
            detail=detail[:2000],
            ip=ip[:64],
        ))
        await db.commit()
    except Exception:  # noqa: BLE001 审计失败不应影响业务
        import logging

        logging.getLogger("audit").exception("审计日志写入失败: %s %s", action, target)
        await db.rollback()
