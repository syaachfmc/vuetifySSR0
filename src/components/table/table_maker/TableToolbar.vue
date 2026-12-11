<!-- File Name : ./components/table/table_maker/TableToolbar.vue -->

<script setup>
defineProps({
  search: { type: String, default: '' },
  showSearch: { type: Boolean, default: true },
  showAdd: { type: Boolean, default: true },
  showDelete: { type: Boolean, default: true },
  disableDelete: { type: Boolean, default: false },
  showRefresh: { type: Boolean, default: true },
  showExport: { type: Boolean, default: true }
})

const emit = defineEmits(['update:search', 'add', 'delete', 'refresh', 'export'])
</script>

<template>
  <div class="table-toolbar">
    <div class="d-flex align-center ga-1 flex-wrap">
      <v-btn
        v-if="showAdd"
        size="x-small"
        color="primary"
        variant="flat"
        prepend-icon="mdi-plus"
        class="text-none"
        @click="emit('add')"
      >
        Add
      </v-btn>

      <v-btn
        v-if="showDelete"
        size="x-small"
        color="error"
        variant="tonal"
        prepend-icon="mdi-delete-outline"
        class="text-none"
        :disabled="disableDelete"
        @click="emit('delete')"
      >
        Delete
      </v-btn>

      <v-btn
        v-if="showRefresh"
        size="x-small"
        variant="text"
        icon="mdi-refresh"
        title="Refresh Data"
        @click="emit('refresh')"
      />

      <v-btn
        v-if="showExport"
        size="x-small"
        variant="text"
        icon="mdi-file-export-outline"
        title="Export CSV"
        @click="emit('export')"
      />

      <slot name="actions" />
    </div>

    <div v-if="showSearch" class="toolbar-search">
      <v-text-field
        :model-value="search"
        density="compact"
        variant="outlined"
        placeholder="Cari data..."
        prepend-inner-icon="mdi-magnify"
        hide-details
        clearable
        single-line
        @update:model-value="emit('update:search', $event ?? '')"
      />
    </div>
  </div>
</template>

<style scoped>
.table-toolbar {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  background-color: #f8fafc;
  border-top: 1px solid #e2e8f0;
  min-height: 44px;
}

.toolbar-search {
  width: 180px;
  min-width: 140px;
  max-width: 100%;
}

.toolbar-search :deep(.v-field__input) {
  min-height: 28px !important;
  padding-top: 2px !important;
  padding-bottom: 2px !important;
  font-size: 12px;
}
</style>