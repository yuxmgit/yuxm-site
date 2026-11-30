"""邮件订阅：登记订阅名单 + 退订令牌。

SMTP 发信未接入（无配置时仅记录名单，表结构已就绪）；
接入发送服务后，可在调度器里对新文章做批量通知。
"""
import re
import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.extend import EmailSubscriber

router = APIRouter(prefix="/subscribe", tags=["subscribe"])

EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


class SubscribeIn(BaseModel):
    email: str = Field(min_length=5, max_length=128)


@router.post("")
async def subscribe(body: SubscribeIn, db: AsyncSession = Depends(get_db)) -> dict:
    """登记订阅（幂等：重复订阅返回成功）。"""
    email = body.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "邮箱格式不正确")
    existing = await db.scalar(select(EmailSubscriber).where(EmailSubscriber.email == email))
    if existing is None:
        db.add(EmailSubscriber(email=email, token=secrets.token_urlsafe(16)))
        await db.commit()
        return {"code": 0, "message": "订阅成功", "data": None}
    if not existing.confirmed:
        existing.confirmed = True
        await db.commit()
    return {"code": 0, "message": "已订阅", "data": None}


@router.get("/unsubscribe")
async def unsubscribe(token: str, db: AsyncSession = Depends(get_db)) -> dict:
    """通过令牌退订（订阅时生成的 token，可放在邮件链接里）。"""
    row = await db.scalar(select(EmailSubscriber).where(EmailSubscriber.token == token))
    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "订阅记录不存在")
    row.confirmed = False
    await db.commit()
    return {"code": 0, "message": "已退订", "data": None}
