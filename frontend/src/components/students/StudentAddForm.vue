<script setup>
import { useForm } from '../../composables/useForm';
import { useFeedback } from '../../composables/useFeedback';
import { useStudentsStore } from '../../stores/students';
import { validateStudent } from '../../utils/validators';
import AlertMessage from '../ui/AlertMessage.vue';
import BaseCard from '../ui/BaseCard.vue';
import FormField from '../ui/FormField.vue';

const store = useStudentsStore();
const { feedback, showSuccess, showError, clearFeedback } = useFeedback();
const { values, errors, submitting, formElement, reset, submit } = useForm(
  { name: '', studentId: '', phone: '', zip: '' },
  validateStudent,
);

function addStudent() {
  clearFeedback();
  return submit(
    async (student) => {
      const { message } = await store.add(student);
      reset();
      showSuccess(message);
    },
    (error) => showError(error.message),
  );
}
</script>

<template>
  <BaseCard title="Add a Student">
    <form ref="formElement" novalidate @submit.prevent="addStudent">
      <div class="form-grid">
        <FormField v-model="values.name" label="Name:" :error="errors.name" autocomplete="off" maxlength="100" required />
        <FormField
          v-model="values.studentId"
          label="ID:"
          :error="errors.studentId"
          inputmode="numeric"
          autocomplete="off"
          maxlength="20"
          required
        />
        <FormField
          v-model="values.phone"
          label="Phone:"
          type="tel"
          :error="errors.phone"
          autocomplete="off"
          maxlength="30"
          required
        />
        <FormField
          v-model="values.zip"
          label="Zip:"
          :error="errors.zip"
          inputmode="numeric"
          autocomplete="off"
          maxlength="10"
          required
        />
      </div>
      <div class="form-actions">
        <button type="submit" class="button" :disabled="submitting">
          {{ submitting ? 'Adding…' : 'Add Student' }}
        </button>
      </div>
    </form>
    <AlertMessage v-if="feedback" v-bind="feedback" dismissible @dismiss="clearFeedback" />
  </BaseCard>
</template>
