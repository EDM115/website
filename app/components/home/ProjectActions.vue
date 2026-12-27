<template>
  <div class="project-actions">
    <UiButton
      v-for="action in actions"
      :key="action.link"
      :link="action.link"
      :text="action.text"
      :aria="title ? action.text + ' · ' + title : undefined"
      :prepend-icon="action.icon"
      variant="tonal"
      color="primary"
    />
  </div>
</template>

<script setup lang="ts">
import type { ProjectActionsProps } from "~/types"

defineProps<ProjectActionsProps>()
</script>

<style scoped lang="scss">
.project-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  min-width: 0;

  .ui-btn {
    --button-inset: 0.75rem;
    overflow-wrap: anywhere;
    min-width: 0;
    padding-block: 0.5rem;

    :deep(svg) {
      flex-shrink: 0;
    }
  }
}
</style>
