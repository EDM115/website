<template>
  <header class="page-cover">
    <h1>{{ title }}</h1>
    <slot />
  </header>
</template>

<script setup lang="ts">
import type { UiPageCoverProps } from "~/types"

defineProps<UiPageCoverProps>()
</script>

<style scoped lang="scss">
.page-cover {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  margin-bottom: clamp(1.75rem, 3vw, 2.5rem);

  h1 {
    font-size: clamp(2.25rem, 4vw, 3.5rem);
    line-height: 1.1;
  }
}
</style>
