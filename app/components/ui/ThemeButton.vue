<template>
  <UiButton
    class="theme"
    variant="flat"
    :title="t('navbar.theme')"
    :aria="t('navbar.theme')"
    @click="switchTheme"
  >
    <span
      class="theme-icon"
      aria-hidden="true"
    >
      <UiIcon
        class="sun-icon"
        :icon="sun"
      />
      <UiIcon
        class="moon-icon"
        :icon="moon"
      />
    </span>
  </UiButton>
</template>

<script setup lang="ts">
import moon from "~icons/lucide/moon"
import sun from "~icons/lucide/sun"

import type { UiThemeButtonProps } from "~/types"

const props = defineProps<UiThemeButtonProps>()
const { t } = useI18n()
const { toggleTheme } = useCustomTheme()
const motion = usePreferredReducedMotion()

async function switchTheme() {
  if (!props.reveal || !document.startViewTransition || motion.value === "reduce") {
    toggleTheme()

    return
  }

  const root = document.documentElement

  root.classList.add("theme-transition")

  try {
    await document.startViewTransition(async () => {
      toggleTheme()
      await nextTick()
    }).finished
  } finally {
    root.classList.remove("theme-transition")
  }
}
</script>

<style scoped lang="scss">
.theme.ui-btn {
  width: var(--tap-size, 2.75rem);
  height: var(--tap-size, 2.75rem);
  padding: 0;
  font-size: var(--icon-size, 1.35rem);

  :deep(.ui-btn--inside-text) {
    display: flex;
  }
}

.theme-icon {
  display: grid;

  .ui-icon {
    grid-area: 1 / 1;
    transition: transform 420ms ease, opacity 240ms ease;
  }

  :root.light & .sun-icon {
    transform: rotate(120deg) scale(0.35);
    opacity: 0;
  }

  :root:not(.light) & .moon-icon {
    transform: rotate(-120deg) scale(0.35);
    opacity: 0;
  }

  /* The page reveal animates the two icon snapshots separately */
  :root.theme-transition & .ui-icon {
    transition: none;
  }
}
</style>
