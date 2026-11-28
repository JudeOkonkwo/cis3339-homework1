<script setup>
import { useId } from 'vue';

defineProps({
  title: { type: String, required: true },
});

const headingId = useId();
</script>

<template>
  <section class="card" :aria-labelledby="headingId">
    <div class="card__header">
      <h2 :id="headingId">{{ title }}</h2>
      <slot name="actions" />
    </div>
    <slot />
  </section>
</template>

<style scoped>
.card {
  padding: 1.5rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

h2 {
  font-size: 1.25rem;
}

@media (max-width: 600px) {
  .card {
    padding: 1.125rem;
  }
}
</style>
