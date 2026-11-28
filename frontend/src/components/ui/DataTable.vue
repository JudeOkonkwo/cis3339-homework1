<script setup>
import { computed, useSlots } from 'vue';

const props = defineProps({
  caption: { type: String, required: true },
  // [{ key, label }]
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  rowKey: { type: String, required: true },
  emptyMessage: { type: String, required: true },
});

const slots = useSlots();
const hasActions = computed(() => Boolean(slots.actions));
const columnCount = computed(() => props.columns.length + (hasActions.value ? 1 : 0));
</script>

<template>
  <!-- Explicit roles keep table semantics when the rows become stacked cards on phones. -->
  <div class="table-wrapper">
    <table role="table">
      <caption>{{ caption }}</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th v-for="column in columns" :key="column.key" scope="col" role="columnheader">{{ column.label }}</th>
          <th v-if="hasActions" scope="col" role="columnheader">Action</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="row in rows" :key="row[rowKey]" role="row">
          <td v-for="column in columns" :key="column.key" :data-label="column.label" role="cell">
            {{ row[column.key] }}
          </td>
          <td v-if="hasActions" data-label="Action" role="cell">
            <slot name="actions" :row="row" />
          </td>
        </tr>
        <tr v-if="rows.length === 0" role="row">
          <td :colspan="columnCount" class="table__empty" role="cell">{{ emptyMessage }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

caption {
  padding-bottom: 0.6rem;
  text-align: left;
  color: var(--color-muted);
  font-size: 0.9rem;
}

th,
td {
  padding: 0.7rem 0.75rem;
  text-align: left;
  vertical-align: middle;
  border: 1px solid var(--color-border);
  overflow-wrap: anywhere;
}

th {
  font-size: 0.9rem;
  background: var(--color-primary-soft);
}

tbody tr:nth-child(even) {
  background: var(--color-stripe);
}

.table__empty {
  padding: 1.5rem 0.75rem;
  text-align: center;
  color: var(--color-muted);
}

@media (max-width: 600px) {
  table,
  tbody,
  tr,
  td,
  caption {
    display: block;
  }

  /* Visually hidden, but still read by screen readers. */
  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  tr {
    margin-bottom: 0.75rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    overflow: hidden;
  }

  td {
    display: grid;
    grid-template-columns: minmax(6rem, 35%) 1fr;
    align-items: center;
    gap: 0.75rem;
    border: 0;
    border-bottom: 1px solid var(--color-border);
  }

  td:last-child {
    border-bottom: 0;
  }

  td::before {
    content: attr(data-label);
    font-weight: 600;
    font-size: 0.9rem;
  }

  .table__empty {
    display: block;
  }

  .table__empty::before {
    content: none;
  }
}
</style>
