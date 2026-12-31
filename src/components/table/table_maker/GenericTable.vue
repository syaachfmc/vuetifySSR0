<!-- File Name: ./components/table/table_maker/GenericTable.vue -->

<script setup>
import { computed, useSlots, ref, watch, nextTick } from 'vue'

import TablePanel from './TablePanel.vue'
import DataTable from './DataTable.vue'
import { useTableNotification } from '../table_composables/useTableNotification.js'
import { useAppStore } from '../../../stores/appStore.js'
import { useTableNavigation } from '../table_composables/useTableNavigation.js'

const store = useAppStore()

const {
  snackbar,
  snackbarMessage,
  snackbarColor,
  showNotification,
  closeNotification
} = useTableNotification()

const dataTableRef = ref(null)
const activeFilterCount = ref(0)
const { goToRow, cancelScroll } = useTableNavigation(dataTableRef)

let isSelfRowClick = false

defineOptions({
  inheritAttrs: false
})

const props = defineProps({
  items: { type: Array, default: () => [] },
  scheme: {
    type: Object,
    default: () => ({
      fields: []
    })
  },
  search: { type: String, default: '' },
  page: { type: Number, default: 1 },
  itemsPerPage: { type: Number, default: 25 },
  loading: { type: Boolean, default: false },
  loadingText: { type: String, default: 'Loading data...' },
  error: { type: [String, Boolean, Object], default: null },
  emptyText: { type: String, default: 'Tidak ada data' },
  retryText: { type: String, default: 'Coba Lagi' },
  itemValue: { type: String, default: 'id' },
  selectedId: { type: [String, Number, null], default: null },
  density: { type: String, default: 'comfortable' },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  recordCount: { type: Number, default: 0 },
  disableDelete: { type: Boolean, default: true },
  mainColumn: { type: String, default: '' },
  syncScroll: { type: Boolean, default: true },
  selectionKey: {
    type: String,
    default: ''
  },
  resetSearchOnItemsChange: {
    type: Boolean,
    default: false
  }
})

watch(
  () => props.items,
  () => {
    if (props.resetSearchOnItemsChange) {
      emit('update:search', '')
    }
  }
)

const emit = defineEmits([
  'update:search',
  'update:page',
  'update:itemsPerPage',
  'update:visible-count',
  'row-click',
  'add',
  'delete',
  'refresh',
  'retry'
])

const currentPage = ref(props.page)
const currentItemsPerPage = ref(props.itemsPerPage)

watch(
  () => props.page,
  val => {
    if (val != null && val !== currentPage.value) {
      currentPage.value = val
    }
  }
)

watch(
  () => props.itemsPerPage,
  val => {
    if (val != null && val !== currentItemsPerPage.value) {
      currentItemsPerPage.value = val
    }
  }
)

function handleUpdatePage(newPage) {
  currentPage.value = newPage
  emit('update:page', newPage)
}

function handleUpdateItemsPerPage(newLimit) {
  currentItemsPerPage.value = newLimit
  emit('update:itemsPerPage', newLimit)
}

function handleClearFilters() {
  dataTableRef.value?.clearAllColumnFilters?.()
}

// =====================================================
// GENERIC SELECTION SCROLL
// =====================================================

watch(
  () => props.selectedId,
  async selectedId => {
    if (!props.syncScroll) return
    if (!props.selectionKey) return
    if (isSelfRowClick) return

    if (
      selectedId === null ||
      selectedId === undefined ||
      selectedId === ''
    ) {
      return
    }

    await goToRow(selectedId, {
      items: props.items,
      itemValue: props.itemValue,
      itemsPerPage: currentItemsPerPage.value,
      currentPage: currentPage.value,
      setPage: handleUpdatePage
    })
  },
  {
    flush: 'post'
  }
)

defineExpose({
  showNotification,
  closeNotification,
  setPage: handleUpdatePage,
  goToRow,
  cancelScroll,
  clearAllColumnFilters: handleClearFilters,
  activeFilterCount,
  getFrozenColumnWidthPx: () => dataTableRef.value?.getFrozenColumnWidthPx?.() ?? null
})

// =====================================================
// SEARCH
// =====================================================

const searchModel = computed({
  get() {
    return props.search
  },

  set(value) {
    emit('update:search', value)
  }
})

const errorMessage = computed(() => {
  if (!props.error) return props.emptyText
  if (typeof props.error === 'string') return props.error
  return props.emptyText
})

const slots = useSlots()

const forwardedSlotNames = computed(() =>
  Object.keys(slots).filter(
    name => !['loading', 'no-data'].includes(name)
  )
)

// =====================================================
// ROW CLICK
// =====================================================

function handleRowClick(...args) {
  const rowEvent = args[1]

  const row =
    rowEvent?.item?.raw ??
    rowEvent?.item ??
    rowEvent?.raw ??
    null

  if (!row) {
    emit('row-click', ...args)
    return
  }

  const clickedId = row[props.itemValue]

  const hasValidId =
    clickedId !== null &&
    clickedId !== undefined &&
    clickedId !== ''

  cancelScroll()

  if (hasValidId && props.selectionKey) {
    const currentSelectedId = store.getSelectedRowId(
      props.selectionKey
    )

    if (
      String(currentSelectedId ?? '') !== String(clickedId)
    ) {
      isSelfRowClick = true

      store.selectTableRow(
        props.selectionKey,
        clickedId
      )
    }
  }

  emit('row-click', ...args)

  nextTick(() => {
    isSelfRowClick = false
  })
}

// =====================================================
// VISIBLE COUNT
// =====================================================

function handleVisibleCount(count) {
  emit('update:visible-count', count)
}
</script>

<template>
  <TablePanel
    v-model:search="searchModel"
    :title="title"
    :subtitle="subtitle"
    :tableName="scheme.sheetName"
    :record-count="recordCount"
    :disable-delete="disableDelete"
    :active-filter-count="activeFilterCount"
    @add="emit('add')"
    @delete="emit('delete')"
    @refresh="emit('refresh')"
    @clear-filters="handleClearFilters"
  >
    <DataTable
      ref="dataTableRef"
      v-bind="$attrs"
      :items="items"
      :scheme="scheme"
      :main-column="mainColumn"
      :search="search"
      :page="currentPage"
      :items-per-page="currentItemsPerPage"
      :loading="loading"
      :loading-text="loadingText"
      :item-value="itemValue"
      :selected-id="selectedId"
      :density="density"
      @update:page="handleUpdatePage"
      @update:items-per-page="handleUpdateItemsPerPage"
      @update:active-filter-count="activeFilterCount = $event"
      @row-click="handleRowClick"
      @update:visible-count="handleVisibleCount"
    >
      <template #loading>
        <slot name="loading">
          <v-skeleton-loader type="table-row@5" />
        </slot>
      </template>

      <template #no-data>
        <slot name="no-data">
          <div class="text-center pa-6">
            <v-icon size="32" color="grey">
              mdi-database-outline
            </v-icon>

            <div class="text-body-2 mt-2">
              {{ errorMessage }}
            </div>

            <v-btn
              v-if="error"
              size="small"
              color="primary"
              variant="text"
              class="mt-2"
              :loading="loading"
              :disabled="loading"
              @click="emit('retry')"
            >
              {{ retryText }}
            </v-btn>
          </div>
        </slot>
      </template>

      <template v-for="slotName in forwardedSlotNames" :key="slotName" #[slotName]="slotProps">
        <slot :name="slotName" v-bind="slotProps || {}" />
      </template>
    </DataTable>
  </TablePanel>

  <v-snackbar v-model="snackbar" :color="snackbarColor" location="bottom right" :timeout="4000">
    {{ snackbarMessage }}

    <template #actions>
      <v-btn variant="text" @click="closeNotification">
        Tutup
      </v-btn>
    </template>
  </v-snackbar>
</template>