"""应用配置：全部敏感项来自环境变量 / .env，禁止硬编码。"""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # 应用
    app_env: str = "dev"
    app_host: str = "0.0.0.0"
    app_port: int = 8000
    frontend_origin: str = "http://localhost:3000"
    # 前台互动开关：默认关闭（评论/留言/点赞/收藏/笔记）；恢复时设为 true
    interactions_enabled: bool = False

    # 上传：配置 COS 后文件直接上传腾讯云对象存储并返回绝对 URL；
    # 未配置（SecretId/Key/Bucket 为空）时回退本地磁盘存储，保证本地开发开箱即用
    upload_dir: str = "uploads"
    upload_max_mb: int = 10

    # 腾讯云 COS 对象存储
    cos_secret_id: str = ""
    cos_secret_key: str = ""
    cos_region: str = "ap-shanghai"
    cos_bucket: str = ""
    cos_prefix: str = "uploads"
    cos_cdn_domain: str = ""

    # MySQL
    mysql_host: str = "127.0.0.1"
    mysql_port: int = 3306
    mysql_user: str = "yuxm"
    mysql_password: str = ""
    mysql_database: str = "yuxm_site"

    # Redis
    redis_host: str = "127.0.0.1"
    redis_port: int = 6379
    redis_password: str = ""
    redis_db: int = 0

    # JWT
    jwt_secret: str = "dev-secret"
    jwt_algorithm: str = "HS256"
    jwt_access_expire_minutes: int = 15
    jwt_refresh_expire_days: int = 7

    # 管理员种子账号
    admin_init_username: str = "yuxiangming"
    admin_init_password: str = "yuxiangming"

    # 腾讯云 SMS
    sms_secret_id: str = ""
    sms_secret_key: str = ""
    sms_app_id: str = ""
    sms_sign_name: str = ""
    sms_template_id: str = ""
    sms_code_expire_seconds: int = 300
    sms_resend_interval_seconds: int = 60

    # OAuth
    github_client_id: str = ""
    github_client_secret: str = ""
    github_redirect_uri: str = "http://localhost:3000/server/auth/github/callback"
    gitee_client_id: str = ""
    gitee_client_secret: str = ""
    gitee_redirect_uri: str = "http://localhost:3000/server/auth/gitee/callback"
    qq_client_id: str = ""
    qq_client_secret: str = ""
    qq_redirect_uri: str = "http://localhost:3000/server/auth/qq/callback"

    # Cloudflare Turnstile 人机验证（登录/发短信前置）
    # site_key 公开、经 NUXT_PUBLIC_TURNSTILE_SITE_KEY 注入前端；secret_key 保密、仅后端使用。
    # 未配置 secret_key 时后端跳过校验（本地开发），生产必须在 deploy/.env 配置。
    turnstile_site_key: str = ""
    turnstile_secret_key: str = ""

    # ---- 消息队列演示流水线：腾讯云 TDMQ RabbitMQ / CKafka / TDMQ RocketMQ ----
    # mq_mode: auto=有配置就试云端、失败自动降级模拟；cloud=强制云端；simulation=纯内存模拟
    # 全部通过环境变量注入（deploy/.env），不写代码里；未配置也能在后台完整演示
    mq_mode: str = "auto"
    mq_demo_delay_seconds: int = 8   # RocketMQ 定时消息演示的延迟秒数

    # Serverless 版无需建集群；AMQP 只用账号密码，不需要 AK/SK（CAM 策略只管控制台/云 API）
    rabbitmq_host: str = ""          # Vhost 接入点域名/IP（控制台 → Vhost → 查看接入点，不带 amqp:// 与端口）
    rabbitmq_port: int = 5672
    rabbitmq_vhost: str = "/"        # 填 Vhost 名称，如 yuxm-rabbitmq-vhost（留 / 会连到 default vhost）
    rabbitmq_user: str = ""
    rabbitmq_password: str = ""
    rabbitmq_auto_declare: bool = True  # 客户端自动声明 Exchange/Queue/绑定；云厂禁止时置 false 并在控制台手动建
    rabbitmq_exchange: str = "yuxm.demo.topic"
    rabbitmq_queue: str = "yuxm.demo.notify"

    # CKafka 内网接入点 host:port（通常 :9092）；Topic 与 Consumer Group 必须先在控制台建好
    kafka_bootstrap: str = ""
    kafka_topic: str = "yuxm-demo-events"     # 填控制台「名称」列（如 kafkaTopic01），不是 topic-xxx 的 Topic ID
    kafka_group: str = "yuxm-demo-audit"
    kafka_security_protocol: str = "PLAINTEXT"   # PLAINTEXT / SASL_PLAINTEXT（开了 ACL 才改）
    kafka_sasl_mechanism: str = "PLAIN"          # PLAIN / SCRAM-SHA-512，按「用户管理」里用户类型填
    kafka_sasl_user: str = ""
    kafka_sasl_password: str = ""

    # 5.x gRPC Proxy 内网接入地址，形如 rmq-xxx.rocketmq.sh.tcloud.tencentcloudmq.com:8080
    rocketmq_endpoints: str = ""
    rocketmq_topic: str = "yuxm-demo-orders"      # Topic 管理 → 新建
    rocketmq_group: str = "yuxm-demo-timeout"     # Group 管理 → 新建
    rocketmq_access_key: str = ""    # 「集群权限」启用 ACL 后添加角色生成的 AK/SK；未启用留空
    rocketmq_secret_key: str = ""

    @property
    def mysql_url(self) -> str:
        return (
            f"mysql+aiomysql://{self.mysql_user}:{self.mysql_password}"
            f"@{self.mysql_host}:{self.mysql_port}/{self.mysql_database}?charset=utf8mb4"
        )

    @property
    def redis_url(self) -> str:
        if self.redis_password:
            return f"redis://:{self.redis_password}@{self.redis_host}:{self.redis_port}/{self.redis_db}"
        return f"redis://{self.redis_host}:{self.redis_port}/{self.redis_db}"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
