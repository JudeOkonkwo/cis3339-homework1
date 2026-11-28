<script setup>
import { useForm } from '../../composables/useForm';
import { useFeedback } from '../../composables/useFeedback';
import { useCoursesStore } from '../../stores/courses';
import { validateCourse } from '../../utils/validators';
import AlertMessage from '../ui/AlertMessage.vue';
import BaseCard from '../ui/BaseCard.vue';
import FormField from '../ui/FormField.vue';

const store = useCoursesStore();
const { feedback, showSuccess, showError, clearFeedback } = useFeedback();
const { values, errors, submitting, formElement, reset, submit } = useForm({ courseId: '', name: '' }, validateCourse);

function addCourse() {
  clearFeedback();
  return submit(
    async (course) => {
      const { message } = await store.add(course);
      reset();
      showSuccess(message);
    },
    (error) => showError(error.message),
  );
}
</script>

<template>
  <BaseCard title="Add a Course">
    <form ref="formElement" novalidate @submit.prevent="addCourse">
      <div class="form-grid">
        <FormField
          v-model="values.courseId"
          label="Class ID:"
          :error="errors.courseId"
          autocomplete="off"
          maxlength="20"
          required
        />
        <FormField
          v-model="values.name"
          label="Class Name:"
          :error="errors.name"
          autocomplete="off"
          maxlength="150"
          required
        />
      </div>
      <div class="form-actions">
        <button type="submit" class="button" :disabled="submitting">
          {{ submitting ? 'Adding…' : 'Add Course' }}
        </button>
      </div>
    </form>
    <AlertMessage v-if="feedback" v-bind="feedback" dismissible @dismiss="clearFeedback" />
  </BaseCard>
</template>
