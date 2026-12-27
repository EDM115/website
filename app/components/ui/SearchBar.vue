<template>
  <div
    class="ui-search-bar"
    :class="{ 'is-sticky': isSticky }"
    @keydown.esc="helpOpen = false"
  >
    <div class="search-input-wrapper">
      <UiIcon
        class="search-icon"
        :icon="search"
      />
      <UiTextField
        class="search-text-field"
        type="search"
        :model-value
        :placeholder
        @update:model-value="handleInput"
      />
      <UiButton
        v-if="hasClearButton"
        variant="flat"
        class="clear"
        :icon="close"
        :title="clearText"
        :aria="clearText"
        @click="$emit('clear')"
      />
    </div>
    <UiButton
      v-if="showHelp"
      class="help"
      :aria-expanded="helpOpen"
      :aria="helpLabel"
      :title="helpLabel"
      :icon="help"
      @click="helpOpen = !helpOpen"
    />
    <span
      v-if="$slots.count"
      class="count"
      role="status"
    >
      <slot name="count" />
    </span>
    <p
      v-if="helpOpen"
      class="tips"
    >
      {{ helpText }}
    </p>
  </div>
</template>

<script setup lang="ts">
import close from "~icons/lucide/x"
import help from "~icons/lucide/circle-help"
import search from "~icons/lucide/search"

import type {
  UiSearchBarEmits,
  UiSearchBarProps,
} from "~/types"

const helpOpen = ref(false)

withDefaults(defineProps<UiSearchBarProps>(), {
  placeholder: "",
  clearText: "",
  helpText: "",
  helpLabel: "Search tips",
})

const emit = defineEmits<UiSearchBarEmits>()

function handleInput(value: string) {
  emit("update:modelValue", value)
}
</script>

<style scoped lang="scss">
.ui-search-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem clamp(0.375rem, 3vw - 0.375rem, 0.75rem);
  container-type: inline-size;

  &.is-sticky {
    --search-inset: min(1.25rem, var(--gutter) - 0.25rem);
    position: sticky;
    top: var(--bar-height);
    z-index: 3;

    &::before {
      content: "";
      position: absolute;
      inset: 0 calc(-1 * var(--search-inset));
      z-index: -1;
      background: var(--glass-bg-strong);
      backdrop-filter: var(--backdrop-filter);
      border: var(--glass-border);
      border-radius: var(--search-inset);
    }
  }

  .ui-btn {
    width: 2.75rem;
    height: 2.75rem;
    flex-shrink: 0;
    font-size: 1.25rem;
    color: var(--text-muted);

    &:hover,
    &[aria-expanded="true"] {
      color: var(--primary-text);
    }
  }
}

.count {
  color: var(--text-muted);
  font: 0.875rem var(--font-mono);
  font-feature-settings: var(--font-mono-features);
}

.search-input-wrapper {
  --field-inset: 1rem;
  position: relative;
  flex: 1;
  min-width: 0;

  :deep(.text-field-input) {
    width: 100%;
    padding-block: 0.875rem;
    padding-inline: 3rem var(--field-inset);
    text-overflow: ellipsis;
    border-radius: var(--field-inset);
  }

  &:has(.clear) :deep(.text-field-input) {
    padding-inline-end: 3rem;
  }
}

.clear,
.search-icon {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}

.clear {
  inset-inline-end: 0.25rem;
}

.search-icon {
  inset-inline-start: var(--field-inset);
  color: var(--text-muted);
  font-size: 1.25rem;
  pointer-events: none;
  z-index: 1;
}

@container (max-width: 26rem) {
  .search-icon {
    display: none;
  }

  .search-input-wrapper {
    --field-inset: 0.875rem;

    :deep(.text-field-input) {
      padding-inline-start: var(--field-inset);
    }
  }

  .count {
    font-size: 0.8125rem;
  }
}

.tips {
  flex: 1 1 100%;
  color: var(--text-dark);
  font-size: 0.935rem;
  white-space: pre-line;
  line-height: 1.8;
  padding: 1rem;
  overflow-wrap: anywhere;
  background: var(--surface);
  border-radius: 0.75rem;
  max-height: 45svh;
  overflow: auto;
}
</style>
