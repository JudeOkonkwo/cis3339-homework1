<script setup>
defineProps({
  type: {
    type: String,
    default: 'info',
    validator: (value) => ['success', 'error', 'info'].includes(value),
  },
  message: { type: String, required: true },
  dismissible: { type: Boolean, default: false },
});

defineEmits(['dismiss']);
</script>

<template>
  <div class="alert" :class="`alert--${type}`" :role="type === 'error' ? 'alert' : 'status'">
    <p>{{ message }}</p>
    <slot />
    <button v-if="dismissible" type="button" class="alert__close" aria-label="Dismiss message" @click="$emit('dismiss')">
      &times;
    </button>
  </div>
</template>

<style scoped>
.alert {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border: 1px solid;
  border-left-width: 5px;
  border-radius: var(--radius-small);
}

p {
  flex: 1 1 12rem;
  min-width: 0;
}

.alert--success {
  color: var(--color-success);
  background: var(--color-success-soft);
}

.alert--error {
  color: var(--color-danger);
  background: var(--color-danger-soft);
}

.alert--info {
  color: var(--color-primary-dark);
  background: var(--color-primary-soft);
}

.alert__close {
  min-width: 2rem;
  min-height: 2rem;
  padding: 0;
  font-size: 1.35rem;
  line-height: 1;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: var(--radius-small);
  cursor: pointer;
}
</style>
