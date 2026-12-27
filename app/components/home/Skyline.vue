<template>
  <DefineSound>
    <UiButton
      class="sound"
      variant="flat"
      :aria="musicLabel"
      :title="musicLabel"
      :aria-pressed="playing"
      :disabled="unavailable"
      @click="toggleSound"
    >
      <span
        class="waveform"
        aria-hidden="true"
      >
        <i
          v-for="i in 7"
          :key="i"
        />
      </span>
      {{ musicLabel }}
    </UiButton>
  </DefineSound>
  <DefineMotion>
    <UiButton
      class="motion"
      variant="flat"
      :icon="paused ? play : pause"
      :aria="t(paused ? 'home.resumeScene' : 'home.pauseScene')"
      :title="t(paused ? 'home.resumeScene' : 'home.pauseScene')"
      @click="paused = !paused"
    />
  </DefineMotion>
  <section class="skyline">
    <div
      ref="composition"
      class="wrap composition"
    >
      <div class="introduction">
        <h1 ref="homeWordmark">
          <span class="sr-only">EDM115</span>
          <UiWordmark blink />
        </h1>
        <p class="intro">
          {{ t("home.intro") }}
        </p>
        <div class="actions">
          <NuxtLink
            class="primary-action"
            to="https://open.spotify.com/artist/5O33If0zoso9G3RkEKrERI"
            external
            target="_blank"
            :aria-label="t('home.about.listen')"
          >
            <UiIcon :icon="spotify" />
            <span>Spotify</span>
            <UiIcon :icon="arrowUpRight" />
          </NuxtLink>
          <NuxtLink
            class="secondary-action"
            to="https://github.com/EDM115"
            target="_blank"
            external
          >
            <UiGlass />
            <UiIcon :icon="github" />
            <span>GitHub</span>
            <UiIcon :icon="arrowUpRight" />
          </NuxtLink>
        </div>
      </div>
      <div class="view-bar">
        <div class="location">
          <UiIcon :icon="mapPin" />
          {{ t("home.resume.summary.location") }}
          <span
            v-if="time"
            class="separator"
          />
          <time v-if="time">{{ time }}</time>
        </div>
        <div class="controls">
          <Sound />
          <Motion />
          <UiButton
            variant="flat"
            :icon="maximize"
            :aria="t('home.expand')"
            :title="t('home.expand')"
            @click="changeView(true)"
          />
        </div>
      </div>
    </div>

    <div class="landscape">
      <Teleport
        :to="pan ?? 'body'"
        :disabled="!expanded"
      >
        <div
          ref="artwork"
          class="artwork"
          :class="{ still: !running, blending, playing }"
          :data-sky="palette"
        >
          <div
            class="scenery"
            aria-hidden="true"
          >
            <div class="sky">
              <i class="horizon" />
              <i class="sun" />
              <i class="haze" />
              <i class="stars" />
              <i class="meteor" />
              <i class="wisps" />
              <i class="banks" />
              <i class="afterglow" />
            </div>
            <div class="flock">
              <div
                v-for="bird in 3"
                :key="bird"
                class="gull"
              >
                <i />
              </div>
            </div>
            <div class="town" />
            <div class="seine">
              <i />
            </div>
            <div class="windows">
              <i
                v-for="pane in 18"
                :key="pane"
              />
            </div>
            <div class="roofs">
              <i class="slates" />
            </div>
          </div>
          <div class="foreground">
            <div
              class="scenery"
              aria-hidden="true"
            >
              <i class="ledge" />
              <i class="pane" />
              <i class="pane" />
              <i class="headphones" />
              <div class="ginger">
                <i
                  :key="hearts"
                  :class="{ petted: hearts }"
                />
              </div>
            </div>
            <UiButton
              class="cat"
              variant="flat"
              :aria="t('home.pet')"
              :title="t('home.pet')"
              @click="pet"
            >
              <UiIcon
                v-if="hearts"
                :key="hearts"
                class="heart"
                :icon="heart"
              />
            </UiButton>
          </div>
        </div>
      </Teleport>
    </div>
    <dialog
      ref="view"
      class="panorama"
      :aria-label="t('home.view')"
      @cancel.prevent="changeView(false)"
      @close="restoreView"
    >
      <div
        ref="pan"
        class="pan"
        tabindex="0"
        role="region"
        :aria-label="t('home.view')"
        @scroll.passive="parallax()"
        @pointerdown="startPan"
        @pointermove.passive="lookAround"
        @pointerleave="parallax()"
      />
      <div class="controls">
        <UiGlass />
        <Sound />
        <Motion />
        <UiThemeButton />
        <UiButton
          variant="flat"
          :aria="t('navbar.close')"
          :title="t('navbar.close')"
          :icon="minimize"
          autofocus
          @click="changeView(false)"
        />
      </div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import arrowUpRight from "~icons/lucide/arrow-up-right"
import heart from "~icons/lucide/heart"
import mapPin from "~icons/lucide/map-pin"
import maximize from "~icons/lucide/maximize"
import minimize from "~icons/lucide/minimize"
import pause from "~icons/lucide/pause"
import play from "~icons/lucide/play"
import github from "~icons/simple-icons/github"
import spotify from "~icons/simple-icons/spotify"

import { joinURL } from "ufo"

import type { RouenPalette } from "~/types"

const { app } = useRuntimeConfig()
const { t } = useI18n()
const mounted = useMounted()
const homeWordmark = useHomeWordmark()
const composition = useTemplateRef("composition")
const view = useTemplateRef("view")
const pan = useTemplateRef("pan")
const { isDark } = useCustomTheme()
const [ DefineSound, Sound ] = createReusableTemplate()
const [ DefineMotion, Motion ] = createReusableTemplate()
const artwork = useTemplateRef("artwork")
const expanded = ref(false)
const paused = ref(false)
const visible = useElementVisibility(artwork)
const visibility = useDocumentVisibility()
const motion = usePreferredReducedMotion()
const running = computed(() => visible.value && visibility.value === "visible" && !paused.value && motion.value !== "reduce")

// Keep the current colours on screen until the other sheet is ready, then release the old sheet
const palette = ref<RouenPalette>()
const blending = ref(false)
const {
  start: finishBlend, stop: cancelBlend,
} = useTimeoutFn(() => {
  blending.value = false
}, 2500, { immediate: false })

onMounted(() => {
  palette.value = isDark.value
    ? "dusk"
    : "day"
})

// Pausing stops the sprite loops, but palette changes must still wait for decoded pixels
watch([ isDark, motion ], async ([ dark, preference ], _, onCleanup) => {
  const next = dark
    ? "dusk"
    : "day"

  if (!mounted.value || palette.value === next) {
    return
  }

  let cancelled = false

  onCleanup(() => {
    cancelled = true
  })

  const sheet = new Image()

  sheet.src = joinURL(app.baseURL, `img/rouen/${next}${preference === "reduce"
    ? ""
    : "-motion"}.webp`)

  try {
    await sheet.decode()
  } catch {
    return
  }

  if (cancelled) {
    return
  }

  cancelBlend()
  blending.value = running.value
  palette.value = next

  if (blending.value) {
    finishBlend()
  }
})

const hearts = ref(0)
const { start: clearHeart } = useTimeoutFn(() => {
  hearts.value = 0
}, 1900, { immediate: false })

function pet() {
  hearts.value++
  clearHeart()
  meow()
}

function restoreView() {
  if (view.value?.open) {
    return
  }

  expanded.value = false

  if (!activeTransition) {
    resetParallax()
  }
}

function resetParallax() {
  artwork.value?.style.removeProperty("--look-x")
  artwork.value?.style.removeProperty("--look-y")
}

let activeTransition: ViewTransition | undefined
let scrollbarWidth = 0

// Capture the cropped landscape and the panned view on either side of the same Teleport
async function changeView(open: boolean) {
  const dialog = view.value

  if (!dialog || dialog.open === open) {
    return
  }

  async function update() {
    if (open) {
      expanded.value = true
      await nextTick()
      view.value?.showModal()
      frameSkyline()
    } else {
      view.value?.close()
      restoreView()
      await nextTick()
    }
  }

  if (motion.value === "reduce") {
    await update()

    return
  }

  if (!document.startViewTransition) {
    await update()
    const incoming = open
      ? dialog
      : composition.value

    incoming?.animate([
      {
        opacity: 0, translate: "0 0.75rem",
      }, {
        opacity: 1, translate: "0 0",
      },
    ], {
      duration: 260, easing: "ease-out",
    })

    return
  }

  const root = document.documentElement

  function measureLandscape() {
    const scene = artwork.value
    const frame = scene?.parentElement

    if (!scene || !frame) {
      return
    }

    // View transitions capture the whole sheet, including pixels normally clipped below the hero
    const edge = frame.getBoundingClientRect().bottom

    root.style.setProperty("--rouen-crop", `${Math.max(0, scene.getBoundingClientRect().bottom - edge)}px`)
    root.style.setProperty("--rouen-gap", `${Math.max(0, window.innerHeight - edge)}px`)
  }

  if (open) {
    scrollbarWidth = window.innerWidth - root.clientWidth
    measureLandscape()
  }

  root.style.setProperty("--page-scrollbar", `${scrollbarWidth}px`)
  root.classList.add("panorama-transition")
  const transition = document.startViewTransition(async () => {
    await update()

    if (!open) {
      measureLandscape()
    }
  })

  activeTransition = transition

  // Keep the first frame at the outgoing camera position, including when returning from a pan
  void transition.ready.then(() => {
    if (activeTransition === transition && !open) {
      resetParallax()
    }
  }, () => {})

  try {
    await transition.finished
  } finally {
    // Escape can reverse an opening transition before it finishes
    if (activeTransition === transition) {
      activeTransition = undefined
      root.classList.remove("panorama-transition")
      root.style.removeProperty("--page-scrollbar")
      root.style.removeProperty("--rouen-crop")
      root.style.removeProperty("--rouen-gap")

      if (expanded.value) {
        parallax()
      } else {
        resetParallax()
      }
    }
  }
}

// Native touch and keyboard scrolling move the camera. A mouse can also look around without scrolling
function parallax(event?: PointerEvent) {
  const scroller = pan.value
  const scene = artwork.value

  if (!scroller || !scene || activeTransition || !expanded.value || !running.value) {
    return
  }

  const dx = scroller.scrollWidth - scroller.clientWidth
  const dy = scroller.scrollHeight - scroller.clientHeight
  const x = dx
    ? (2 * scroller.scrollLeft / dx) - 1
    : 0
  const y = dy
    ? (2 * scroller.scrollTop / dy) - 1
    : 0

  const lookX = event
    ? (2 * event.clientX / scroller.clientWidth) - 1
    : x
  const lookY = event
    ? (2 * event.clientY / scroller.clientHeight) - 1
    : y

  scene.style.setProperty("--look-x", String((x + lookX) / 2))
  scene.style.setProperty("--look-y", String((y + lookY) / 2))
}

let dragX = 0
let dragY = 0

function startPan(event: PointerEvent) {
  const scroller = pan.value

  if (!scroller || event.pointerType !== "mouse" || event.button !== 0 || (event.target instanceof Element && event.target.closest(".cat"))) {
    return
  }

  dragX = scroller.scrollLeft + event.clientX
  dragY = scroller.scrollTop + event.clientY
  scroller.setPointerCapture(event.pointerId)
}

function lookAround(event: PointerEvent) {
  if (event.pointerType !== "mouse") {
    return
  }

  if (pan.value?.hasPointerCapture(event.pointerId)) {
    pan.value.scrollTo(dragX - event.clientX, dragY - event.clientY)
  } else {
    parallax(event)
  }
}

// Leave the skyline scrollable in portrait, with the listener and cat in the initial view
function frameSkyline() {
  const scroller = pan.value

  if (scroller && view.value?.open) {
    scroller.scrollLeft = (scroller.scrollWidth * 0.81) - (scroller.clientWidth * 0.5)
    scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) / 2
    parallax()
  }
}

useResizeObserver(pan, frameSkyline)
watch(running, () => parallax())
const {
  playing, unavailable, toggleSound, meow,
} = useSoundscape(isDark)
const musicLabel = computed(() => t(unavailable.value
  ? "home.soundError"
  : playing.value
    ? "home.soundOn"
    : "home.soundOff"))

const time = ref("")
const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
  timeZoneName: "short",
})

function tick() {
  time.value = clock.format(new Date())
}

onMounted(tick)
useIntervalFn(tick, 10000)
</script>

<style scoped lang="scss">
@use "~/assets/styles/hero";
@use "~/assets/styles/skyline";

.artwork {
  position: relative;
  width: max(100cqw, 100cqh * 1920 / 820);
  aspect-ratio: 1920 / 820;
  overflow: clip;
}

.cat.ui-btn {
  position: absolute;
  left: 87.6%;
  top: 66.3%;
  transform: translate(-50%, -50%);
  min-width: 2.75rem;
  min-height: 2.75rem;
  width: 3%;
  height: 9.5%;
  padding: 0;
  cursor: pointer;
  pointer-events: auto;

  &:focus-visible {
    outline-color: white;
    box-shadow: 0 0 0 6px #17172e;
  }

  .heart {
    fill: currentColor;
    position: absolute;
    top: -1.5rem;
    left: calc(50% - 0.65rem);
    font-size: 1.3rem;
    color: #ff4863;
    filter: drop-shadow(0 2px 0 #461937) drop-shadow(0 -2px 0 #ffddd6);
    @media (prefers-reduced-motion: no-preference) {
      animation: love 1.2s steps(9) both;
    }
  }
}

@keyframes love {
  0% { opacity: 0; transform: scale(0.5); }
  20% { opacity: 1; transform: translateY(-0.5rem) scale(1.2); }
  70% { opacity: 1; transform: translateY(-1.5rem); }
  100% { opacity: 0; transform: translateY(-2rem); }
}

.landscape .artwork {
  position: absolute;
  top: 50%;
  left: var(--align);
  transform: translate(calc(-1 * var(--align)), -50%);
}

h1 {
  .wordmark {
    /* Match the first frame until the animated navigation wordmark takes over */
    @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
      --cursor-x: 0;
    }
  }

  /* Reserve the heading size while the fixed navigation draws the moving wordmark */
  &[data-linked] .wordmark {
    visibility: hidden;

    :deep(.cursor) {
      animation: none;
    }
  }
}

.actions {
  a {
    transition: background-color 200ms ease, border-color 200ms ease, scale 180ms ease;

    @media (hover: hover) and (prefers-reduced-motion: no-preference) {
      &:hover {
        scale: 1.035;
      }
    }

    .ui-icon {
      transition: transform 200ms ease;

      &:last-child {
        font-size: 1rem;
        opacity: 0.8;
      }
    }

    &:is(:hover, :focus-visible) .ui-icon:last-child {
      transform: translate(2px, -2px);
    }
  }

  .primary-action {
    background: rgb(from var(--sun) r g b / 86%);
    backdrop-filter: blur(5px);
    color: #1b1120;

    &:hover {
      background: color-mix(in srgb, var(--sun) 82%, rgb(255 255 255 / 54%));
    }
  }
}

.view-bar,
.location,
.controls {
  display: flex;
  align-items: center;
}

.view-bar {
  justify-content: space-between;
  padding-bottom: 1.25rem;
  color: var(--text-dark);
}

.location {
  gap: 0.7rem;
  font: 0.875rem var(--font-mono);
  font-feature-settings: var(--font-mono-features);
  letter-spacing: -0.02em;

  svg {
    font-size: 1.05rem;
  }

  .separator {
    height: 0.25rem;
    width: 0.25rem;
    background: currentColor;
    opacity: 0.6;
  }
}

.controls {
  --tap-size: 2.75rem;
  --icon-size: 1.2rem;
  gap: 0.75rem;

  .ui-btn {
    padding: 0;
    color: inherit;
    min-height: var(--tap-size);

    &:hover {
      color: var(--primary-text);
    }
  }

  .ui-btn--icon-only {
    width: var(--tap-size);
    font-size: var(--icon-size);

    &:last-child {
      margin-inline-end: calc((var(--icon-size) - var(--tap-size)) / 2);
    }
  }

  .sound :deep(.ui-btn--inside-text) {
    display: inline-flex;
    gap: 0.7rem;
    align-items: center;
    font-weight: 500;
  }
}

.waveform {
  display: inline-flex;
  gap: 2px;
  align-items: center;

  i {
    width: 2px;
    height: 0.375rem;
    background: currentColor;

    &:nth-child(2),
    &:nth-child(6) { height: 0.75rem; animation-delay: -500ms; }
    &:nth-child(3),
    &:nth-child(5) { height: 0.5rem; animation-delay: -400ms; }
    &:nth-child(4) { height: 1.125rem; animation-delay: -200ms; }
  }
}

.sound[aria-pressed="true"] {
  .waveform {
    color: var(--primary);

    @media (prefers-reduced-motion: no-preference) {
      i {
        animation-name: pulse;
        animation-timing-function: ease-in-out;
        animation-duration: 750ms;
        animation-iteration-count: infinite;
      }
    }
  }
}

@keyframes pulse {
  50% { transform: scaleY(0.4); }
}

.panorama {
  max-width: none;
  max-height: none;
  width: 100dvw;
  height: 100dvh;
  border: none;
  background: var(--sky);
  overflow: hidden;

  .pan {
    width: 100%;
    height: 100%;
    container-type: size;
    overflow: auto;
    /* Keep native panning without reserving a second scrollbar along the opposite axis */
    scrollbar-width: none;
    overscroll-behavior: contain;
    cursor: grab;

    &::-webkit-scrollbar {
      display: none;
    }

    &:active {
      cursor: grabbing;
    }

    &:focus-visible {
      outline-offset: -4px;
    }
  }

  .controls {
    --controls-radius: calc(var(--tap-size) / 2 + 0.25rem);
    position: absolute;
    bottom: max(1.5rem, env(safe-area-inset-bottom));
    right: 1.5rem;
    padding: 0.25rem var(--controls-radius);
    border-radius: var(--controls-radius);
    isolation: isolate;
    --glass-bg: rgb(from var(--bg) r g b / 55%);
    color: var(--text);
  }
}

@media (max-width: 760px) {
  .view-bar {
    padding: 0;
    margin-top: clamp(17rem, 68vw, 25rem);
  }

  .location {
    font-size: 0.75rem;
    gap: 0.45rem;
  }

  .controls {
    gap: 0.25rem;
  }
}

@media (max-width: 480px) {
  .view-bar .sound {
    width: 2.75rem;
    font-size: 0;
  }

  .view-bar .sound :deep(.ui-btn--inside-text) {
    gap: 0;
  }

  .location time {
    font-size: 0.7rem;
  }
}

@media (max-width: 370px) {
  .panorama .controls {
    right: 50%;
    width: max-content;
    transform: translateX(50%);

    .sound {
      font-size: 0.8125rem;
    }
  }

  .location {
    flex-wrap: wrap;
    max-width: 8.5rem;
    gap: 0 0.375rem;

    .separator {
      display: none;
    }

    time {
      width: 100%;
      padding-left: 1.45rem;
    }
  }
}
</style>
