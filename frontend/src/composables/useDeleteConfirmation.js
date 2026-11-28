import { ref } from 'vue';

// "Click Delete, confirm, then delete" for any list of records.
export function useDeleteConfirmation(deleteRecord, { showSuccess, showError, clearFeedback }) {
  const pending = ref(null);
  const deleting = ref(false);

  function askToDelete(record) {
    clearFeedback();
    pending.value = record;
  }

  function cancelDelete() {
    if (!deleting.value) pending.value = null;
  }

  async function confirmDelete() {
    if (!pending.value || deleting.value) return;
    deleting.value = true;
    try {
      const { message, removedEnrollments } = await deleteRecord(pending.value);
      const note = removedEnrollments === 1 ? '1 enrollment was' : `${removedEnrollments} enrollments were`;
      showSuccess(removedEnrollments ? `${message} ${note} also removed.` : message);
    } catch (error) {
      showError(error.message);
    } finally {
      deleting.value = false;
      pending.value = null;
    }
  }

  return { pending, deleting, askToDelete, cancelDelete, confirmDelete };
}
