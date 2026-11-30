<script setup lang="ts">
// 留言板：复用评论体系（slug=guestbook），隐藏点赞/收藏/笔记
import { MessagesSquare } from 'lucide-vue-next'

useSeoMeta({
  title: '留言板 | 虞先森的技术站',
  description: '留下你的问题、建议或打个招呼，我会尽量一一回复。'
})
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-8 animate-fade-in">
    <header class="doc-hero mb-8 animate-fade-in-up">
      <div class="relative z-10">
        <div class="mb-3 flex items-center gap-2">
          <span class="doc-chip"><MessagesSquare class="h-3.5 w-3.5" />互动区</span>
          <span class="doc-chip">欢迎灌水</span>
        </div>
        <h1 class="mb-2 text-3xl font-bold tracking-tight">留言<span class="text-primary-brand">板</span></h1>
        <p class="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          学习中遇到问题、对教程有建议，或者单纯想打个招呼，都可以在这里留言。我会尽量一一回复。
        </p>
      </div>
    </header>

    <PostInteractive slug="guestbook" mode="guestbook" />
  </div>
</template>
