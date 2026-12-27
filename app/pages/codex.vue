<template>
  <UiContainer>
    <div class="codex">
      <aside>
        <UiIcon :icon="lucideConstruction" />
        <p>{{ t("codex.explanation") }}</p>
      </aside>

      <UiReadmeRenderer
        name="CodexMods/.github"
        path="profile/README.md"
      />
    </div>
  </UiContainer>
</template>

<script setup lang="ts">
import lucideConstruction from "~icons/lucide/construction"

const { t } = useI18n()

usePageMetadata({
  title: () => t("codex.head"),
  description: () => t("codex.description"),
  image: [ "/img/system/projects/Codex.jpg", "500px", "500px" ],
  glowColor: false,
})
</script>

<style scoped lang="scss">
.codex {
  width: min(100%, max(58rem, 68.45vw));
  margin-inline: auto;
}

aside {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  padding: 1.25rem;
  margin-bottom: 2rem;
  background: var(--surface);
  color: var(--text-dark);
  border: 1px solid var(--line);
  border-radius: 0.75rem;

  .ui-icon {
    color: var(--primary-text);
    flex-shrink: 0;
    font-size: 1.5rem;
  }
}
</style>
