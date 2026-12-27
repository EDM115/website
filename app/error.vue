<template>
  <NuxtLayout>
    <section
      v-if="error.status === 404"
      class="skyline"
    >
      <div class="wrap composition">
        <div class="introduction">
          <h1>
            <span class="sr-only">404</span>
            <svg
              class="wordmark"
              aria-hidden="true"
              viewBox="0 0 40.5 12"
              fill="currentColor"
              fill-rule="evenodd"
            >
              <path d="M0 5h1.5V3H3V1.5h1.5V0h5v5.5H11V8H9.5v4h-3V8H0zM3.5 5.5h3V2.25H5v1.5H3.5z" />
              <path d="M14 0h8v1.5h1.5v9H22V12h-8v-1.5h-1.5v-9H14zM15.5 2.5v7h5v-7z" />
              <path d="M25 5h1.5V3H28V1.5h1.5V0h5v5.5H36V8h-1.5v4h-3V8H25zM28.5 5.5h3V2.25H30v1.5h-1.5z" />
              <path
                fill="var(--sun)"
                d="M37.5 9.5h3V12h-3z"
              />
            </svg>
          </h1>
          <p class="intro">
            {{ t("error.notFound") }}
          </p>
          <div class="actions">
            <NuxtLink
              class="secondary-action"
              to="/"
            >
              <UiGlass />
              <UiIcon :icon="home" />
              {{ t("error.back") }}
            </NuxtLink>
          </div>
        </div>
      </div>
      <div
        class="landscape"
        aria-hidden="true"
      />
    </section>
    <UiContainer v-else>
      <UiPageCover :title="String(error.status)" />
      <p>{{ error.message }}</p>
      <UiButton
        class="go-home"
        variant="frosted"
        link="/"
        :prepend-icon="home"
        :text="t('error.back')"
      />
    </UiContainer>
  </NuxtLayout>
</template>

<script setup lang="ts">
import home from "~icons/lucide/house"

import type { ErrorPageProps } from "~/types"

const route = useRoute()
const { t } = useI18n()

const props = defineProps<ErrorPageProps>()

useSeoMeta({
  title: () => (props.error.status === 404
    ? `404 - ${t("error.notFound")} - EDM115`
    : undefined),
})

defineOgImage("SystemOgImageTakumi", {
  title: () => props.error.status?.toString(),
  description: () => props.error.statusText,
  path: route.path,
  glowColor: "ff5555",
})
</script>

<style scoped lang="scss">
@use "~/assets/styles/hero";

.skyline {
  display: grid;
}

.composition {
  min-height: auto;
}

.introduction {
  padding-block: clamp(0rem, 10dvh - 2rem, 4rem);
}

.landscape {
  inset: 0;
  height: auto;
  background: url("/img/rouen/dusk-404.webp") var(--align) center / cover no-repeat;
  image-rendering: pixelated;

  :root.light & {
    background-image: url("/img/rouen/day-404.webp");
  }
}

.wordmark {
  display: block;
  /* Match the height of the homepage's 70-unit wordmark */
  width: calc(100% * 40.5 / 70);
}

.secondary-action,
.secondary-action .glass-surface {
  transition: none;
}

@media (orientation: portrait) {
  .skyline {
    grid-template-rows: auto 1fr;
  }

  .introduction {
    width: min(100%, 28rem);
    padding-bottom: 0;
  }

  .landscape {
    position: relative;
    margin-top: -2rem;
    --align: 82%;

    &::after {
      background:
        linear-gradient(to bottom, var(--sky), transparent 30%),
        linear-gradient(to top, var(--bg), transparent 28%);
    }
  }
}

@media (max-width: 760px) and (orientation: landscape) {
  .introduction {
    width: max(45%, 12rem);
  }

  .landscape {
    --align: 66%;

    &::after {
      background:
        linear-gradient(to right, var(--sky), transparent 60%),
        linear-gradient(to top, var(--bg), transparent 30%);
    }
  }
}

@media (max-height: 32rem) {
  h1 {
    margin-block: 0.5rem 0.75rem;
  }

  .wordmark {
    max-width: 55dvh;
  }

  .actions {
    margin-top: 1rem;
  }
}

.go-home {
  margin-top: 1.5rem;
}
</style>
