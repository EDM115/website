import type { RouterConfig } from "@nuxt/schema"

// Hydration, fonts and lazy images can move a fragment after the browser's first scroll
function followInitialAnchor(id: string) {
  const { stop: stopResize } = useResizeObserver(document.body, () => {
    document.getElementById(id)
      ?.scrollIntoView({ behavior: "instant" })
  })
  const stopInput = useEventListener(window, [ "wheel", "pointerdown", "touchstart", "keydown", "pagehide" ], stop, { passive: true })
  const stopNavigation = useNuxtApp().$router.beforeEach(stop)

  function stop() {
    stopResize()
    stopInput()
    stopNavigation()
  }
}

export default { async scrollBehavior(to, from, savedPosition) {
  const nuxtApp = useNuxtApp()

  // The outgoing page may be shorter than the saved position or have the same heading ID
  if (!nuxtApp.isHydrating && to.path !== from.path && (to.hash || savedPosition)) {
    await new Promise<void>((resolve) => {
      nuxtApp.hooks.hookOnce("page:transition:finish", () => {
        requestAnimationFrame(() => resolve())
      })
    })

    if (nuxtApp.$router.currentRoute.value.fullPath !== to.fullPath) {
      return false
    }
  }

  if (savedPosition) {
    return savedPosition
  }

  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "smooth"

  if (to.hash) {
    const id = to.hash.slice(1)

    if (nuxtApp.isHydrating) {
      followInitialAnchor(id)

      return false
    }

    const el = document.getElementById(id)

    if (!el) {
      return false
    }

    return {
      el,
      top: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0,
      behavior,
    }
  }

  if (to.path === from.path && !from.hash && to.fullPath !== from.fullPath) {
    return false
  }

  return {
    top: 0,
    left: 0,
    behavior: to.path === from.path
      ? behavior
      : "instant",
  }
} } satisfies RouterConfig
