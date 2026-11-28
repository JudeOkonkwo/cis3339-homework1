<script setup>
import { computed, onMounted } from 'vue';
import CourseRoster from '../components/enrollments/CourseRoster.vue';
import EnrollmentForm from '../components/enrollments/EnrollmentForm.vue';
import AlertMessage from '../components/ui/AlertMessage.vue';
import LoadingSpinner from '../components/ui/LoadingSpinner.vue';
import { useCoursesStore } from '../stores/courses';
import { useStudentsStore } from '../stores/students';

const studentsStore = useStudentsStore();
const coursesStore = useCoursesStore();

const loading = computed(() => studentsStore.loading || coursesStore.loading);
const loadError = computed(() => studentsStore.loadError || coursesStore.loadError);

function loadChoices() {
  studentsStore.fetchAll();
  coursesStore.fetchAll();
}

onMounted(loadChoices);
</script>

<template>
  <h1>Enrollments</h1>
  <div class="stack">
    <div v-if="loading || loadError">
      <LoadingSpinner v-if="loading" label="Loading students and courses…" />
      <AlertMessage v-else type="error" :message="loadError">
        <button type="button" class="button button--secondary" @click="loadChoices">Try again</button>
      </AlertMessage>
    </div>
    <EnrollmentForm />
    <CourseRoster />
  </div>
</template>
