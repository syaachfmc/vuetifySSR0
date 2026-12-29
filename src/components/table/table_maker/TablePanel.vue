<!-- File Name : ./components/table/table_maker/TablePanel.vue -->

<script setup>
import TableTitle from './TableTitle.vue'
import TableToolbar from './TableToolbar.vue'

defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    default: ''
  },
  tableName: {
    type: String,
    default: 'Data'
  },
  recordCount: {
    type: Number,
    default: null
  },
  search: {
    type: String,
    default: ''
  },
  showSearch: {
    type: Boolean,
    default: true
  },
  showAdd: {
    type: Boolean,
    default: true
  },
  showDelete: {
    type: Boolean,
    default: true
  },
  disableDelete: {
    type: Boolean,
    default: false
  },
  showRefresh: {
    type: Boolean,
    default: true
  },
  activeFilterCount: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits([
  'update:search',
  'add',
  'delete',
  'refresh',
  'export',
  'clear-filters'
])
</script>

<template>
  <section class="table-panel">
    <TableTitle
      :title="title"
      :subtitle="subtitle"
      :record-count="recordCount"
    >
      <template #header-right>
        <slot name="header-right" />
      </template>
    </TableTitle>

    <div class="table-content-area">
      <slot />
    </div>

    <TableToolbar
      :tableName="tableName"
      :search="search"
      :show-search="showSearch"
      :show-add="showAdd"
      :show-delete="showDelete"
      :disable-delete="disableDelete"
      :show-refresh="showRefresh"
      :active-filter-count="activeFilterCount"
      @update:search="emit('update:search', $event)"
      @add="emit('add')"
      @delete="emit('delete')"
      @refresh="emit('refresh')"
      @export="emit('export')"
      @clear-filters="emit('clear-filters')"
    >
      <template #actions>
        <slot name="toolbar-actions" />
      </template>
    </TableToolbar>
  </section>
</template>

<style scoped>
.table-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  min-height: 220px;
  min-width: 0;
  background-color: #ffffff;
  border: 1px solid #e1cbcc;
  border-radius: 6px;
  overflow: hidden;
}

.table-content-area {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
}

.table-content-area :deep(.data-table-shell) {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.table-content-area :deep(.v-table) {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.table-content-area :deep(.v-table__wrapper) {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}

.table-content-area :deep(.table-pagination-bar) {
  flex: 0 0 auto;
  z-index: 15;
}
</style>