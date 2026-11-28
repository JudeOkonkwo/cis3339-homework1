import { nextTick, reactive, ref, watch } from 'vue';

// Shared behaviour for every form: values, field errors, and the submitting state.
// Put ref="formElement" on the <form> so the first invalid field can receive focus.
export function useForm(initialValues, validate) {
  const values = reactive({ ...initialValues });
  const errors = reactive({});
  const submitting = ref(false);
  const formElement = ref(null);

  // Clear a field's error as soon as the user changes that field.
  for (const field of Object.keys(initialValues)) {
    watch(
      () => values[field],
      () => delete errors[field],
    );
  }

  function clearErrors() {
    for (const field of Object.keys(errors)) delete errors[field];
  }

  async function setErrors(nextErrors = {}) {
    clearErrors();
    Object.assign(errors, nextErrors);
    // Wait for the fields to be marked invalid before moving focus.
    await nextTick();
    formElement.value?.querySelector('[aria-invalid="true"]')?.focus();
  }

  function reset() {
    Object.assign(values, initialValues);
    clearErrors();
  }

  // Validates, runs the action, and puts any server-side field errors on the form.
  // onError receives failures so the component can show a message.
  async function submit(action, onError) {
    if (submitting.value) return;
    const invalid = validate(values);
    if (Object.keys(invalid).length > 0) {
      await setErrors(invalid);
      return;
    }

    clearErrors();
    submitting.value = true;
    try {
      await action({ ...values });
    } catch (error) {
      onError?.(error);
      await setErrors(error.fields);
    } finally {
      submitting.value = false;
    }
  }

  return { values, errors, submitting, formElement, reset, submit, clearErrors };
}
