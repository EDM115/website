<template>
  <div
    ref="root"
    class="holo-card"
    :class="{ 'is-disabled': !enabled, 'alt-rendering': alt }"
    @pointermove.passive="track"
    @pointerdown.passive="track"
    @pointerleave="release"
    @pointercancel="release"
    @pointerup="endTouch"
  >
    <div class="holo-inner">
      <slot />
      <canvas
        v-if="enabled && visible"
        :key="String(alt) + String(software)"
        ref="canvas"
        class="holo-caustics"
        :class="{ ready }"
        aria-hidden="true"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  PolychromeEffectProps,
  PolychromeFrame,
} from "~/types"

const props = withDefaults(defineProps<PolychromeEffectProps>(), {
  modelValue: true,
  maxDpr: 3,
})

const { app } = useRuntimeConfig()
const root = useTemplateRef("root")
const canvas = useTemplateRef("canvas")
const visible = useElementVisibility(root, { rootMargin: "48px" })
const motion = usePreferredReducedMotion()
const visibility = useDocumentVisibility()
const { pixelRatio } = useDevicePixelRatio()
const ready = ref(false)
const software = ref(false)
const enabled = computed(() => props.modelValue)
const pointer = {
  x: 0.5, y: 0.5,
}
let hovering = false
let touchUntil = 0

function clamp(value: number) {
  return Math.min(1, Math.max(0, value))
}

function track(event: PointerEvent) {
  if (!enabled.value || !root.value) {
    return
  }

  const rect = root.value.getBoundingClientRect()

  pointer.x = clamp((event.clientX - rect.left) / rect.width)
  pointer.y = clamp((event.clientY - rect.top) / rect.height)
  hovering = true
}

function release() {
  hovering = false
}

function endTouch(event: PointerEvent) {
  if (event.pointerType === "touch") {
    touchUntil = performance.now() + 800
    release()
  }
}

function resolution(element: HTMLElement) {
  const dpr = Math.min(props.maxDpr, pixelRatio.value)

  return {
    width: Math.min(1536, Math.round(element.clientWidth * dpr)),
    height: Math.min(1536, Math.round(element.clientHeight * dpr)),
  }
}

async function localRenderer(alternate: boolean) {
  const [
    { createLightField },
    {
      loadPolychromeWasm, loadPolychromeAltWasm,
    },
    {
      renderPolychromeCaustics, renderPolychromeAlt,
    },
  ] = await Promise.all([
    import("./workerShared"),
    import("./wasmLoader"),
    import("./softwareRenderer"),
  ])

  return createLightField({
    loadWasm: alternate
      ? loadPolychromeAltWasm
      : loadPolychromeWasm,
    fallbackRenderer: alternate
      ? renderPolychromeAlt
      : renderPolychromeCaustics,
  }, app.baseURL)
}

watch(canvas, async (surface, _, cleanup) => {
  const element = root.value
  const image = element?.querySelector("img")

  ready.value = false

  if (!surface || !image || !element) {
    return
  }

  const alternate = props.alt
  let disposed = false
  let pending = false
  let worker: Worker | undefined
  const mapSize = alternate
    ? 128
    : 144
  let pixels = new Uint8ClampedArray(mapSize * mapSize * 4)
  let render: ReturnType<typeof import("./film").createSurface> | undefined
  let illuminate: Awaited<ReturnType<typeof localRenderer>> | undefined
  let frame = 0
  let elapsed = 0
  let last = 0
  let x = 0.5
  let y = 0.5
  let intensity = 0

  function draw(now: number) {
    if (!element || !render || disposed || visibility.value === "hidden") {
      return
    }

    const reduced = motion.value === "reduce"

    if (!reduced) {
      frame = requestAnimationFrame(draw)
    }

    if (pending) {
      return
    }

    const delta = now - last

    last = now
    elapsed += Math.min(delta, 80) / 1000
    const interactive = hovering || now < touchUntil
    const weight = reduced
      ? 1
      : 1 - Math.exp(-delta / 85)

    intensity += ((Number(interactive) - intensity) * weight)
    x += (((interactive
      ? pointer.x
      : 0.5 + (Math.cos(elapsed * 0.75) * 0.28)) - x) * weight)
    y += (((interactive
      ? pointer.y
      : 0.5 + (Math.sin(elapsed * 0.9) * 0.28)) - y) * weight)

    element.style.setProperty("--rx", `${(y - 0.5) * 22}deg`)
    element.style.setProperty("--ry", `${(0.5 - x) * 22}deg`)
    element.style.setProperty("--angle", `${(x * 230) + (y * 110)}deg`)
    const update = {
      seconds: elapsed, pointerX: x, pointerY: y, intensity, pixels, size: mapSize,
    }

    if (worker) {
      // Transfer the same buffer back and forth, with at most one outstanding frame
      pending = true
      worker.postMessage(update, [pixels.buffer])
    } else if (illuminate) {
      present(illuminate(update))
    }
  }

  function present(data: PolychromeFrame) {
    if (disposed || !render) {
      return
    }

    pending = false
    pixels = data.pixels
    render.draw(data)
    ready.value = true
  }

  function resume() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(draw)
  }

  function resize() {
    if (!element || !surface) {
      return
    }

    const size = resolution(element)

    if (size.width && size.height && (surface.width !== size.width || surface.height !== size.height)) {
      surface.width = size.width
      surface.height = size.height
      resume()
    }
  }

  async function fallback() {
    worker?.terminate()
    worker = undefined
    pending = false

    if (!pixels.byteLength) {
      pixels = new Uint8ClampedArray(mapSize * mapSize * 4)
    }

    illuminate = await localRenderer(alternate)

    if (!disposed) {
      resume()
    }
  }

  function useCanvas2D() {
    if (!disposed) {
      // A canvas with a lost GPU context needs a fresh element before it can use Canvas 2D
      software.value = true
    }
  }

  const observer = new ResizeObserver(resize)
  const stop = watch([ visibility, motion, pixelRatio ], () => {
    resize()
    resume()
  })

  cleanup(() => {
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    stop()
    surface.removeEventListener("webglcontextlost", useCanvas2D)
    render?.dispose()
    worker?.terminate()
  })

  // A fast route change can cancel a lazy image decode before the card is visible
  const [ film, decoded ] = await Promise.all([
    import("./film"),
    image.decode()
      .then(() => true, () => false),
  ])

  if (disposed || !decoded) {
    return
  }

  resize()

  try {
    render = film.createSurface(surface, image, alternate, mapSize, software.value)
    surface.addEventListener("webglcontextlost", useCanvas2D)
  } catch {
    useCanvas2D()

    return
  }

  observer.observe(element)

  try {
    worker = alternate
      ? new Worker(new URL("./effect_alt.worker.ts", import.meta.url), { type: "module" })
      : new Worker(new URL("./effect.worker.ts", import.meta.url), { type: "module" })

    worker.addEventListener("message", (event: MessageEvent<PolychromeFrame>) => present(event.data))
    worker.addEventListener("error", fallback)
    worker.postMessage({ baseURL: app.baseURL }, [])
    resume()
  } catch {
    await fallback()
  }
}, { flush: "post" })
</script>

<style scoped lang="scss">
.holo-card {
  --angle: 45deg;
  --rx: 0deg;
  --ry: 0deg;
  position: relative;
  width: fit-content;
  max-width: 100%;
  border-radius: 1.25rem;
  perspective: 50rem;
  user-select: none;
  touch-action: pan-y;
}

.holo-inner {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: inherit;
  box-shadow: 0 1rem 2rem rgb(0 0 0 / 16%);
  outline: 1px solid var(--line);
}

.holo-caustics {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 160ms ease;

  &.ready {
    opacity: 1;
  }
}

.holo-card:not(.is-disabled) {
  .holo-inner {
    outline: none;

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 3px;
      background: conic-gradient(from var(--angle), #ffb1d5, #fff5d4, #9eecff, #ac79e7, #f8f2ff, #ffeabe, #ffb1d5);
      mask: linear-gradient(white 0 0) content-box, linear-gradient(white 0 0);
      mask-composite: exclude;
      pointer-events: none;
    }
  }

  &.alt-rendering .holo-inner::after {
    padding: 1.5px;
    background: conic-gradient(from var(--angle), #72fff0, #cd75ff, #588dff, #72fff0);
  }

  @media (prefers-reduced-motion: no-preference) {
    .holo-inner {
      transform: rotateX(var(--rx)) rotateY(var(--ry));
      will-change: transform;
    }
  }
}
</style>
