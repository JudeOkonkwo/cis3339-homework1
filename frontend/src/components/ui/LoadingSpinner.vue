<script setup>
defineProps({
  label: { type: String, default: 'Loading…' },
});
</script>

<template>
  <p class="loading" role="status">
    <span class="loading__circle" aria-hidden="true"></span>
    {{ label }}
  </p>
</template>

<style scoped>
.loading {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.75rem;
  color: var(--color-muted);
}

.loading__circle {
  width: 1.1rem;
  height: 1.1rem;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading__circle {
    animation: none;
  }
}
</style>
