
<!-- File: src/components/table/Table_Shipment.vue -->

<script setup>
import { onMounted, ref, computed } from 'vue'

import GenericTable from './GenericTable.vue'
import { useAppStore } from '../../stores/appStore.js'
import StatusCell from './cells/StatusCell.vue'

import {
  shipments_loading,
  shipments_error,
  shipments_fetchData,
  shipments_tableConfig,
  shipments_scheme
} from '../../dataSource/data_shipment.js'


// =====================================================
// TABLE HEADERS
// =====================================================

const tableHeaders = computed(() =>
  shipments_scheme
    .filter(field => !field.tableHidden)
    .map(field => ({
      title: field.fieldTitle,
      key: field.fieldID
    }))
)


// =====================================================
// STORE
// =====================================================

const store = useAppStore()


// =====================================================
// COMPONENT REF
// =====================================================

const genericTableRef = ref(null)


// =====================================================
// EMITS
// =====================================================

const emit = defineEmits([
  'add',
  'delete'
])


// =====================================================
// LOCAL STATE
// =====================================================

const searchText = ref('')
const visibleRecordCount = ref(0)


// =====================================================
// NOTIFICATION
// =====================================================

function notifySuccess(message) {
  genericTableRef.value?.showNotification(
    message,
    'success'
  )
}

function notifyError(message) {
  genericTableRef.value?.showNotification(
    message,
    'error'
  )
}


// =====================================================
// FETCH INITIAL DATA
// =====================================================

onMounted(async () => {

  // Hindari fetch berulang jika data sudah tersedia
  if (store.shipments.length > 0) return

  try {

    await shipments_fetchData()

    notifySuccess(
      'Data shipment berhasil dimuat.'
    )

  } catch (error) {

    console.error(
      'Failed to load shipments:',
      error
    )

    notifyError(
      `Gagal memuat data shipment: ${error.message}`
    )

  }

})


// =====================================================
// ROW CLICK
// =====================================================

function handleRowClick(event, payload) {

  const row =
    payload?.item?.raw ??
    payload?.item ??
    payload

  if (row?.id) {
    store.selectShipment(row.id)
  }

}


// =====================================================
// REFRESH DATA
// =====================================================

async function handleRefreshShipment() {

  try {

    await shipments_fetchData()

    notifySuccess(
      'Data shipment berhasil diperbarui.'
    )

  } catch (error) {

    console.error(
      'Failed to refresh shipments:',
      error
    )

    notifyError(
      `Gagal memperbarui data shipment: ${error.message}`
    )

  }

}

</script>


<template>
  <div class="panel-workspace">

    <GenericTable
      ref="genericTableRef"

      v-model:search="searchText"

      :items="store.shipments"
      :headers="tableHeaders"

      :loading="shipments_loading"
      :loading-text="shipments_tableConfig.loadingText"

      :error="shipments_error"
      empty-text="Tidak ada data shipment"
      retry-text="Coba Lagi"

      :title="shipments_tableConfig.title"
      :subtitle="shipments_tableConfig.subtitle"

      :record-count="visibleRecordCount"

      :disable-delete="store.selectedShipmentId == null"

      :item-value="shipments_tableConfig.itemValue"
      :selected-id="store.selectedShipmentId"

      :density="shipments_tableConfig.density"

      fixed-header
      hover
      hide-default-footer
      :items-per-page="-1"

      @update:visible-count="visibleRecordCount = $event"

      @row-click="handleRowClick"

      @add="emit('add')"
      @delete="emit('delete')"

      @refresh="handleRefreshShipment"
      @retry="handleRefreshShipment"
    >

      <!-- ============================================= -->
      <!-- SHIPMENT STATUS CELL -->
      <!-- ============================================= -->

      <template #item.status="{ item }">
        <StatusCell
          :value="item.raw?.status"
          :colors="shipments_tableConfig.statusColors"
        />
      </template>

    </GenericTable>

  </div>
</template>


<style scoped>
.panel-workspace {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  min-width: 0;
  height: 100%;
}
</style>
