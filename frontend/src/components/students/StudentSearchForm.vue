<script setup>
import { useForm } from '../../composables/useForm';
import { useStudentsStore } from '../../stores/students';
import { validateSearch } from '../../utils/validators';
import BaseCard from '../ui/BaseCard.vue';
import FormField from '../ui/FormField.vue';

const store = useStudentsStore();
const { values, errors, submitting, formElement, submit, reset } = useForm({ name: store.query ?? '' }, validateSearch);

const search = () => submit(({ name }) => store.search(name));

function showAll() {
  reset();
  values.name = '';
  store.search('');
}
</script>

<template>
  <BaseCard title="Search for a Student">
    <form ref="formElement" class="search" novalidate @submit.prevent="search">
      <FormField v-model="values.name" label="Student Name:" :error="errors.name" autocomplete="off" maxlength="100" />
      <div class="search__buttons">
        <button type="submit" class="button" :disabled="submitting || store.searching">Search</button>
        <button type="button" class="button button--secondary" :disabled="store.searching" @click="showAll">
          Show All Students
        </button>
      </div>
    </form>
  </BaseCard>
</template>

<style scoped>
.search {
  display: grid;
  gap: 1rem;
}

.search__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
</style>
