<script setup>
import { computed, onMounted } from 'vue';
import { useDeleteConfirmation } from '../../composables/useDeleteConfirmation';
import { useFeedback } from '../../composables/useFeedback';
import { useCoursesStore } from '../../stores/courses';
import { COURSE_COLUMNS } from '../../utils/columns';
import AlertMessage from '../ui/AlertMessage.vue';
import BaseCard from '../ui/BaseCard.vue';
import ConfirmDialog from '../ui/ConfirmDialog.vue';
import DataTable from '../ui/DataTable.vue';
import LoadingSpinner from '../ui/LoadingSpinner.vue';

const store = useCoursesStore();
const feedbackTools = useFeedback();
const { feedback, clearFeedback } = feedbackTools;
const { pending, deleting, askToDelete, cancelDelete, confirmDelete } = useDeleteConfirmation(
  (course) => store.remove(course.courseId),
  feedbackTools,
);

const caption = computed(() => {
  if (!store.hasLoaded) return 'Courses';
  const count = store.courses.length;
  return `All courses: ${count} ${count === 1 ? 'course' : 'courses'}`;
});

const emptyMessage = computed(() => {
  if (store.loading) return 'Loading courses…';
  if (store.loadError) return 'The courses could not be loaded.';
  return 'No courses yet. Add one above.';
});

onMounted(store.fetchAll);
</script>

<template>
  <BaseCard title="Courses List">
    <template #actions>
      <button type="button" class="button button--secondary" :disabled="store.loading" @click="store.fetchAll">
        List Courses
      </button>
    </template>

    <LoadingSpinner v-if="store.loading" label="Loading courses…" />
    <AlertMessage v-if="store.loadError" type="error" :message="store.loadError">
      <button type="button" class="button button--secondary" @click="store.fetchAll">Try again</button>
    </AlertMessage>

    <DataTable :caption="caption" :columns="COURSE_COLUMNS" :rows="store.courses" row-key="courseId" :empty-message="emptyMessage">
      <template #actions="{ row }">
        <button
          type="button"
          class="button button--danger button--small"
          :aria-label="`Delete course ${row.courseId} ${row.name}`"
          @click="askToDelete(row)"
        >
          Delete
        </button>
      </template>
    </DataTable>

    <AlertMessage v-if="feedback" v-bind="feedback" dismissible @dismiss="clearFeedback" />

    <ConfirmDialog
      :open="Boolean(pending)"
      title="Delete course?"
      :message="pending ? `Delete ${pending.name} (${pending.courseId})? Enrollments in this course will also be removed.` : ''"
      :busy="deleting"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </BaseCard>
</template>
