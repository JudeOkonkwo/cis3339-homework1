<script setup>
import { ref, useId, watch } from 'vue';

const props = defineProps({
  open: { type: Boolean, required: true },
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Delete' },
  busy: { type: Boolean, default: false },
});

const emit = defineEmits(['confirm', 'cancel']);

const dialog = ref(null);
const titleId = useId();
const messageId = useId();

// The native <dialog> element traps keyboard focus and closes with Escape.
watch(
  () => props.open,
  (shouldBeOpen) => {
    if (shouldBeOpen && !dialog.value.open) dialog.value.showModal();
    if (!shouldBeOpen && dialog.value.open) dialog.value.close();
  },
);

function handleClose() {
  if (props.open) emit('cancel');
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    :aria-describedby="messageId"
    @cancel.prevent="emit('cancel')"
    @close="handleClose"
  >
    <h2 :id="titleId">{{ title }}</h2>
    <p :id="messageId">{{ message }}</p>
    <div class="dialog__actions">
      <!-- Cancel comes first so it receives focus: the safe choice is the default. -->
      <button type="button" class="button button--secondary" :disabled="busy" @click="emit('cancel')">Cancel</button>
      <button type="button" class="button button--danger" :disabled="busy" @click="emit('confirm')">
        {{ busy ? 'Deleting…' : confirmLabel }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(26rem, calc(100vw - 2rem));
  margin: auto;
  padding: 1.5rem;
  color: var(--color-text);
  background: var(--color-surface);
  border: 0;
  border-radius: var(--radius);
  box-shadow: 0 20px 50px rgb(15 23 42 / 30%);
}

dialog::backdrop {
  background: rgb(15 23 42 / 55%);
}

h2 {
  margin-bottom: 0.5rem;
  font-size: 1.2rem;
}

.dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
</style>
