<template>
  <HomeBlogList :is-telegram="true" />
</template>

<script setup lang="ts">
const { t } = useI18n()

usePageMetadata({
  title: () => t("blog.telegram.head"),
  description: () => t("blog.telegram.description"),
})
</script>
