import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '../api/client';
import { useEnrollmentsStore } from './enrollments';

export const useStudentsStore = defineStore('students', () => {
  // Every student. The Enrollments view uses this to fill its dropdown.
  const students = ref([]);
  const loading = ref(false);
  const loadError = ref('');

  // The "Result" table. query is null (nothing requested), '' (show all), or a name.
  const query = ref(null);
  const results = ref([]);
  const searching = ref(false);
  const searchError = ref('');
  // Only the newest search may update the table, even if an older one answers later.
  let latestSearch = 0;

  async function fetchAll() {
    loading.value = true;
    loadError.value = '';
    try {
      students.value = await api.listStudents();
    } catch (error) {
      loadError.value = error.message;
    } finally {
      loading.value = false;
    }
  }

  async function search(name) {
    const searchNumber = ++latestSearch;
    query.value = name.trim();
    results.value = [];
    searching.value = true;
    searchError.value = '';
    try {
      const found = await api.listStudents(query.value);
      if (searchNumber === latestSearch) results.value = found;
    } catch (error) {
      if (searchNumber === latestSearch) searchError.value = error.message;
    } finally {
      if (searchNumber === latestSearch) searching.value = false;
    }
  }

  async function add(details) {
    const response = await api.createStudent(details);
    // Refresh whatever the Result table is currently showing.
    if (query.value !== null) await search(query.value);
    return response;
  }

  function forget(studentId) {
    const isOther = (student) => student.studentId !== studentId;
    students.value = students.value.filter(isOther);
    results.value = results.value.filter(isOther);
    useEnrollmentsStore().removeStudentFromRoster(studentId);
  }

  async function remove(studentId) {
    try {
      const response = await api.deleteStudent(studentId);
      forget(studentId);
      return response;
    } catch (error) {
      // Already gone on the server, so take it off the screen too.
      if (error.status === 404) forget(studentId);
      throw error;
    }
  }

  return { students, loading, loadError, query, results, searching, searchError, fetchAll, search, add, remove };
});
