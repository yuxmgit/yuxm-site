"""初始化种子数据：创建管理员账号（yuxiangming / yuxiangming）与默认站点设置。

用法：python -m app.seed
生产上线后请立即在后台修改密码。
"""
import asyncio
import json

from sqlalchemy import select

from app.core.config import settings
from app.core.database import SessionLocal, engine
from app.core.security import hash_password
from app.models.user import SiteSetting, User

DEFAULT_SETTINGS = {
    "site_name": "虞先森的技术站",
    "seo_description": "零基础技术教程站：Redis 集群、MySQL 主从、Jenkins、Docker、消息队列（RabbitMQ/Kafka/RocketMQ）、JWT、OAuth2、Python 框架实战。",
    "hero_intro": "写教程，也在跑教程。本站自身架构即教程的最佳示例：Nuxt3 + FastAPI + Redis 黑名单踢下线 + Docker + Jenkins；消息队列大章配 Python + Docker 一键实验。",
    "announcement": "",
    # 备案信息：后台「站点设置 → 备案信息」填写后，首页底部自动展示
    "icp": "",
    "police": "",  # 公安网备展示文案，如：京公网安备 11010802036736号
    "police_code": "",  # 公安部查询编号；留空时前台自动从文案提取数字
    "github_url": "https://github.com/yuxiangming",
    "gitee_url": "https://gitee.com/yuxiangming",
    # 前台互动总开关：后台「站点设置 → 功能开关」控制
    "interactions_enabled": "false",
}


async def seed() -> None:
    async with SessionLocal() as db:
        result = await db.execute(select(User).where(User.username == settings.admin_init_username))
        admin = result.scalar_one_or_none()
        if admin is None:
            admin = User(
                username=settings.admin_init_username,
                password_hash=hash_password(settings.admin_init_password),
                nickname="管理员",
                role="admin",
            )
            db.add(admin)
            print(f"已创建管理员账号：{settings.admin_init_username}（上线后请立即修改密码）")
        else:
            print("管理员账号已存在，跳过")

        for key, value in DEFAULT_SETTINGS.items():
            exists = await db.execute(select(SiteSetting).where(SiteSetting.key == key))
            if exists.scalar_one_or_none() is None:
                db.add(SiteSetting(key=key, value=json.dumps(value, ensure_ascii=False)))
        await db.commit()
    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(seed())
