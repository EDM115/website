<template>
  <HomeBlogList :is-telegram="false" />
</template>

<script setup lang="ts">
const { t } = useI18n()

usePageMetadata({
  title: () => t("blog.head"),
  description: () => t("blog.description"),
})
</script>
