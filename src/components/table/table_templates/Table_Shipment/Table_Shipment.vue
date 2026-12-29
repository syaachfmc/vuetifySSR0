<!-- File Name: ./components/table/table_templates/Table_Shipment/Table_Shipment.vue -->

<script setup>
import { computed, nextTick, ref, watch } from 'vue'

import GenericTable from '../../table_maker/GenericTable.vue'
import StatusCell from '../../table_maker/TableStatusCell.vue'
import AddDialog from '../../../dialogs/AddDialog.vue'
import ConfirmDeleteDialog from '../../../dialogs/ConfirmDeleteDialog.vue'

import { useAppStore } from '../../../../stores/appStore.js'
import { activeProjectID } from '../../../../config/projectConfig.js'

import {
  postData,
  deleteData
} from '../../../../dataSource/dataFactory.js'

import {
  shipments_sheetConfig,
  shipments_loading,
  shipments_error,
  shipments_fetchData,
  shipments_tableConfig,
  shipments_scheme
} from './Data_Shipment.js'

import { generateUniqueId } from '../../../../utils/idGenerator.js'
import { createRecordFromScheme } from '../../../../utils/recordGenerator.js'

const store = useAppStore()
const genericTableRef = ref(null)

const emit = defineEmits([
  'delete',
  'row-click'
])

const searchText = ref('')
const visibleRecordCount = ref(0)

// =====================================================
// TABLE ID
// =====================================================

const tableId = shipments_scheme.tableId

// =====================================================
// NOTIFICATION HELPERS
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

function notifyInfo(message) {
  genericTableRef.value?.showNotification(
    message,
    'info'
  )
}

// =====================================================
// FOCUS ACTIVE SHIPMENT ROW
// =====================================================

async function focusActiveShipmentRow() {
  const targetId = store.selectedShipmentId
  if (targetId == null) return

  await nextTick()

  await genericTableRef.value?.goToRow?.(
    targetId,
    {
      items: store.shipments,
      itemValue: shipments_tableConfig.itemValue,
      duration: 300
    }
  )
}

watch(
  () => store.focusShipmentNonce,
  (nonce) => {
    if (!nonce) return
    focusActiveShipmentRow()
  }
)

// =====================================================
// ADD SHIPMENT HANDLER
// =====================================================

const isAddDialogOpen = ref(false)
const isSavingShipment = ref(false)

const shipmentNoField = computed(() =>
  shipments_scheme.fields.find(f => f.fieldID === 'ShipmentNo') || null
)

const shipmentNoOptions = computed(() => {
  const field = shipmentNoField.value
  if (!field) return []
  return Array.isArray(field.dropdownOptions) && field.dropdownOptions.length > 0
    ? field.dropdownOptions
    : store.getDropdownOptions(field.dropdownSource)
})

const existingShipmentNos = computed(() =>
  (store.shipments ?? [])
    .map(row => row?.ShipmentNo)
    .filter(Boolean)
)

function handleOpenAddDialog() {
  isAddDialogOpen.value = true
}

// =====================================================
// CREATE SHIPMENT PAYLOAD
// =====================================================

function createShipmentPayload(shipmentNo) {
  const id = generateUniqueId({
    prefix: 'SHP',
    existingIds: (store.shipments ?? []).map(row => row?.id),
    length: 8
  })

  return createRecordFromScheme(
    shipments_scheme.fields,
    {
      id,
      ProjectID: activeProjectID.value,
      ShipmentNo: shipmentNo
    }
  )
}

// =====================================================
// SAVE SHIPMENT
// =====================================================

async function handleAddShipment({ ShipmentNo }) {
  const cleanShipmentNo = String(ShipmentNo ?? '').trim()
  if (!cleanShipmentNo) return

  isSavingShipment.value = true

  try {
    const newRecord = createShipmentPayload(
      cleanShipmentNo
    )

    await postData({
      GsheetID: shipments_sheetConfig.GsheetID,
      sheetName: shipments_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      data: newRecord
    })

    store.addShipment(newRecord)

    isAddDialogOpen.value = false

    await nextTick()

    await genericTableRef.value?.goToRow?.(
      newRecord.id,
      {
        items: store.shipments,
        itemValue: shipments_tableConfig.itemValue,
        duration: 300
      }
    )

    notifySuccess(
      `Shipment "${cleanShipmentNo}" berhasil ditambahkan ke Sheet.`
    )
  } catch (error) {
    console.error('Failed to add shipment:', error)

    notifyError(
      `Gagal menambah shipment: ${error.message || 'Unknown error'}`
    )
  } finally {
    isSavingShipment.value = false
  }
}

// =====================================================
// DELETE SELECTED SHIPMENT HANDLER
// =====================================================

const isDeleteDialogOpen = ref(false)
const isDeletingShipment = ref(false)

const deleteTargetLabel = computed(() => {
  const row = store.selectedShipment

  if (!row) return ''

  return row.ShipmentNo
    ? `${row.ShipmentNo} (${row.id})`
    : String(row.id)
})

function handleOpenDeleteDialog() {
  if (
    !store.selectedShipment ||
    !store.selectedShipment.id
  ) {
    notifyError('Pilih baris shipment terlebih dahulu.')
    return
  }

  isDeleteDialogOpen.value = true
}

async function handleConfirmDeleteShipment() {
  const targetRow = store.selectedShipment
  const targetId = targetRow?.id

  if (!targetId) {
    isDeleteDialogOpen.value = false
    return
  }

  isDeletingShipment.value = true

  try {
    await deleteData({
      GsheetID: shipments_sheetConfig.GsheetID,
      sheetName: shipments_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: targetId,
      idColumn: shipments_tableConfig.itemValue
    })

    store.deleteShipment(targetId)

    isDeleteDialogOpen.value = false

    emit('delete', targetRow)

    notifySuccess(
      `Shipment "${deleteTargetLabel.value || targetId}" berhasil dihapus dari Sheet.`
    )
  } catch (error) {
    console.error('Failed to delete shipment:', error)

    notifyError(
      `Gagal menghapus shipment: ${error.message || 'Unknown error'}`
    )
  } finally {
    isDeletingShipment.value = false
  }
}

// =====================================================
// TABLE EVENTS & REFRESH
// =====================================================

function handleRowClick(event, payload) {
  emit('row-click', event, payload)
}

async function handleRefreshShipment() {
  try {
    notifyInfo(
      'Refreshing ' + shipments_sheetConfig.sheetName + '...'
    )

    await shipments_fetchData()

    notifySuccess(
      shipments_sheetConfig.sheetName + ' berhasil diperbarui.'
    )
  } catch (error) {
    console.error('Failed to refresh shipments:', error)

    notifyError(
      `Gagal memperbarui ${shipments_sheetConfig.sheetName}: ${error.message}`
    )
  }
}

// =====================================================
// EXPOSE METHODS
// =====================================================

defineExpose({
  openAddDialog: handleOpenAddDialog,
  openDeleteDialog: handleOpenDeleteDialog,
  focusActiveRow: focusActiveShipmentRow,
  goToRow: (...args) =>
    genericTableRef.value?.goToRow?.(...args),
  cancelScroll: () =>
    genericTableRef.value?.cancelScroll?.()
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
      :empty-text="'Tidak ada ' + shipments_sheetConfig.sheetName"
      retry-text="Coba Lagi"
      :title="shipments_tableConfig.title"
      :subtitle="shipments_tableConfig.subtitle"
      :record-count="visibleRecordCount"
      :disable-delete="store.selectedShipmentId == null || isDeletingShipment"
      :item-value="shipments_tableConfig.itemValue"
      :selection-key="tableId"
      :selected-id="store.selectedShipmentId"
      :density="shipments_tableConfig.density"
      :item-height="36"
      height="100%"
      fixed-header
      hover
      hide-default-footer
      :items-per-page="50"
      @update:visible-count="visibleRecordCount = $event"
      @row-click="handleRowClick"
      @add="handleOpenAddDialog"
      @delete="handleOpenDeleteDialog"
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

    <!-- ADD DIALOG -->
    <AddDialog
      v-model="isAddDialogOpen"
      title="Add New Shipment"
      icon="mdi-ferry"
      field-key="ShipmentNo"
      field-label="Shipment No"
      placeholder="Contoh: SHP-2026-001"
      :field="shipmentNoField"
      :dropdown-options="shipmentNoOptions"
      :existing-values="existingShipmentNos"
      required-message="Nomor shipment wajib diisi"
      duplicate-message="Nomor shipment sudah ada di project ini"
      :project-id="activeProjectID"
      :loading="isSavingShipment"
      @submit="handleAddShipment"
    />

    <!-- DELETE SHIPMENT DIALOG -->
    <ConfirmDeleteDialog
      v-model="isDeleteDialogOpen"
      title="Hapus Shipment"
      :item-label="deleteTargetLabel"
      :project-id="activeProjectID"
      :loading="isDeletingShipment"
      @confirm="handleConfirmDeleteShipment"
    />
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