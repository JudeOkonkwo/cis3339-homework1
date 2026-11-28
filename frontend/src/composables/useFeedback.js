import { ref } from 'vue';

// One success or error message belonging to a section of the page.
export function useFeedback() {
  const feedback = ref(null);

  const showSuccess = (message) => {
    feedback.value = { type: 'success', message };
  };
  const showError = (message) => {
    feedback.value = { type: 'error', message };
  };
  const clearFeedback = () => {
    feedback.value = null;
  };

  return { feedback, showSuccess, showError, clearFeedback };
}
