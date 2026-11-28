<script setup>
const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];
</script>

<template>
  <header class="header">
    <div class="header__inner container">
      <RouterLink to="/students" class="header__brand">Student Management System</RouterLink>
      <nav aria-label="Main">
        <ul>
          <li v-for="link in links" :key="link.to">
            <!-- RouterLink adds aria-current="page" to the active link. -->
            <RouterLink :to="link.to" class="header__link">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: var(--color-header);
}

.header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  padding-block: 0.75rem;
}

.header__brand {
  font-weight: 700;
  font-size: 1.1rem;
  color: #fff;
  text-decoration: none;
}

ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  list-style: none;
}

.header__link {
  display: inline-block;
  padding: 0.5rem 0.9rem;
  color: #e2e8f0;
  text-decoration: none;
  border-radius: var(--radius-small);
}

.header__link:hover {
  background: rgb(255 255 255 / 12%);
}

.header__link.router-link-active {
  color: var(--color-header);
  font-weight: 600;
  background: #fff;
}

.header a:focus-visible {
  outline-color: #fbbf24;
}

@media (max-width: 600px) {
  .header__inner,
  .header__inner nav,
  .header__inner ul {
    width: 100%;
  }

  li {
    flex: 1;
    text-align: center;
  }

  .header__link {
    width: 100%;
    padding-inline: 0.4rem;
  }
}
</style>
