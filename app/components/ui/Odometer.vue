<template>
  <dl
    id="statsCounters"
    class="counters"
  >
    <div
      v-for="stat in stats"
      :key="stat.id"
      class="counter"
    >
      <dt class="ui-stat-title">
        <UiIcon
          v-if="stat.icon"
          :icon="stat.icon"
        />
        {{ stat.name }}
      </dt>
      <dd>
        <span class="sr-only">{{ formatValue(stat.value) }}</span>
        <div
          :id="'od-' + stat.id"
          ref="dials"
          class="dial"
          aria-hidden="true"
        >
          <div class="odometer-inside">
            <span
              v-for="(digit, index) in initialValues.get(stat.id)"
              :key="index"
              :class="digit.trim() ? 'odometer-digit' : 'odometer-formatting-mark'"
            >{{ digit }}</span>
          </div>
        </div>
      </dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { LightOdometer } from "light-odometer"

import type {
  OdometerStat,
  UiOdometerProps,
} from "~/types"

const props = defineProps<UiOdometerProps>()

// Each dial starts on its first appearance in the viewport
LightOdometer.setGlobalOptions({ auto: false })

const dials = useTemplateRef("dials")
const odometers = new Map<number, LightOdometer>()
const valueFormatter = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })

function formatValue(value: OdometerStat["value"]): string {
  const num = unref(value) ?? 0

  return valueFormatter.format(Number.isFinite(num)
    ? num
    : 0)
}

// Keep the static HTML readable without letting Vue overwrite the wheels on later updates
const initialValues = new Map(props.stats.map((stat) => [ stat.id, formatValue(stat.value) ]))

function updateCounters() {
  for (const stat of props.stats) {
    const odometer = odometers.get(stat.id)
    const value = unref(stat.value)

    if (odometer && !odometer.isAnimating && value !== odometer.value) {
      odometer.setOptions({ duration: 2000 })
      odometer.update(value)
    }
  }
}

useIntersectionObserver(dials, (entries, observer) => {
  for (const {
    target, intersectionRatio,
  } of entries) {
    if (intersectionRatio < 0.8 || !(target instanceof HTMLElement)) {
      continue
    }

    observer.unobserve(target)
    const stat = props.stats.find((item) => target.id === `od-${item.id}`)

    if (!stat || odometers.has(stat.id)) {
      continue
    }

    const odometer = new LightOdometer({
      el: target,
      id: stat.id,
      value: 0,
      animation: "slide",
      duration: 8000,
      format: "( ddd)",
      maxValues: 96,
      respectReducedMotion: true,
      framerate: 60,
    })

    odometers.set(stat.id, odometer)

    if (isRef(stat.value)) {
      // A late API response should wait for the initial roll to finish
      odometer.on("odometerdone", updateCounters)
      odometer.update(stat.value.value)
    } else {
      odometer.animateOnceAndDisconnect(stat.value)
    }
  }
}, { threshold: 0.8 })

watch(() => props.stats.map((stat) => unref(stat.value)), updateCounters)

onBeforeUnmount(() => {
  for (const odometer of odometers.values()) {
    odometer.disconnect()
  }
})
</script>

<style scoped lang="scss">
.counters {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  gap: 2rem 1rem;
  padding-block: 2rem;
  border-block: 1px solid var(--line);
}

.counter {
  flex: 1 1 16rem;
  container-type: inline-size;
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  text-align: center;
  gap: 0.85rem;

  dd {
    font: 600 min(13.5cqi, clamp(2.15rem, 3.8vw, 2.75rem)) / 1.28 var(--font-mono);
    font-feature-settings: var(--font-mono-features);
    color: var(--primary-text);
  }
}

.dial {
  position: relative;
  padding: 0.09em;
  border: 1px solid var(--line);
  border-radius: 0.17em;
  background: var(--bg-dark);
  box-shadow: inset 0 1px 2px rgb(0 0 0 / 18%), 0 1px 0 rgb(from var(--text) r g b / 6%);
  white-space: nowrap;

  :deep(.odometer-inside) {
    display: flex;
    gap: 1px;
  }

  @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
    .odometer-digit::before {
      display: block;
      content: "0";
    }
  }

  :deep(.odometer-formatting-mark) {
    width: 0.11em;
  }

  :deep(.odometer-digit) {
    position: relative;
    width: 0.86em;
    height: 1.28em;
    overflow: hidden;
    border-radius: 0.075em;
    background: var(--bg-light);
    box-shadow: inset 1px 0 rgb(255 255 255 / 5%), inset -1px 0 rgb(0 0 0 / 12%);

    /* Reflections and the shadows of the housing stay still as the numbers move */
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(to bottom, rgb(0 0 0 / 21%), transparent 23%, rgb(255 255 255 / 5%) 40%, transparent 70%, rgb(0 0 0 / 18%));
      pointer-events: none;
    }
  }

  :deep(.odometer-digit-spacer) {
    display: none;
  }

  :deep(.odometer-digit-inner),
  :deep(.odometer-ribbon),
  :deep(.odometer-ribbon-inner),
  :deep(.odometer-value) {
    display: block;
  }

  :deep(.odometer-ribbon-inner) {
    position: relative;
  }

  /* The ribbon travels exactly the distance to the top of its last digit */
  :deep(.odometer-last-value) {
    position: absolute;
    width: 100%;
  }

  &.odometer-animating-up :deep(.odometer-ribbon-inner),
  &.odometer-animating-down.odometer-animating :deep(.odometer-ribbon-inner) {
    transition: transform var(--odometer-duration) cubic-bezier(0.32, 0.04, 0.35, 1);
  }

  &.odometer-animating-up.odometer-animating :deep(.odometer-ribbon-inner),
  &.odometer-animating-down:not(.odometer-animating) :deep(.odometer-ribbon-inner) {
    transform: translateY(-100%);
  }
}

.ui-stat-title {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  line-height: 1.4;
  color: var(--text-muted);

  .ui-icon {
    flex-shrink: 0;
  }
}
</style>
