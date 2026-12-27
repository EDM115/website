<template>
  <div
    ref="settings"
    class="privacy"
    @mouseenter="hover"
    @mouseleave="leave"
    @focusout="onFocusOut"
    @keydown.esc="close"
  >
    <UiButton
      variant="flat"
      :icon="chart"
      :aria="t('cookies.settings')"
      :aria-expanded="open"
      aria-controls="analytics-options"
      @click="toggle"
    />
    <div
      v-show="open"
      id="analytics-options"
      ref="panel"
      class="panel"
      role="group"
      :aria-label="t('cookies.settings')"
    >
      <div class="analytics glass">
        <p>{{ t("cookies.text") }}</p>
        <UiButton
          class="reject"
          variant="flat"
          :aria-pressed="choice === false"
          @click="handleAccept(false)"
        >
          {{ t("cookies.reject") }}
        </UiButton>
        <UiButton
          class="accept"
          variant="flat"
          :aria-pressed="choice === true"
          @click="handleAccept(true)"
        >
          {{ t("cookies.accept") }}
        </UiButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import chart from "~icons/lucide/chart-no-axes-column"

import type { ConsentMenuBounds } from "~/types"

const { t } = useI18n()
const settings = useTemplateRef("settings")
const panel = useTemplateRef("panel")
const open = ref(false)
const pinned = ref(false)
const choice = ref<boolean>()
const canHover = useMediaQuery("(hover: hover)")
const crossing = shallowRef<ConsentMenuBounds>()
const {
  start: scheduleClose, stop: cancelClose,
} = useTimeoutFn(close, 160, { immediate: false })

function hover() {
  if (canHover.value) {
    cancelClose()
    crossing.value = undefined
    open.value = true
  }
}

// Allow a diagonal path to the far edge of the panel without covering neighbouring links with a hit box
function followPointer(event: MouseEvent) {
  if (!crossing.value) {
    return
  }

  const {
    trigger, menu,
  } = crossing.value
  const {
    clientX: x, clientY: y,
  } = event
  const progress = Math.min(1, Math.max(0, (x - menu.left) / Math.max(1, trigger.left - menu.left)))
  const tolerance = 12

  if (x < menu.left - tolerance || x > menu.right + tolerance || y < menu.top - tolerance || y > menu.bottom + (progress * trigger.height) + tolerance) {
    crossing.value = undefined
    scheduleClose()
  }
}

useEventListener(() => (crossing.value
  ? window
  : null), "mousemove", followPointer)
useEventListener(() => (crossing.value
  ? document
  : null), "mouseleave", close)

function leave(event: MouseEvent) {
  if (!open.value || pinned.value || !settings.value || !panel.value || settings.value.contains(document.activeElement)) {
    return
  }

  crossing.value = {
    trigger: settings.value.getBoundingClientRect(),
    menu: panel.value.getBoundingClientRect(),
  }
  followPointer(event)
}

function close() {
  cancelClose()
  crossing.value = undefined
  open.value = false
  pinned.value = false
}

function toggle() {
  cancelClose()
  crossing.value = undefined
  pinned.value = !pinned.value
  open.value = pinned.value
}

function onFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !settings.value?.contains(event.relatedTarget)) {
    close()
  }
}

onClickOutside(settings, close)
const route = useRoute()

watch(() => route.path, close)

const cloudflareWebAnalyticsToken = "bc6495e08a30452e82f5ff0613cdc85b"
const nuxtApp = useNuxtApp()
let loaded = false

function handleAccept(accepted: boolean) {
  if (!import.meta.client) {
    return
  }

  choice.value = accepted
  close()

  if (accepted) {
    localStorage.setItem("cookie-consent", "true")

    // The registry can start loading on registration, so register only after an explicit opt-in
    if (!loaded) {
      loaded = true
      nuxtApp.runWithContext(() => {
        useScriptCloudflareWebAnalytics({ token: cloudflareWebAnalyticsToken })
      })
    }
  } else {
    const wasAccepted = localStorage.getItem("cookie-consent") === "true"

    localStorage.setItem("cookie-consent", "false")

    // Remove an already loaded analytics script when consent is withdrawn
    if (wasAccepted) {
      window.location.reload()
    }
  }
}

onMounted(() => {
  const localStorageCookieConsent = localStorage.getItem("cookie-consent")

  if (localStorageCookieConsent !== null) {
    handleAccept(localStorageCookieConsent === "true")
  }
})
</script>

<style scoped lang="scss">
.privacy {
  position: relative;

  > .ui-btn {
    width: 2.75rem;
    height: 2.75rem;
    font-size: 1.4rem;
    color: var(--text-muted);

    &:hover,
    &[aria-expanded="true"] {
      color: var(--primary-text);
    }
  }
}

.panel {
  position: absolute;
  right: 0;
  bottom: 100%;
  width: min(20rem, 100vw - 2 * var(--gutter));
  padding-bottom: 0.375rem;
  z-index: 4;
}

.analytics {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 1.125rem;
  background: var(--glass-bg-strong);
  border-radius: 0.875rem;
  color: var(--text);

  p {
    flex-basis: 100%;
  }

  .ui-btn {
    flex: 1;
    color: var(--text);
    box-shadow: inset 0 0 0 1px var(--line);

    &.reject {
      --choice-color: var(--error);
    }

    &.accept {
      --choice-color: var(--success);
    }

    &:is(:hover, :focus-visible) {
      color: var(--choice-color);
      background-color: rgb(from var(--choice-color) r g b / 9%);
    }

    &[aria-pressed="true"] {
      color: var(--choice-color);
      background-color: rgb(from var(--choice-color) r g b / 14%);
      box-shadow: inset 0 0 0 1px var(--choice-color);

      &:is(:hover, :focus-visible) {
        background-color: rgb(from var(--choice-color) r g b / 21%);
      }
    }
  }
}
</style>
