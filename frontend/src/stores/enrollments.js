import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../api/client';

// The enrollment form changes the data that the course roster displays, so both share this.
export const useEnrollmentsStore = defineStore('enrollments', () => {
  const rosterCourse = ref(null);
  const roster = ref([]);
  const rosterLoading = ref(false);
  const rosterError = ref('');
  let latestRequest = 0;

  function clearRoster() {
    latestRequest += 1;
    rosterCourse.value = null;
    roster.value = [];
    rosterLoading.value = false;
    rosterError.value = '';
  }

  async function loadRoster(courseId) {
    clearRoster();
    const requestNumber = latestRequest;
    rosterLoading.value = true;
    try {
      const { course, students } = await api.courseRoster(courseId);
      if (requestNumber !== latestRequest) return;
      rosterCourse.value = course;
      roster.value = students;
    } catch (error) {
      if (requestNumber === latestRequest) rosterError.value = error.message;
    } finally {
      if (requestNumber === latestRequest) rosterLoading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    const response = await api.createEnrollment(studentId, courseId);
    // Keep the roster current if it is showing the course that just changed.
    if (rosterCourse.value?.courseId === courseId) await loadRoster(courseId);
    return response;
  }

  function removeStudentFromRoster(studentId) {
    roster.value = roster.value.filter((student) => student.studentId !== studentId);
  }

  function removeCourseRoster(courseId) {
    if (rosterCourse.value?.courseId === courseId) clearRoster();
  }

  return {
    rosterCourse,
    roster,
    rosterLoading,
    rosterError,
    clearRoster,
    loadRoster,
    enroll,
    removeStudentFromRoster,
    removeCourseRoster,
  };
});
