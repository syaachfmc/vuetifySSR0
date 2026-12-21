<!-- File Name: ./components/table/table_templates/Table_RSR/Table_RSR.vue -->

<script setup>
import { computed, nextTick, ref } from 'vue'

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
  RSR_sheetConfig,
  RSR_loading,
  RSR_error,
  RSR_fetchData,
  RSR_tableConfig,
  RSR_scheme
} from './Data_RSR.js'

import { generateUniqueId } from '../../../../utils/idGenerator.js'
import { createRecordFromScheme } from '../../../../utils/recordGenerator.js'


// =====================================================
// STORE
// =====================================================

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

const tableId = RSR_scheme.tableId


// =====================================================
// GENERIC FOREIGN KEY FILTER
// =====================================================

// Tidak ada hardcode ShipmentID di sini.
// Filter membaca metadata foreignKey dari RSR_scheme.fields.

const filteredRsr = computed(() =>
  store.filterRowsByForeignKeys(
    store.RSR,
    RSR_scheme.fields
  )
)


// =====================================================
// SELECTED RSR RECORD
// =====================================================

const selectedRsr = computed(() =>
  store.getSelectedRow(
    tableId,
    store.RSR,
    RSR_tableConfig.itemValue
  )
)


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
// ADD RSR HANDLER
// =====================================================

const isAddDialogOpen = ref(false)
const isSavingShipment = ref(false)

const existingShipmentNos = computed(() =>
  (store.RSR ?? [])
    .map(row => row?.RSRNo)
    .filter(Boolean)
)

function handleOpenAddDialog() {
  if (!store.selectedShipmentId) {
    notifyError('Pilih Shipment terlebih dahulu.')
    return
  }

  isAddDialogOpen.value = true
}


// =====================================================
// CREATE RSR PAYLOAD
// =====================================================

function createRsrPayload(rsrNo) {
  const id = generateUniqueId({
    prefix: 'RSR',
    existingIds: (store.RSR ?? []).map(row => row?.id),
    length: 8
  })

  return createRecordFromScheme(
    RSR_scheme.fields,
    {
      id,
      ProjectID: activeProjectID.value,

      // Foreign key berasal dari parent selection.
      ShipmentID: store.selectedShipmentId,

      RSRNo: rsrNo
    }
  )
}


// =====================================================
// SAVE RSR
// =====================================================

const existingRsrNos = computed(() =>
  (store.RSR ?? [])
    .map(row => row?.RSRNo)
    .filter(Boolean)
)

async function handleAddRsr({ RSRNo }) {
  const cleanRsrNo = String(RSRNo ?? '').trim()
  if (!cleanRsrNo) return

  if (!cleanRsrNo) return

  if (!store.selectedShipmentId) {
    notifyError('Pilih Shipment terlebih dahulu.')
    return
  }

  isSavingShipment.value = true

  try {
    const newRecord = createRsrPayload(cleanRsrNo)

    await postData({
      GsheetID: RSR_sheetConfig.GsheetID,
      sheetName: RSR_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      data: newRecord
    })

    store.addRsrRecord(newRecord)

    // Selection RSR terpisah dari selection Shipment.
    store.selectTableRow(tableId, newRecord.id)

    isAddDialogOpen.value = false

    await nextTick()

    await genericTableRef.value?.goToRow?.(
      newRecord.id,
      {
        items: filteredRsr.value,
        itemValue: RSR_tableConfig.itemValue,
        duration: 300
      }
    )

    notifySuccess(
      `RSR "${cleanRsrNo}" berhasil ditambahkan.`
    )

  } catch (error) {
    console.error('Failed to add RSR:', error)

    notifyError(
      `Gagal menambah RSR: ${error.message || 'Unknown error'}`
    )

  } finally {
    isSavingShipment.value = false
  }
}


// =====================================================
// DELETE SELECTED RSR HANDLER
// =====================================================

const isDeleteDialogOpen = ref(false)
const isDeletingShipment = ref(false)

const deleteTargetLabel = computed(() => {
  const row = selectedRsr.value

  if (!row) return ''

  return row.RSRNo
    ? `${row.RSRNo} (${row.id})`
    : String(row.id)
})

function handleOpenDeleteDialog() {
  if (!selectedRsr.value?.id) {
    notifyError('Pilih baris RSR terlebih dahulu.')
    return
  }

  isDeleteDialogOpen.value = true
}


async function handleConfirmDeleteShipment() {
  const targetRow = selectedRsr.value
  const targetId = targetRow?.id

  if (!targetId) {
    isDeleteDialogOpen.value = false
    return
  }

  isDeletingShipment.value = true

  try {
    await deleteData({
      GsheetID: RSR_sheetConfig.GsheetID,
      sheetName: RSR_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: targetId,
      idColumn: RSR_tableConfig.itemValue
    })

    store.deleteRsrRecord(targetId)

    isDeleteDialogOpen.value = false

    emit('delete', targetRow)

    notifySuccess(
      `RSR "${deleteTargetLabel.value || targetId}" berhasil dihapus.`
    )

  } catch (error) {
    console.error('Failed to delete RSR:', error)

    notifyError(
      `Gagal menghapus RSR: ${error.message || 'Unknown error'}`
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
      'Refreshing ' + RSR_sheetConfig.sheetName + '...'
    )

    await RSR_fetchData()

    notifySuccess(
      RSR_sheetConfig.sheetName + ' berhasil diperbarui.'
    )

  } catch (error) {
    console.error('Failed to refresh RSR:', error)

    notifyError(
      `Gagal memperbarui ${RSR_sheetConfig.sheetName}: ${error.message}`
    )
  }
}


// =====================================================
// EXPOSE METHODS
// =====================================================

defineExpose({
  openAddDialog: handleOpenAddDialog,

  openDeleteDialog: handleOpenDeleteDialog,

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

      :items="filteredRsr"
      :scheme="RSR_scheme.fields"

      :main-column="RSR_tableConfig.mainColumn"

      :loading="RSR_loading"
      :loading-text="RSR_tableConfig.loadingText"
      :error="RSR_error"

      :empty-text="'Tidak ada ' + RSR_sheetConfig.sheetName"
      retry-text="Coba Lagi"

      :title="RSR_tableConfig.title"
      :subtitle="RSR_tableConfig.subtitle"

      :record-count="visibleRecordCount"

      :disable-delete="
        !selectedRsr ||
        isDeletingShipment
      "

      :item-value="RSR_tableConfig.itemValue"

      :selection-key="tableId"
      :selected-id="store.getSelectedRowId(tableId)"

      :density="RSR_tableConfig.density"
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
          :colors="RSR_tableConfig.statusColors"
        />
      </template>

    </GenericTable>


    <!-- ADD   DIALOG -->

          <AddDialog
            v-model="isAddDialogOpen"
            title="Add New RSR"
            icon="mdi-file-document-plus-outline"
            field-key="RSRNo"
            field-label="RSR No"
            placeholder="Contoh: RSR-2026-001"
            :existing-values="existingRsrNos"
            required-message="Nomor RSR wajib diisi"
            duplicate-message="Nomor RSR sudah ada di project ini"
            :project-id="activeProjectID"
            :loading="isSavingShipment"
            @submit="handleAddRsr"
      />


    <!-- DELETE RSR DIALOG -->

    <ConfirmDeleteDialog
      v-model="isDeleteDialogOpen"
      title="Hapus RSR"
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