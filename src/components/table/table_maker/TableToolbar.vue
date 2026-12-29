<!-- File Name : ./components/table/table_maker/TableToolbar.vue -->

<script setup>
import { computed } from 'vue'

const props = defineProps({
  search: { type: String, default: '' },
  tableName: { type: String, default: 'Data' },
  showSearch: { type: Boolean, default: true },
  showAdd: { type: Boolean, default: true },
  showDelete: { type: Boolean, default: true },
  disableDelete: { type: Boolean, default: false },
  showRefresh: { type: Boolean, default: true },
  showExport: { type: Boolean, default: true },
  activeFilterCount: { type: Number, default: 0 }
})

const emit = defineEmits([
  'update:search',
  'add',
  'delete',
  'refresh',
  'export',
  'clear-filters'
])

const addTooltip = computed(() =>
  `Add New ${props.tableName}`
)

const deleteTooltip = computed(() =>
  `Delete Selected ${props.tableName}`
)

const refreshTooltip = computed(() =>
  `Reload ${props.tableName} Table`
)

const exportTooltip = computed(() =>
  `Export ${props.tableName} Table`
)
</script>

<template>
  <div class="table-toolbar">
    <div class="d-flex align-center ga-1 flex-wrap">

      <!-- Add -->
      <v-tooltip :text="addTooltip" location="top">
        <template #activator="{ props: tooltipProps }">
          <v-btn
            v-if="showAdd"
            v-bind="tooltipProps"
            size="x-small"
            color="primary"
            variant="tonal"
            class="text-none"
            @click="emit('add')"
          >
            <v-icon icon="mdi-database-plus-outline" size="20" />
          </v-btn>
        </template>
      </v-tooltip>

      <!-- Delete -->
      <v-tooltip :text="deleteTooltip" location="top">
        <template #activator="{ props: tooltipProps }">
          <v-btn
            v-if="showDelete"
            v-bind="tooltipProps"
            size="x-small"
            color="error"
            variant="tonal"
            class="text-none"
            :disabled="disableDelete"
            @click="emit('delete')"
          >
            <v-icon icon="mdi-delete-outline" size="20" />
          </v-btn>
        </template>
      </v-tooltip>

      <!-- Refresh -->
      <v-tooltip :text="refreshTooltip" location="top">
        <template #activator="{ props: tooltipProps }">
          <v-btn
            v-if="showRefresh"
            v-bind="tooltipProps"
            size="x-small"
            color="primary"
            variant="tonal"
            title="Refresh Data"
            @click="emit('refresh')"
          >
            <v-icon icon="mdi-refresh" size="20" />
          </v-btn>
        </template>
      </v-tooltip>

      <!-- Export -->
      <v-tooltip :text="exportTooltip" location="top">
        <template #activator="{ props: tooltipProps }">
          <v-btn
            v-if="showExport"
            v-bind="tooltipProps"
            color="primary"
            size="x-small"
            variant="tonal"
            @click="emit('export')"
          >
            <v-icon icon="mdi-file-export-outline" size="20" />
          </v-btn>
        </template>
      </v-tooltip>

      <!-- Clear Column Filters -->
      <v-tooltip v-if="activeFilterCount > 0" text="Reset semua filter kolom" location="top">
        <template #activator="{ props: tooltipProps }">
          <v-btn
            v-bind="tooltipProps"
            size="x-small"
            color="warning"
            variant="tonal"
            prepend-icon="mdi-filter-off-outline"
            class="text-none ms-1"
            @click="emit('clear-filters')"
          >
            Filter ({{ activeFilterCount }})
          </v-btn>
        </template>
      </v-tooltip>

      <slot name="actions" />

    </div>

    <!-- Search -->
    <div v-if="showSearch" class="toolbar-search">
      <v-text-field
        :model-value="search"
        density="compact"
        variant="outlined"
        placeholder="Search data..."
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