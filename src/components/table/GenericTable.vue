<!-- src\components\table\GenericTable.vue -->


<script setup>
import { computed, useSlots, ref, watch } from 'vue'

import TablePanel from './TablePanel.vue'
import DataTable from './DataTable.vue'
import { useTableNotification } from '../../composables/useTableNotification'
import { useAppStore } from '../../stores/appStore.js'
import { useTableNavigation } from '../../composables/useTableNavigation'


// =====================================================
// STORE
// =====================================================

const store = useAppStore()

const {
  snackbar,
  snackbarMessage,
  snackbarColor,
  showNotification,
  closeNotification
} = useTableNotification()

// =====================================================
// TABLE NAVIGATION
// =====================================================
const dataTableRef = ref(null)
const { goToRow } = useTableNavigation(dataTableRef)

// =====================================================
// GLOBAL ROW NAVIGATION
// =====================================================

// Setiap perubahan selectedShipmentId akan memicu
// navigasi pada setiap instance GenericTable.

watch(
  () => store.selectedShipmentId,

  async (selectedId) => {
    if (
      selectedId === null ||
      selectedId === undefined ||
      selectedId === ''
    ) {
      return
    }

    await goToRow(selectedId)
  },

  {
    flush: 'post'
  }
)


// =====================================================
// COMPONENT OPTIONS
// =====================================================

defineOptions({
  inheritAttrs: false
})

// =====================================================
// PROPS
// =====================================================

const props = defineProps({
  // Data
  items: {
    type: Array,
    default: () => []
  },

  // Search
  search: {
    type: String,
    default: ''
  },

  // Loading
  loading: {
    type: Boolean,
    default: false
  },

  loadingText: {
    type: String,
    default: 'Loading data...'
  },

  // Error / Empty State
  error: {
    type: [String, Boolean, Object],
    default: null
  },

  emptyText: {
    type: String,
    default: 'Tidak ada data'
  },

  retryText: {
    type: String,
    default: 'Coba Lagi'
  },

  // DataTable
  itemValue: {
    type: String,
    default: 'id'
  },

  selectedId: {
    type: [String, Number, null],
    default: null
  },

  density: {
    type: String,
    default: 'comfortable'
  },

  // TablePanel
  title: {
    type: String,
    default: ''
  },

  subtitle: {
    type: String,
    default: ''
  },

  recordCount: {
    type: Number,
    default: 0
  },

  disableDelete: {
    type: Boolean,
    default: true
  }
})

// =====================================================
// EMITS
// =====================================================

const emit = defineEmits([
  'update:search',
  'update:visible-count',
  'row-click',
  'add',
  'delete',
  'refresh',
  'retry'
])

// =====================================================
// EXPOSE NOTIFICATION API
// =====================================================

defineExpose({
  showNotification,
  closeNotification
})


// =====================================================
// SEARCH MODEL
// =====================================================

const searchModel = computed({
  get() {
    return props.search
  },

  set(value) {
    emit('update:search', value)
  }
})

// =====================================================
// ERROR MESSAGE
// =====================================================

const errorMessage = computed(() => {
  if (!props.error) return props.emptyText

  if (typeof props.error === 'string') {
    return props.error
  }

  return props.emptyText
})

// =====================================================
// SLOT HANDLING
// =====================================================

const slots = useSlots()

const forwardedSlotNames = computed(() => {
  return Object.keys(slots).filter(name => {
    return !['loading', 'no-data'].includes(name)
  })
})

// =====================================================
// EVENT HANDLERS
// =====================================================

function handleRowClick(...args) {

// Vuetify row-click:
// (event, { item, internalItem, value })

const rowEvent = args[1]

const row =
  rowEvent?.item?.raw ??
  rowEvent?.item ??
  rowEvent?.raw ??
  null

if (!row) return

// Update global selection
const selectedId = row[props.itemValue]

if (
  selectedId !== null &&
  selectedId !== undefined &&
  selectedId !== ''
) {
  store.selectedShipmentId = selectedId
}

// Forward original event
emit('row-click', ...args)
}

function handleVisibleCount(count) {
  emit('update:visible-count', count)
}
</script>

<template>
  <!-- ================================================= -->
  <!-- TABLE PANEL -->
  <!-- ================================================= -->

  <TablePanel
    v-model:search="searchModel"
    :title="title"
    :subtitle="subtitle"
    :record-count="recordCount"
    :disable-delete="disableDelete"
    @add="emit('add')"
    @delete="emit('delete')"
    @refresh="emit('refresh')"
  >

    <!-- =============================================== -->
    <!-- DATA TABLE -->
    <!-- =============================================== -->

    <DataTable
      ref="dataTableRef"
      v-bind="$attrs"
      :items="items"
      :search="search"
      :loading="loading"
      :loading-text="loadingText"
      :item-value="itemValue"
      :selected-id="selectedId"
      :density="density"
      @row-click="handleRowClick"
      @update:visible-count="handleVisibleCount"
    >

      <!-- ============================================= -->
      <!-- LOADING STATE -->
      <!-- ============================================= -->

      <template #loading>
        <slot name="loading">
          <v-skeleton-loader type="table-row@5" />
        </slot>
      </template>

      <!-- ============================================= -->
      <!-- EMPTY STATE -->
      <!-- ============================================= -->

      <template #no-data>
        <slot name="no-data">
          <div class="text-center pa-6">

            <v-icon
              size="32"
              color="grey"
            >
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

      <!-- ============================================= -->
      <!-- FORWARD CUSTOM SLOTS -->
      <!-- ============================================= -->

      <template
        v-for="slotName in forwardedSlotNames"
        :key="slotName"
        #[slotName]="slotProps"
      >
        <slot
          :name="slotName"
          v-bind="slotProps || {}"
        />
      </template>

    </DataTable>

  </TablePanel>

 

      <!-- ============================================= -->
    <!-- NOTIFICATION -->
    <!-- ============================================= -->

    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor"
      location="bottom right"
      :timeout="4000"
    >
      {{ snackbarMessage }}

      <template #actions>
        <v-btn
          variant="text"
          @click="closeNotification"
        >
          Tutup
        </v-btn>
      </template>
    </v-snackbar>

</template>
