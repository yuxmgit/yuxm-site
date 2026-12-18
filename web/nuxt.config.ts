// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },

  modules: ['@nuxt/content', '@nuxtjs/tailwindcss'],

  // @nuxtjs/tailwindcss 默认注入的 tailwindcss/nesting 在 Tailwind 3.4 + Nuxt 4 下
  // 解析失败会产生 NUXT_B7027 警告；本站 CSS 未使用原生嵌套，直接关闭即可。
  postcss: {
    plugins: {
      'tailwindcss/nesting': false
    }
  },

  // 内容配置（@nuxt/content v3）：集合定义见 content.config.ts
  content: {
    build: {
      markdown: {
        // TOC 需包含 h2/h3（默认 depth 为 2）
        toc: { depth: 3 },
        highlight: {
          theme: {
            default: 'github-light',
            dark: 'github-dark'
          },
          // v3 中显式指定 langs 会覆盖默认列表，故需包含默认语言
          langs: [
            'js', 'jsx', 'json', 'ts', 'tsx', 'vue', 'css', 'html', 'bash',
            'md', 'mdc', 'yaml',
            'shell', 'yml', 'sql', 'docker', 'dockerfile', 'python',
            'javascript', 'typescript', 'nginx', 'ini', 'toml', 'markdown',
            'c', 'go', 'diff'
          ]
        }
      }
    }
  },

  runtimeConfig: {
    // 服务端专用密钥（Nitro server routes 中使用），由环境变量覆盖
    oauthGithubSecret: '',
    oauthGiteeSecret: '',
    public: {
      // FastAPI 后端地址
      apiBase: 'http://localhost:8000',
      // 前台互动开关：默认 false；恢复时由 NUXT_PUBLIC_INTERACTIONS_ENABLED=true 覆盖
      interactionsEnabled: false,
      siteName: '虞先森的技术站',
      githubUrl: 'https://github.com/yuxiangming',
      giteeUrl: 'https://gitee.com/yuxiangming',
      // Cloudflare Turnstile Site Key（公开，可出现在前端）；生产由 NUXT_PUBLIC_TURNSTILE_SITE_KEY 覆盖
      // 未配置时登录/注册表单自动隐藏人机验证组件并跳过 token
      turnstileSiteKey: ''
    }
  },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' }
      ]
    }
  }
})
