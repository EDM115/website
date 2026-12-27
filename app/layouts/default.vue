<template>
  <div class="site-layout">
    <NavBar />
    <main
      id="content"
      tabindex="-1"
      :class="{ 'has-fragment': mounted && route.hash, 'not-found': error?.status === 404 }"
    >
      <slot />
    </main>
    <footer class="wrap site-footer">
      <NuxtLink
        class="signature"
        to="/"
        :aria-label="'EDM115 · ' + t('home.home')"
      >
        <svg
          v-if="error?.status !== 404"
          class="footer-cat"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          shape-rendering="crispEdges"
        >
          <path d="M2 3h3v2h2v2h3V6h4v1h3V5h2V3h3v8h2v7h-2v2h-3v2H5v-2H2v-2H0v-7h2z" />
          <path
            d="M4 6h1v2h2v2H4zm16 0h-1v2h-2v2h3zM2 16h3v2H2zm17 0h3v2h-3z"
            fill="#f36440"
          />
          <path
            d="M7 16h3v-1h4v1h3v4H7zM4 18h16v2H4z"
            fill="#ffe5c1"
          />
          <path
            d="M5 11h3v4H5zm11 0h3v4h-3zm-5 4h2v2h-2zm-2 2h2v1H9zm4 0h2v1h-2z"
            fill="#1c132d"
          />
          <path
            d="M5 11h1v1H5zm11 0h1v1h-1z"
            fill="#fff"
          />
        </svg>
        <UiWordmark />
      </NuxtLink>
      <CookieConsent />
    </footer>
    <BackToTop />
  </div>
</template>

<script setup lang="ts">
import { polyfillCountryFlagEmojis } from "country-flag-emoji-polyfill"
import { joinURL } from "ufo"

const { app } = useRuntimeConfig()
const i18nHead = useLocaleHead()
const route = useRoute()
const error = useError()
const mounted = useMounted()
const {
  locale,
  setLocale,
  t,
} = useI18n()

watch(() => route.path, () => {
  document.getElementById("content")
    ?.focus({ preventScroll: true })
})

const favicon = computed(() => {
  switch (route.path.replace(/\/$/, "")) {
    case "/codex":
      return "/img/projects/Codex.webp"
    case "/unzip":
      return "/img/projects/unzip-bot.webp"
    default:
      return "/img/profile-img.webp"
  }
})

useHead({
  link: [
    {
      key: "favicon", rel: "icon", type: "image/webp", href: favicon,
    },
  ],
  htmlAttrs: {
    lang: () => i18nHead.value.htmlAttrs.lang ?? "en",
  },
})

const pageUrl = createSitePathResolver({
  absolute: true, withBase: true, canonical: true,
})

useSeoMeta({
  ogUrl: () => toValue(pageUrl(route.path)),
  ogLocale: () => (locale.value === "fr"
    ? "fr_FR"
    : "en_US"),
})

useCopySlug()
useCopyCode()

const browserLocale = useBrowserLocale()

onMounted(() => {
  const storedLocale = localStorage.getItem("i18n")
  const preferred = storedLocale === "en" || storedLocale === "fr"
    ? storedLocale
    : browserLocale === "fr"
      ? "fr"
      : "en"

  if (locale.value !== preferred) {
    void setLocale(preferred)
  }

  if (storedLocale !== preferred) {
    localStorage.setItem("i18n", preferred)
  }

  polyfillCountryFlagEmojis(
    "Twemoji Country Flags",
    joinURL(app.baseURL, "fonts/TwemojiCountryFlags.woff2"),
  )
})
</script>

<style lang="scss">
html:has(dialog[open]),
html.panorama-transition {
  overflow: hidden;
}

// Hold the page at its normal width until the browser restores the scrollbar after the zoom
html.panorama-transition {
  .site-layout {
    padding-inline-end: var(--page-scrollbar);
  }

  .site-header {
    inset-inline-end: var(--page-scrollbar);
  }
}

.site-layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

// Give the 404 the space left by the footer, letting taller content grow naturally
main.not-found {
  display: grid;
  flex-grow: 1;

  + .site-footer {
    padding-block: clamp(0.5rem, 3.5dvh, 2rem);
  }
}

.site-footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  margin-block-start: auto;
  padding-block: 1.75rem 3rem;
  border-top: 1px solid var(--line);
  font-size: 0.9rem;
  color: var(--text-muted);

  a {
    display: inline-flex;
    align-items: center;
    min-height: 2.5rem;
    color: inherit;

    &:hover {
      color: var(--primary-text);
    }
  }

  .signature {
    color: var(--text);
    font-size: 1.125rem;
    font-weight: 780;
    letter-spacing: -0.045em;
    gap: 0.55rem;
    margin-right: auto;

    .footer-cat {
      width: 1.625rem;
      height: 1.625rem;
      color: var(--sun);
    }

    .wordmark {
      width: 5.5rem;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .signature:is(:hover, :focus-visible) .footer-cat {
      animation: hop 370ms steps(5);
    }
  }

  @media (max-width: 720px) {
    gap: 0.5rem 1rem;
    padding-bottom: 5rem;
  }
}

@keyframes hop {
  45% { transform: translateY(-0.4rem) rotate(-8deg); }
  75% { transform: translateY(0.05rem) rotate(3deg); }
}

@media (prefers-reduced-motion: no-preference) {
  .page-enter-active,
  .page-leave-active {
    transition: opacity 220ms ease, filter 220ms ease, translate 220ms ease;
  }

  .page-enter-from,
  .page-leave-to {
    opacity: 0;
    filter: blur(0.25rem);
  }

  main:not(.has-fragment) > .page-enter-from.wrap {
    translate: 0 0.75rem;
  }

  .page-leave-to {
    translate: 0 -0.5rem;
  }
}
</style>
