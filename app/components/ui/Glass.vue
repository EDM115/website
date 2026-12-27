<template>
  <span
    ref="surface"
    class="glass-surface"
    aria-hidden="true"
    :style="map && { '--refraction': `url(#${id})` }"
  >
    <svg
      v-if="map"
      width="0"
      height="0"
      focusable="false"
    >
      <filter
        :id
        x="0%"
        y="0%"
        width="100%"
        height="100%"
        color-interpolation-filters="sRGB"
      >
        <feImage
          :href="map"
          preserveAspectRatio="none"
          result="lens"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="lens"
          :scale
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  </span>
</template>

<script setup lang="ts">
const surface = useTemplateRef("surface")
const id = useId()
const map = shallowRef("")
const scale = shallowRef(0)

// Only the shape changes the lens. The compositor samples the live page behind it while scrolling
function buildLens() {
  const el = surface.value

  if (!el?.offsetWidth || !el.offsetHeight) {
    return
  }

  const canvas = document.createElement("canvas")
  const width = Math.ceil(el.offsetWidth / 2)
  const height = Math.ceil(el.offsetHeight / 2)

  canvas.width = width
  canvas.height = height

  const context = canvas.getContext("2d")

  if (!context) {
    return
  }

  const corner = getComputedStyle(el).borderTopLeftRadius
  const radius = Math.min(width / 2, height / 2, corner.endsWith("%")
    ? height / 2
    : Number.parseFloat(corner) / 2)
  const rim = Math.min(radius, height * 0.26)
  const pixels = context.createImageData(width, height)

  // Red and green encode the inward normal of the rounded rectangle, fading to neutral in the centre
  for (let y = 0; y < height; y++) {
    const dy = y + 0.5 - Math.max(radius, Math.min(height - radius, y + 0.5))

    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - Math.max(radius, Math.min(width - radius, x + 0.5))
      const distance = Math.hypot(dx, dy)
      const bend = distance > radius - rim
        ? 127 * ((1 - (Math.max(0, radius - distance) / rim)) ** 2) / distance
        : 0
      const i = ((y * width) + x) * 4

      pixels.data[i] = 128 - (dx * bend)
      pixels.data[i + 1] = 128 - (dy * bend)
      pixels.data[i + 3] = 255
    }
  }

  context.putImageData(pixels, 0, 0)
  scale.value = rim * 5
  map.value = canvas.toDataURL()
}

// WebKit and Gecko parse URL backdrop filters without rendering this displacement, keep their native blur
if (import.meta.client && "userAgentData" in navigator && CSS.supports("backdrop-filter", "url(#lens)")) {
  useResizeObserver(surface, buildLens)
}
</script>

<style scoped lang="scss">
.glass-surface {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
  background: var(--glass-sheen), var(--glass-bg);
  backdrop-filter: saturate(155%) blur(var(--glass-blur, 4px)) var(--refraction, );
  box-shadow: inset 0 1px 1px rgb(255 255 255 / 28%), inset 0 -1px 1px rgb(255 255 255 / 12%), inset 0 0 0 1px rgb(from var(--text) r g b / 10%);
  transition: background-color 180ms ease, opacity 240ms ease;

  svg {
    position: absolute;
  }

  @media (prefers-reduced-transparency: reduce) {
    background: var(--bg-light);
    backdrop-filter: none;
  }
}
</style>
