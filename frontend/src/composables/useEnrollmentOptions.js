import { computed, watch } from 'vue';
import { useCoursesStore } from '../stores/courses';
import { useStudentsStore } from '../stores/students';

// Dropdown choices always come from the backend, through the Pinia stores.
export function useStudentOptions() {
  const store = useStudentsStore();
  return computed(() =>
    store.students.map(({ studentId, name }) => ({ value: studentId, label: `${name} (${studentId})` })),
  );
}

export function useCourseOptions() {
  const store = useCoursesStore();
  return computed(() =>
    store.courses.map(({ courseId, name }) => ({ value: courseId, label: `${name} (${courseId})` })),
  );
}

// Clears a dropdown if the record it had selected no longer exists.
export function useValidSelection(values, field, options) {
  watch(options, (current) => {
    if (values[field] && !current.some((option) => option.value === values[field])) {
      values[field] = '';
    }
  });
}
