<script setup>
import { computed, onMounted } from 'vue';
import { useCourseOptions, useValidSelection } from '../../composables/useEnrollmentOptions';
import { useForm } from '../../composables/useForm';
import { useCoursesStore } from '../../stores/courses';
import { useEnrollmentsStore } from '../../stores/enrollments';
import { STUDENT_COLUMNS } from '../../utils/columns';
import { validateRoster } from '../../utils/validators';
import AlertMessage from '../ui/AlertMessage.vue';
import BaseCard from '../ui/BaseCard.vue';
import DataTable from '../ui/DataTable.vue';
import LoadingSpinner from '../ui/LoadingSpinner.vue';
import SelectField from '../ui/SelectField.vue';

const coursesStore = useCoursesStore();
const store = useEnrollmentsStore();
const courseOptions = useCourseOptions();

const { values, errors, formElement, submit } = useForm(
  { courseId: store.rosterCourse?.courseId ?? '' },
  validateRoster,
);
useValidSelection(values, 'courseId', courseOptions);

async function listStudents() {
  await submit(async ({ courseId }) => {
    await store.loadRoster(courseId);
    // The course may have been deleted elsewhere, so reload the dropdown.
    if (store.rosterError) await coursesStore.fetchAll();
  });
}

const caption = computed(() => {
  if (!store.rosterCourse) return 'Course roster';
  const { name, courseId } = store.rosterCourse;
  const count = store.roster.length;
  return `${name} (${courseId}): ${count} ${count === 1 ? 'student' : 'students'}`;
});

const emptyMessage = computed(() => {
  if (store.rosterLoading) return 'Loading students…';
  if (store.rosterError) return 'The students could not be loaded.';
  if (store.rosterCourse) return 'No students are enrolled in this course yet.';
  return 'Select a course, then choose List Students.';
});

// Refresh a roster that was already open when the user left this page.
onMounted(() => {
  if (values.courseId) store.loadRoster(values.courseId);
});
</script>

<template>
  <BaseCard title="Students in Course">
    <form ref="formElement" class="roster-form" novalidate @submit.prevent="listStudents">
      <!-- Changing the selection clears the table, so it never shows another course's students. -->
      <SelectField
        v-model="values.courseId"
        @update:model-value="store.clearRoster()"
        label="Select Course:"
        placeholder="-- Select Course --"
        :options="courseOptions"
        :error="errors.courseId"
        :disabled="coursesStore.loading"
      />
      <div>
        <button type="submit" class="button" :disabled="store.rosterLoading || coursesStore.loading">
          List Students
        </button>
      </div>
    </form>

    <LoadingSpinner v-if="store.rosterLoading" label="Loading students…" />
    <AlertMessage v-if="store.rosterError" type="error" :message="store.rosterError" />
    <p class="visually-hidden" aria-live="polite">{{ store.rosterCourse ? caption : '' }}</p>

    <DataTable :caption="caption" :columns="STUDENT_COLUMNS" :rows="store.roster" row-key="studentId" :empty-message="emptyMessage" />
  </BaseCard>
</template>

<style scoped>
.roster-form {
  display: grid;
  gap: 1rem;
  margin-bottom: 1.25rem;
}
</style>
