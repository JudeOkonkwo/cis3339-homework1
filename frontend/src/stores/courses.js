import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../api/client';
import { useEnrollmentsStore } from './enrollments';

// Shared by the Courses view (list) and the Enrollments view (dropdowns).
export const useCoursesStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loadError = ref('');
  const hasLoaded = ref(false);

  async function fetchAll() {
    loading.value = true;
    loadError.value = '';
    try {
      courses.value = await api.listCourses();
      hasLoaded.value = true;
    } catch (error) {
      loadError.value = error.message;
    } finally {
      loading.value = false;
    }
  }

  async function add(details) {
    const response = await api.createCourse(details);
    await fetchAll();
    return response;
  }

  function forget(courseId) {
    courses.value = courses.value.filter((course) => course.courseId !== courseId);
    useEnrollmentsStore().removeCourseRoster(courseId);
  }

  async function remove(courseId) {
    try {
      const response = await api.deleteCourse(courseId);
      forget(courseId);
      return response;
    } catch (error) {
      if (error.status === 404) forget(courseId);
      throw error;
    }
  }

  return { courses, loading, loadError, hasLoaded, fetchAll, add, remove };
});
