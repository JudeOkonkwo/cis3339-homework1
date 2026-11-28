<script setup>
import { computed } from 'vue';
import { useCourseOptions, useStudentOptions, useValidSelection } from '../../composables/useEnrollmentOptions';
import { useFeedback } from '../../composables/useFeedback';
import { useForm } from '../../composables/useForm';
import { useCoursesStore } from '../../stores/courses';
import { useEnrollmentsStore } from '../../stores/enrollments';
import { useStudentsStore } from '../../stores/students';
import { validateEnrollment } from '../../utils/validators';
import AlertMessage from '../ui/AlertMessage.vue';
import BaseCard from '../ui/BaseCard.vue';
import SelectField from '../ui/SelectField.vue';

const studentsStore = useStudentsStore();
const coursesStore = useCoursesStore();
const enrollmentsStore = useEnrollmentsStore();

const studentOptions = useStudentOptions();
const courseOptions = useCourseOptions();

const { feedback, showSuccess, showError, clearFeedback } = useFeedback();
const { values, errors, submitting, formElement, submit } = useForm({ studentId: '', courseId: '' }, validateEnrollment);
useValidSelection(values, 'studentId', studentOptions);
useValidSelection(values, 'courseId', courseOptions);

const loading = computed(() => studentsStore.loading || coursesStore.loading);
const noStudents = computed(() => !loading.value && !studentsStore.loadError && studentOptions.value.length === 0);
const noCourses = computed(() => !loading.value && !coursesStore.loadError && courseOptions.value.length === 0);

function enroll() {
  clearFeedback();
  return submit(
    async ({ studentId, courseId }) => {
      const { message } = await enrollmentsStore.enroll(studentId, courseId);
      // Keep the course selected so the next student can be enrolled quickly.
      values.studentId = '';
      showSuccess(message);
    },
    (error) => {
      showError(error.message);
      // Something was deleted elsewhere, so reload the dropdowns.
      if (error.status === 404) {
        studentsStore.fetchAll();
        coursesStore.fetchAll();
      }
    },
  );
}
</script>

<template>
  <BaseCard title="Enroll Student in Course">
    <p v-if="noStudents" class="hint">
      There are no students yet. <RouterLink to="/students">Add a student</RouterLink> first.
    </p>
    <p v-if="noCourses" class="hint">
      There are no courses yet. <RouterLink to="/courses">Add a course</RouterLink> first.
    </p>

    <form ref="formElement" novalidate @submit.prevent="enroll">
      <div class="form-grid">
        <SelectField
          v-model="values.studentId"
          label="Select Student:"
          placeholder="-- Select Student --"
          :options="studentOptions"
          :error="errors.studentId"
          :disabled="studentsStore.loading"
        />
        <SelectField
          v-model="values.courseId"
          label="Select Course:"
          placeholder="-- Select Course --"
          :options="courseOptions"
          :error="errors.courseId"
          :disabled="coursesStore.loading"
        />
      </div>
      <div class="form-actions">
        <button type="submit" class="button" :disabled="submitting || loading">
          {{ submitting ? 'Enrolling…' : 'Enroll Student' }}
        </button>
      </div>
    </form>
    <AlertMessage v-if="feedback" v-bind="feedback" dismissible @dismiss="clearFeedback" />
  </BaseCard>
</template>
