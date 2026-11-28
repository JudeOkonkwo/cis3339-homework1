<script setup>
import CourseAddForm from '../components/courses/CourseAddForm.vue';
import CourseList from '../components/courses/CourseList.vue';
</script>

<template>
  <h1>Courses</h1>
  <div class="stack">
    <CourseAddForm />
    <CourseList />
  </div>
</template>
