<!-- File Name : ./components/table/table_templates/Table_Shipment/Table_Shipment.vue -->

<script setup>
import { ref } from 'vue'
import GenericTable from '../../table_maker/GenericTable.vue'
import StatusCell from '../../table_maker/TableStatusCell.vue'
import { useAppStore } from '../../../../stores/appStore.js'

import {
  shipments_loading,
  shipments_error,
  shipments_fetchData,
  shipments_tableConfig,
  shipments_scheme
} from './Data_Shipment.js'

const store = useAppStore()
const genericTableRef = ref(null)

const emit = defineEmits([
  'add',
  'delete',
  'row-click'
])

const searchText = ref('')
const visibleRecordCount = ref(0)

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

function handleRowClick(event, payload) {
  emit('row-click', event, payload)
}

async function handleRefreshShipment() {
  try {
    genericTableRef.value?.showNotification(
      'Refreshing data shipment...',
      'info'
    )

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

defineExpose({
  goToRow: (...args) => genericTableRef.value?.goToRow?.(...args),
  cancelScroll: () => genericTableRef.value?.cancelScroll?.()
})
</script>

<template>
  <div class="panel-workspace">
    <GenericTable
      ref="genericTableRef"
      v-model:search="searchText"
      :items="store.shipments"
      :scheme="shipments_scheme"
      :main-column="shipments_tableConfig.mainColumn"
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
      :item-height="36"
      height="100%"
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