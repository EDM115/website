<template>
  <header
    class="site-header"
    :class="{ 'over-sky': (route.path === '/' || error?.status === 404) && y < 24 }"
  >
    <div class="wrap bar">
      <UiGlass />
      <div
        ref="dock"
        class="brand-slot"
      >
        <NuxtLink
          class="brand"
          :class="{ scrolling: isScrolling, pending: hideBrand, floating: brandStyle }"
          :style="brandStyle"
          to="/"
          :aria-label="'EDM115 · ' + t('home.home')"
          @transitionrun.self="trackWordmark"
          @transitionend.self="trackWordmark"
          @transitioncancel.self="trackWordmark"
        >
          <UiWordmark
            :typing
            :blink="!typing && (Boolean(brandStyle) || moving)"
            @animationend.self="typing = false"
          />
        </NuxtLink>
      </div>
      <nav
        class="desktop-links"
        :aria-label="t('navbar.main')"
      >
        <NuxtLink
          v-for="item in links"
          :key="item.to"
          :to="item.to"
          :class="{ current: item.active }"
          :aria-current="item.active ? 'location' : undefined"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <div class="utilities">
        <UiButton
          class="locale"
          variant="flat"
          :title="languageAction"
          :aria="languageAction"
          @click="switchLocale"
        >
          <UiIcon
            :icon="globe"
            aria-hidden="true"
          />
          <span
            class="flag"
            aria-hidden="true"
          >{{ locale === "fr" ? "🇫🇷" : "🇺🇸" }}</span>
        </UiButton>
        <span class="divider" />
        <UiThemeButton reveal />
        <UiButton
          class="menu-button"
          variant="flat"
          :aria="t('navbar.main')"
          aria-haspopup="dialog"
          aria-controls="navigation"
          :icon="menu"
          @click="panel?.showModal()"
        />
      </div>
    </div>
  </header>

  <dialog
    id="navigation"
    ref="panel"
    :aria-label="t('navbar.main')"
    @click.self="panel?.close()"
  >
    <div class="wrap mobile-content">
      <div class="bar">
        <NuxtLink
          class="brand"
          to="/"
          :aria-label="'EDM115 · ' + t('home.home')"
          @click="panel?.close()"
        >
          <UiWordmark />
        </NuxtLink>
        <UiButton
          autofocus
          variant="flat"
          :aria="t('navbar.close')"
          :icon="close"
          @click="panel?.close()"
        />
      </div>
      <nav :aria-label="t('navbar.main')">
        <NuxtLink
          v-for="item in links"
          :key="item.to"
          :to="item.to"
          :class="{ current: item.active }"
          @click="panel?.close()"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
      <section
        class="navbar-mobile-panel"
        @click="closeOnLink"
      />
    </div>
  </dialog>
</template>

<script setup lang="ts">
import close from "~icons/lucide/x"
import globe from "~icons/lucide/globe"
import menu from "~icons/lucide/menu"

import type { WordmarkPlacement } from "~/types"

const {
  locale,
  setLocale,
  t,
} = useI18n()
const {
  y, isScrolling,
} = useWindowScroll()
const route = useRoute()
const error = useError()
const panel = useTemplateRef("panel")
const wide = useMediaQuery("(min-width: 961px)")
const motion = usePreferredReducedMotion()
const dock = useTemplateRef("dock")
const homeWordmark = useHomeWordmark()
const mounted = useMounted()
const moving = ref(false)
const typing = ref(false)
let firstVisit = true
const placement = shallowRef<WordmarkPlacement>()

// On route changes the wordmark can still be travelling after the hero has unmounted
function trackWordmark(event: TransitionEvent) {
  if (event.propertyName === "transform") {
    moving.value = event.type === "transitionrun"
  }
}

// Measure the two stationary boxes only when layout changes, then interpolate on scroll
function measureWordmark() {
  const heading = homeWordmark.value

  if (!heading || !dock.value) {
    placement.value = undefined

    return
  }

  const start = dock.value.getBoundingClientRect()
  const end = heading.getBoundingClientRect()

  if (!start.width || !end.width) {
    return
  }

  placement.value = {
    x: end.left - start.left,
    y: Math.max(1, end.top + window.scrollY - start.top),
    scale: end.width / start.width,
  }
  heading.toggleAttribute("data-linked", motion.value !== "reduce")

  if (firstVisit) {
    firstVisit = false
    typing.value = !window.scrollY && !route.hash && motion.value !== "reduce"
  }
}

watch(motion, () => {
  typing.value = false
})

useResizeObserver(() => {
  const heading = homeWordmark.value

  return [ dock.value, heading, heading?.parentElement, heading?.closest<HTMLElement>(".skyline") ]
}, measureWordmark)
watch([ homeWordmark, motion, locale ], measureWordmark, { flush: "post" })
onMounted(measureWordmark)

const hideBrand = computed(() => route.path === "/" && (!mounted.value || (motion.value === "reduce" && placement.value && y.value < placement.value.y)))
const brandStyle = computed(() => {
  const hero = placement.value

  if (!hero || motion.value === "reduce" || y.value >= hero.y) {
    return
  }

  // Ease the scroll-driven movement just past both endpoints, with the same midpoint and exact resting positions
  const progress = 1 - (Math.max(0, y.value) / hero.y)
  const remaining = progress + (1.32 * progress * (1 - progress) * ((2 * progress) - 1))
  const scale = 1 + ((hero.scale - 1) * remaining)

  return {
    transform: `translate(${hero.x * remaining}px, ${hero.y * remaining}px) scale(${scale})`,
    filter: `drop-shadow(0 ${remaining}px 0 rgb(84 57 142 / 42%))`,
  }
})

const languageAction = computed(() => (locale.value === "fr"
  ? "Français · Switch to English"
  : "English · Passer en français"))
const links = computed(() => [
  {
    label: t("home.projects"), to: "/projects", active: route.path.startsWith("/projects"),
  },
  {
    label: t("home.blog"), to: "/blog", active: route.path.startsWith("/blog"),
  },
  {
    label: "CodexMods", to: "/codex", active: route.path === "/codex",
  },
  {
    label: "unzip-bot", to: "/unzip", active: route.path === "/unzip",
  },
])

watch(wide, (value) => {
  if (value) {
    panel.value?.close()
  }
})

watch(() => route.fullPath, () => panel.value?.close())

function closeOnLink(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest("a")) {
    panel.value?.close()
  }
}

async function switchLocale() {
  const language = locale.value === "fr"
    ? "en"
    : "fr"

  await setLocale(language)
  localStorage.setItem("i18n", language)
}
</script>

<style scoped lang="scss">
.site-header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 20;

  .bar {
    /* Borrow space from the gutters first, then move the contents in on narrow screens */
    --bar-gap: 0.5rem;
    --bar-radius: calc(var(--bar-height) / 2 - var(--bar-gap));
    --bar-outset: min(var(--bar-radius), var(--gutter) - var(--bar-gap));
    position: relative;
    isolation: isolate;
    padding-inline: calc(var(--bar-radius) - var(--bar-outset));
  }

  .glass-surface {
    --glass-bg: rgb(from var(--bg) r g b / 50%);
    --glass-blur: 6px;
    inset: var(--bar-gap) calc(-1 * var(--bar-outset));
    border-radius: var(--bar-radius);
    filter: drop-shadow(0 3px 8px rgb(0 0 0 / 8%));
  }

  &.over-sky .glass-surface {
    opacity: 0;
  }
}

.bar,
.utilities,
.desktop-links {
  display: flex;
  align-items: center;
}

.bar {
  height: var(--bar-height);
  justify-content: space-between;
}

.brand-slot,
.mobile-content .brand {
  width: clamp(5.75rem, 8vw, 7rem);
  aspect-ratio: 70 / 12;
}

.brand {
  display: block;
  color: var(--text);
  transform-origin: top left;
  position: relative;

  &::before {
    content: "";
    position: absolute;
    inset: -0.75rem 0;
  }

  &.floating::before {
    inset: 0;
  }

  &.pending {
    display: none;
  }

  @media (prefers-reduced-motion: no-preference) {
    &:not(.scrolling) {
      transition: transform 620ms cubic-bezier(0.46, -0.085, 0.24, 1.085), filter 360ms ease;
    }
  }
}

.desktop-links {
  gap: clamp(1.25rem, 2.45vw, 2.45rem);

  a {
    position: relative;
    padding-block: 0.7rem;
    color: var(--text-dark);
    font-size: 0.95rem;
    letter-spacing: -0.015em;
    font-weight: 530;

    &::before {
      content: "";
      position: absolute;
      bottom: 0.2rem;
      left: 0;
      right: 0;
      height: 2px;
      background: var(--primary);
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform 180ms ease;
    }

    &.current,
    &:hover {
      color: var(--text);

      &::before {
        transform: scaleX(1);
      }
    }
  }
}

.utilities {
  --tap-size: 2.75rem;
  --icon-size: 1.35rem;
  justify-content: flex-end;
  gap: 0.4rem;
  /* Align the visible icon with the end of the straight edge, retaining its full hit area */
  margin-inline-end: calc((var(--icon-size) - var(--tap-size)) / 2);

  .ui-btn {
    padding: 0;
    height: var(--tap-size);
    min-width: var(--tap-size);

    &:hover {
      color: var(--primary-text);
    }
  }

  .locale {
    padding-inline: 0.4rem;
    font-size: 1.125rem;

    :deep(.ui-btn--inside-text) {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .flag {
      display: grid;
      place-items: center;
      width: 1.25em;
      height: 1em;
      font: 400 1.25rem / 1 var(--font-body);
      font-variant-emoji: emoji;
    }
  }

  .menu-button {
    width: var(--tap-size);
    font-size: var(--icon-size);
  }
}

.divider {
  height: 1.15rem;
  border-inline-start: 1px solid rgb(from var(--text) r g b / 28%);
}

.menu-button.ui-btn {
  display: none;
}

#navigation {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100dvh;
  max-height: none;
  background: var(--bg);
  color: var(--text);
  border: 0;
  overflow-y: auto;

  nav {
    padding-top: 1rem;

    a {
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--text);
      border-bottom: 1px solid var(--line);
      padding-block: 1rem;
      font-size: clamp(1.5rem, 6vw, 2.5rem);
      font-weight: 650;
      letter-spacing: -0.04em;

      &.current {
        color: var(--primary-text);
      }
    }
  }

  .navbar-mobile-panel:not(:empty) {
    margin-top: 2.5rem;
  }
}

@media (max-width: 960px) {
  .desktop-links {
    display: none;
  }

  .menu-button.ui-btn {
    display: inline-flex;
  }

  .utilities {
    --icon-size: 1.5rem;
    gap: 0.125rem;
  }
}

@media (max-width: 380px) {
  .divider {
    display: none;
  }
}
</style>
