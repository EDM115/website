<template>
  <div class="ui-text-field">
    <label
      v-if="label"
      :for="id"
      class="text-field-label"
    >
      {{ label }}
    </label>
    <input
      :id
      :type
      :value="modelValue"
      :placeholder
      :aria-label="label ? undefined : placeholder"
      :disabled
      :readonly
      class="text-field-input"
      @input="handleInput"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
    >
  </div>
</template>

<script setup lang="ts">
import type {
  UiTextFieldEmits,
  UiTextFieldProps,
} from "~/types"

withDefaults(defineProps<UiTextFieldProps>(), {
  type: "text",
  label: "",
  modelValue: "",
  placeholder: "",
  readonly: false,
})

const emit = defineEmits<UiTextFieldEmits>()

const id = useId()

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement

  emit("update:modelValue", target.value)
}
</script>

<style scoped lang="scss">
.ui-text-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.text-field-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text);
}

.text-field-input {
  padding: 0.75rem 1rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  font-size: 1rem;
  background: var(--surface);
  min-width: 0;
  color: var(--text);
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus {
    outline: 2px solid var(--primary);
    outline-offset: -2px;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 15%, transparent);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &::placeholder {
    color: var(--text-muted);
  }

  &::-webkit-search-cancel-button {
    appearance: none;
  }
}
</style>
