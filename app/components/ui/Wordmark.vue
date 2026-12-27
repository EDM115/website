<template>
  <svg
    class="wordmark"
    :class="{ typing }"
    aria-hidden="true"
    viewBox="0 0 70 12"
    fill="currentColor"
    fill-rule="evenodd"
  >
    <g class="letters">
      <path d="M0 0h9v2.5H3v2.25h5.25v2.5H3V9.5h6V12H0z" />
      <path d="M10.5 0h8v1.5H20V3h1v6h-1v1.5h-1.5V12h-8zm3 2.5v7h3.25V8.25H18v-4.5h-1.25V2.5z" />
      <path d="M22.5 12V0H26v2h1.5v2H29V2h1.5V0H34v12h-3V5h-1.5v2h-2.5V5h-1.5v7z" />
      <path d="M35.5 2h2V1H39V0h3v9.5h2V12h-8V9.5h3v-5h-3.5zm10 0h2V1H49V0h3v9.5h2V12h-8V9.5h3v-5h-3.5z" />
      <path d="M55.5 0H65v2.5h-6.5v2H64V6h1.5v4.5H64V12h-8.5V9.5h7V7h-7z" />
    </g>
    <path
      class="cursor"
      :class="{ blinking: blink }"
      d="M67 9.5h3V12h-3z"
    />
  </svg>
</template>

<script setup lang="ts">
import type { UiWordmarkProps } from "~/types"

defineProps<UiWordmarkProps>()
</script>

<style scoped lang="scss">
svg.wordmark {
  --cursor-x: 67;
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;

  @media (prefers-reduced-motion: no-preference) {
    &.typing {
      animation: type-wordmark 1.8s step-end both;
    }
  }
}

/* The next letter starts at a different position in the 70-unit viewBox on each keystroke */
@keyframes type-wordmark {
  0% { --cursor-x: 0; }
  10% { --cursor-x: 10.5; }
  26% { --cursor-x: 22.5; }
  42% { --cursor-x: 35.5; }
  61% { --cursor-x: 45.5; }
  75% { --cursor-x: 55.5; }
  91%, 100% { --cursor-x: 67; }
}

.letters {
  /* Clip half a unit before the next glyph to avoid a sliver of its antialiased edge */
  clip-path: inset(0 calc((70.5 - var(--cursor-x)) * 100% / 70) 0 0) view-box;
}

.cursor {
  fill: var(--sun);
  transform: translateX(calc((var(--cursor-x) - 67) * 1px));

  @media (prefers-reduced-motion: no-preference) {
    &.blinking {
      animation: blink 1.15s step-end infinite;
    }
  }
}

@keyframes blink {
  62% { opacity: 0; }
}
</style>
