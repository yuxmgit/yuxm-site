"""Cloudflare Turnstile 人机验证：后端二次校验（siteverify）。

前端 widget 通过后拿到一次性 token，随请求体提交；这里拿 SecretKey 向
Cloudflare 验证 token 真实性（绑定用户 IP、防重放由 Cloudflare 侧保证）。
未配置 TURNSTILE_SECRET_KEY 时跳过校验（本地开发），与 _send_sms 的
降级策略一致；生产环境务必在 deploy/.env 中配置。
"""
import httpx

from app.core.config import settings

SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


class TurnstileError(Exception):
    """人机验证未通过。"""


async def verify_turnstile(token: str, user_ip: str) -> None:
    """校验 Turnstile token；未配置密钥时直接放行（仅限开发环境）。"""
    if not settings.turnstile_secret_key:
        return
    if not token:
        raise TurnstileError("请先完成人机验证")
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.post(
                SITEVERIFY_URL,
                data={
                    "secret": settings.turnstile_secret_key,
                    "response": token,
                    "remoteip": user_ip,
                },
            )
        success = bool(resp.json().get("success"))
    except (httpx.HTTPError, ValueError):
        # Cloudflare 侧网络异常时放行，避免第三方抖动导致本站不可登录；
        # 后续仍有 IP 限频 / 登录锁定兜底
        return
    if not success:
        raise TurnstileError("人机验证未通过，请刷新后重试")
