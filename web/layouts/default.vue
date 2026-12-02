<script setup lang="ts">
// 全站默认布局：公告条 + 导航栏（固定顶部）+ 内容区 + 页脚
const { init: initDark } = useDarkMode()
onMounted(() => initDark())

// 全站公告：后台「站点设置 → 全站公告」，留空不展示
const settings = useSiteSettings()
const announcement = computed(() => (settings.value.announcement || '').trim())
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <SiteHeader />
    <main class="flex-1 pt-16">
      <div
        v-if="announcement"
        class="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-200"
      >
        {{ announcement }}
      </div>
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
