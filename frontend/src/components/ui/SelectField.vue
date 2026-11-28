<script setup>
import { useId } from 'vue';

const model = defineModel({ type: String, required: true });

defineProps({
  label: { type: String, required: true },
  // [{ value, label }]
  options: { type: Array, required: true },
  placeholder: { type: String, required: true },
  error: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
});

const id = useId();
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <select
      :id="id"
      v-model="model"
      class="control"
      :disabled="disabled"
      :aria-invalid="Boolean(error)"
      :aria-describedby="error ? `${id}-error` : undefined"
    >
      <option value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <p v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</p>
  </div>
</template>
