<template>
  <NuxtLink
    v-if="link"
    :target="linkTarget"
    :external="linkExternal"
    :to="link"
    :class="classes"
    :aria-disabled="disabled ? 'true' : undefined"
    :aria-label="aria"
  >
    <UiGlass v-if="variant === 'frosted'" />
    <component
      :is="prependIcon"
      v-if="!hasExpandableIcon && !icon && prependIcon"
      class="ui-btn--icon-prepend"
    />
    <template v-if="hasExpandableIcon">
      <span class="ui-btn--expandable-wrapper">
        <component
          :is="icon"
          class="ui-btn--expandable-icon"
        />
        <span class="ui-btn--inside-text ui-btn--expandable-text">
          <template v-if="text">
            {{ text }}
          </template>
          <slot v-else />
        </span>
      </span>
    </template>
    <template v-else>
      <component
        :is="icon"
        v-if="icon"
        class="ui-btn--icon-only"
      />
      <span
        v-else
        class="ui-btn--inside-text"
      >
        <template v-if="text">
          {{ text }}
        </template>
        <slot v-else />
      </span>
    </template>
    <component
      :is="linkIcon"
      v-if="!hasExpandableIcon && !icon && linkIcon"
      class="ui-btn--icon-append"
      aria-hidden="true"
    />
  </NuxtLink>

  <button
    v-else
    :class="classes"
    :disabled
    :aria-label="aria"
    type="button"
  >
    <UiGlass v-if="variant === 'frosted'" />
    <component
      :is="prependIcon"
      v-if="!hasExpandableIcon && !icon && prependIcon"
      class="ui-btn--icon-prepend"
    />
    <template v-if="hasExpandableIcon">
      <span class="ui-btn--expandable-wrapper">
        <component
          :is="icon"
          class="ui-btn--expandable-icon"
        />
        <span class="ui-btn--inside-text ui-btn--expandable-text">
          <template v-if="text">
            {{ text }}
          </template>
          <slot v-else />
        </span>
      </span>
    </template>
    <template v-else>
      <component
        :is="icon"
        v-if="icon"
        class="ui-btn--icon-only"
      />
      <span
        v-else
        class="ui-btn--inside-text"
      >
        <template v-if="text">
          {{ text }}
        </template>
        <slot v-else />
      </span>
    </template>
    <component
      :is="appendIcon"
      v-if="!hasExpandableIcon && !icon && appendIcon"
      class="ui-btn--icon-append"
    />
  </button>
</template>

<script setup lang="ts">
import arrowUpRight from "~icons/lucide/arrow-up-right"

import type { UiButtonProps } from "~/types"

const props = defineProps<UiButtonProps>()

function fabClassBuilder(fab: boolean | string): string {
  if (typeof fab === "boolean") {
    return fab
      ? "ui-btn--fab ui-btn--fab--bottom-right"
      : ""
  } else {
    return `ui-btn--fab ui-btn--fab--${fab.replace(" ", "-")}`
  }
}

const hasExpandableIcon = computed(() => Boolean(props.expandable && props.icon))
const isExpanded = computed(() => Boolean(hasExpandableIcon.value && props.expanded))
const linkExternal = computed(() => Boolean(props.link && (!props.link.startsWith("/") || props.link.startsWith("/docs/") || props.link.startsWith("/feeds/"))))
const linkTarget = computed(() => (linkExternal.value
  ? "_blank"
  : "_self"))
const linkIcon = computed(() => (linkExternal.value
  ? arrowUpRight
  : props.appendIcon))

const classes = computed(() => [
  "ui-btn",
  `ui-btn--${props.size ?? "md"}`,
  `ui-btn--${props.variant ?? "elevated"}`,
  props.color
    ? `ui-btn--${props.color}`
    : "",
  props.hoverColor
  && (
    props.variant === "tonal"
    || props.variant === "flat"
    || props.variant === "frosted"
  )
    ? `ui-btn--hover--${props.hoverColor}`
    : "",
  hasExpandableIcon.value
    ? "ui-btn--expandable"
    : "",
  isExpanded.value
    ? "ui-btn--expandable--expanded"
    : "",
  props.icon && !hasExpandableIcon.value
    ? "ui-btn--icon-only"
    : "",
  props.prependIcon && !hasExpandableIcon.value
    ? "ui-btn--icon-prepend"
    : "",
  linkIcon.value && !hasExpandableIcon.value
    ? "ui-btn--icon-append"
    : "",
  props.fab
    ? fabClassBuilder(props.fab)
    : "",
  props.disabled
    ? "ui-btn--disabled"
    : "",
])
</script>

<style scoped lang="scss">
.ui-btn {
  display: inline-flex;
  vertical-align: middle;
  height: fit-content;
  align-items: center;
  justify-content: center;
  border: none;
  padding-inline: var(--button-inset);
  border-radius: var(--button-inset);
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
  background-color: var(--surface);
  color: var(--text);
  transition: color 180ms ease, background-color 180ms ease, border-color 180ms ease, box-shadow 180ms ease, scale 180ms ease;

  @media (prefers-reduced-motion: no-preference) {
    &:not(:disabled, .ui-btn--disabled):focus-visible {
      scale: 1.035;
    }

    @media (hover: hover) {
      &:not(:disabled, .ui-btn--disabled):hover {
        scale: 1.035;
      }

      &:not(:disabled, .ui-btn--disabled):active {
        scale: 0.98;
      }
    }
  }

  &:is(.ui-btn--elevated, .ui-btn--tonal, .ui-btn--frosted) {
    box-shadow: var(--button-shadow);
  }

  &--sm {
    --button-inset: 0.75rem;
    font-size: 0.75rem;
    min-height: 1.75rem;
    --ui-btn-height: 28px;
  }

  &--md {
    --button-inset: 0.875rem;
    font-size: 0.875rem;
    min-height: 2.25rem;
    --ui-btn-height: 36px;
  }

  &--lg {
    --button-inset: 1.125rem;
    font-size: 1rem;
    min-height: 2.75rem;
    --ui-btn-height: 44px;
  }

  &--elevated {
    background-color: rgb(from var(--surface) r g b / 72%);
    backdrop-filter: blur(5px);

    &:hover:not(:disabled) {
      box-shadow: var(--button-shadow), inset 0 0 0 3rem rgb(from var(--text) r g b / 8%);
    }

    @each $color in primary, secondary, accent, error, info, success, warning, text {
      &.ui-btn--#{$color} {
        color: var(--on-primary);
        background-color: rgb(from var(--#{$color}) r g b / 86%);
      }
    }
  }

  &--outlined {
    background-color: transparent;
    box-shadow: inset 0 0 0 2px var(--text);

    &.ui-btn--primary {
      box-shadow: inset 0 0 0 2px var(--primary);
    }

    &.ui-btn--secondary {
      box-shadow: inset 0 0 0 2px var(--secondary);
    }

    &.ui-btn--accent {
      box-shadow: inset 0 0 0 2px var(--accent);
    }

    &.ui-btn--error {
      box-shadow: inset 0 0 0 2px var(--error);
    }

    &.ui-btn--info {
      box-shadow: inset 0 0 0 2px var(--info);
    }

    &.ui-btn--success {
      box-shadow: inset 0 0 0 2px var(--success);
    }

    &.ui-btn--warning {
      box-shadow: inset 0 0 0 2px var(--warning);
    }

    &.ui-btn--text {
      box-shadow: inset 0 0 0 2px var(--text);
    }
  }

  &--tonal {
    background-color: rgb(from var(--surface) r g b / 20%);

    &.ui-btn--primary {
      background-color: rgb(from var(--primary) r g b / 20%);
    }

    &.ui-btn--secondary {
      background-color: rgb(from var(--secondary) r g b / 20%);
    }

    &.ui-btn--accent {
      background-color: rgb(from var(--accent) r g b / 20%);
    }

    &.ui-btn--error {
      background-color: rgb(from var(--error) r g b / 20%);
    }

    &.ui-btn--info {
      background-color: rgb(from var(--info) r g b / 20%);
    }

    &.ui-btn--success {
      background-color: rgb(from var(--success) r g b / 20%);
    }

    &.ui-btn--warning {
      background-color: rgb(from var(--warning) r g b / 20%);
    }

    &.ui-btn--text {
      background-color: rgb(from var(--text) r g b / 20%);
    }

    &:hover,
    &:focus-visible {
      color: var(--primary-text);
    }

    & .ui-btn--inside-text {
      background-color: transparent;
    }
  }

  &--flat {
    background-color: transparent;
    box-shadow: none;

    &.ui-btn--primary {
      color: var(--primary-text);
    }

    &.ui-btn--secondary {
      color: var(--secondary);
    }

    &.ui-btn--accent {
      color: var(--accent);
    }

    &.ui-btn--error {
      color: var(--error);
    }

    &.ui-btn--info {
      color: var(--info);
    }

    &.ui-btn--success {
      color: var(--success);
    }

    &.ui-btn--warning {
      color: var(--warning);
    }

    &.ui-btn--text {
      color: var(--text);
    }
  }

  &--frosted {
    position: relative;
    isolation: isolate;
    background: transparent;
    color: var(--text);

    &:is(:hover, :focus-visible) .glass-surface {
      background-color: var(--glass-hover);
    }

    &.ui-btn--primary {
      color: var(--primary-text);
    }

    &.ui-btn--secondary {
      color: var(--secondary);
    }

    &.ui-btn--accent {
      color: var(--accent);
    }

    &.ui-btn--error {
      color: var(--error);
    }

    &.ui-btn--info {
      color: var(--info);
    }

    &.ui-btn--success {
      color: var(--success);
    }

    &.ui-btn--warning {
      color: var(--warning);
    }

    &.ui-btn--text {
      color: var(--text);
    }

    & .ui-btn--inside-text {
      background-color: transparent;
    }
  }

  &--hover {
    &--primary:hover,
    &--primary:focus-within {
      color: var(--primary-text);
    }

    &--secondary:hover,
    &--secondary:focus-within {
      color: var(--secondary);
    }

    &--accent:hover,
    &--accent:focus-within {
      color: var(--accent);
    }

    &--error:hover,
    &--error:focus-within {
      color: var(--error);
    }

    &--info:hover,
    &--info:focus-within {
      color: var(--info);
    }

    &--success:hover,
    &--success:focus-within {
      color: var(--success);
    }

    &--warning:hover,
    &--warning:focus-within {
      color: var(--warning);
    }

    &--text:hover,
    &--text:focus-within {
      color: var(--text);
    }
  }

  &--fab {
    margin: 0.75rem;
    position: fixed;

    &--bottom-right {
      bottom: 0;
      right: 0;
    }

    &--bottom-left {
      bottom: 0;
      left: 0;
    }

    &--top-right {
      top: 0;
      right: 0;
    }

    &--top-left {
      top: 0;
      left: 0;
    }
  }

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &--inside-text {
    color: inherit;
  }

  &.ui-btn--icon-only {
    border-radius: 50%;
    padding: 0.2em;
    height: 2em;
    width: 2em;
    font-size: 1.5em;
  }

  svg.ui-btn--icon-only {
    width: 1em;
    height: 1em;
  }

  svg.ui-btn--icon-prepend {
    grid-area: prepend;
    margin-inline-end: calc(var(--ui-btn-height) / 9);
  }

  svg.ui-btn--icon-append {
    grid-area: append;
    margin-inline-start: calc(var(--ui-btn-height) / 9);
    flex-shrink: 0;
  }

  & button {
    display: inline-flex;
    align-items: center;
    background-color: inherit;
    color: inherit;
  }

  &--expandable {
    border-radius: 50%;
    padding: 0.2em 0;
    height: fit-content;
    min-height: 2em;
    font-size: 1.5em;
    min-width: 2em;
    overflow: hidden;
    gap: 0;
    justify-content: center;

    .ui-btn--expandable-wrapper {
      display: inline-flex;
      align-items: center;
      height: 100%;
      padding-inline: calc(var(--ui-btn-height) / 6);
      transition: padding-inline 0.25s, color 0.25s ease-in-out;
    }

    .ui-btn--expandable-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
    }

    .ui-btn--expandable-text {
      flex: 0 1 auto;
      font-size: medium;
      overflow: hidden;
      max-width: 0;
      opacity: 0;
      margin-left: 0;
      transition: max-width 0.3s ease, opacity 0.2s ease, margin-left 0.2s ease-in-out;
      white-space: nowrap;
    }

    &:hover,
    &:focus-within,
    &.ui-btn--expandable--expanded {
      border-radius: 1em;

      .ui-btn--expandable-text {
        max-width: 24rem;
        opacity: 1;
        margin-left: calc(var(--ui-btn-height) / 6);
      }

      .ui-btn--expandable-wrapper {
        padding-inline: 1em;
      }
    }
  }
}

</style>
