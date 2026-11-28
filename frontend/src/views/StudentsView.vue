<script setup>
import StudentAddForm from '../components/students/StudentAddForm.vue';
import StudentResults from '../components/students/StudentResults.vue';
import StudentSearchForm from '../components/students/StudentSearchForm.vue';
</script>

<template>
  <h1>Students</h1>
  <div class="stack">
    <StudentSearchForm />
    <StudentAddForm />
    <StudentResults />
  </div>
</template>
