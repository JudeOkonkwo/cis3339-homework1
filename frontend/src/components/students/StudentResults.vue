<script setup>
import { computed, onMounted } from 'vue';
import { useDeleteConfirmation } from '../../composables/useDeleteConfirmation';
import { useFeedback } from '../../composables/useFeedback';
import { useStudentsStore } from '../../stores/students';
import { STUDENT_COLUMNS } from '../../utils/columns';
import AlertMessage from '../ui/AlertMessage.vue';
import BaseCard from '../ui/BaseCard.vue';
import ConfirmDialog from '../ui/ConfirmDialog.vue';
import DataTable from '../ui/DataTable.vue';
import LoadingSpinner from '../ui/LoadingSpinner.vue';

const store = useStudentsStore();
const feedbackTools = useFeedback();
const { feedback, clearFeedback } = feedbackTools;
const { pending, deleting, askToDelete, cancelDelete, confirmDelete } = useDeleteConfirmation(
  (student) => store.remove(student.studentId),
  feedbackTools,
);

const hasSearched = computed(() => store.query !== null);

const caption = computed(() => {
  if (!hasSearched.value || store.searching || store.searchError) return 'Student results';
  const count = store.results.length;
  const found = `${count} ${count === 1 ? 'student' : 'students'}`;
  return store.query ? `${found} matching "${store.query}"` : `All students: ${found}`;
});

const emptyMessage = computed(() => {
  if (!hasSearched.value) return 'No results yet. Search by name or choose Show All Students.';
  if (store.searching) return 'Searching…';
  if (store.searchError) return 'The results could not be loaded.';
  return store.query ? `Cannot find a student matching "${store.query}".` : 'No students yet. Add one above.';
});

// When someone returns to this page, refresh what they were looking at.
onMounted(() => {
  if (hasSearched.value) store.search(store.query);
});
</script>

<template>
  <BaseCard title="Result:">
    <LoadingSpinner v-if="store.searching" label="Searching students…" />
    <AlertMessage v-if="store.searchError" type="error" :message="store.searchError">
      <button type="button" class="button button--secondary" @click="store.search(store.query)">Try again</button>
    </AlertMessage>
    <p class="visually-hidden" aria-live="polite">{{ hasSearched && !store.searching ? caption : '' }}</p>

    <DataTable :caption="caption" :columns="STUDENT_COLUMNS" :rows="store.results" row-key="studentId" :empty-message="emptyMessage">
      <template #actions="{ row }">
        <button
          type="button"
          class="button button--danger button--small"
          :aria-label="`Delete student ${row.name} (ID ${row.studentId})`"
          @click="askToDelete(row)"
        >
          Delete
        </button>
      </template>
    </DataTable>

    <AlertMessage v-if="feedback" v-bind="feedback" dismissible @dismiss="clearFeedback" />

    <ConfirmDialog
      :open="Boolean(pending)"
      title="Delete student?"
      :message="pending ? `Delete student ${pending.name} (ID ${pending.studentId})? Their enrollments will also be removed.` : ''"
      :busy="deleting"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </BaseCard>
</template>
