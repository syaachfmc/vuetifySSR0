<!-- File Name: ./components/table/table_templates/Table_PL/Table_PL.vue -->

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
  PL_sheetConfig,
  PL_loading,
  PL_error,
  PL_fetchData,
  PL_tableConfig,
} from './Data_PL.js'

import { PL_scheme } from '../table_schemes'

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

const tableId = PL_scheme.tableId

const selectedRsrId = computed(() =>
  store.getSelectedRowId('Tb_RSR')
)

const filteredPL = computed(() =>
  store.filterRowsByForeignKeys(
    store.PL,
    PL_scheme.fields
  )
)

const selectedPL = computed(() =>
  store.getSelectedRow(
    tableId,
    store.PL,
    PL_tableConfig.itemValue
  )
)

function notifySuccess(message) {
  genericTableRef.value?.showNotification(message, 'success')
}

function notifyError(message) {
  genericTableRef.value?.showNotification(message, 'error')
}

function notifyInfo(message) {
  genericTableRef.value?.showNotification(message, 'info')
}

const isAddDialogOpen = ref(false)
const isSavingPL = ref(false)

const packingListNoField = computed(() =>
  PL_scheme.fields.find(f => f.fieldID === 'PackingListNo') || null
)

const packingListNoOptions = computed(() => {
  const field = packingListNoField.value
  if (!field) return []
  return Array.isArray(field.dropdownOptions) && field.dropdownOptions.length > 0
    ? field.dropdownOptions
    : store.getDropdownOptions(field.dropdownSource)
})

function handleOpenAddDialog() {
  if (!selectedRsrId.value) {
    notifyError('Pilih RSR terlebih dahulu.')
    return
  }

  isAddDialogOpen.value = true
}

function createPLPayload(packingListNo) {
  const id = generateUniqueId({
    prefix: 'PL',
    existingIds: (store.PL ?? []).map(row => row?.id),
    length: 8
  })

  return createRecordFromScheme(
    PL_scheme.fields,
    {
      id,
      ProjectID: activeProjectID.value,
      RSRID: selectedRsrId.value,
      PackingListNo: packingListNo
    }
  )
}

async function handleAddPL({ PackingListNo }) {
  const cleanPLNo = String(PackingListNo ?? '').trim()
  if (!cleanPLNo) return

  if (!selectedRsrId.value) {
    notifyError('Pilih RSR terlebih dahulu.')
    return
  }

  isSavingPL.value = true

  try {
    const newRecord = createPLPayload(cleanPLNo)

    await postData({
      GsheetID: PL_sheetConfig.GsheetID,
      sheetName: PL_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      data: newRecord
    })

    store.addPLRecord(newRecord)
    store.selectTableRow(tableId, newRecord.id)

    isAddDialogOpen.value = false

    await nextTick()

    await genericTableRef.value?.goToRow?.(
      newRecord.id,
      {
        items: filteredPL.value,
        itemValue: PL_tableConfig.itemValue,
        duration: 300
      }
    )

    notifySuccess(`Packing List "${cleanPLNo}" berhasil ditambahkan.`)
  } catch (error) {
    console.error('Failed to add PL:', error)
    notifyError(`Gagal menambah Packing List: ${error.message || 'Unknown error'}`)
  } finally {
    isSavingPL.value = false
  }
}

const isDeleteDialogOpen = ref(false)
const isDeletingPL = ref(false)

const deleteTargetLabel = computed(() => {
  const row = selectedPL.value
  if (!row) return ''
  return row.PackingListNo
    ? `${row.PackingListNo} (${row.id})`
    : String(row.id)
})

function handleOpenDeleteDialog() {
  if (!selectedPL.value?.id) {
    notifyError('Pilih baris Packing List terlebih dahulu.')
    return
  }

  isDeleteDialogOpen.value = true
}

async function handleConfirmDeletePL() {
  const targetRow = selectedPL.value
  const targetId = targetRow?.id

  if (!targetId) {
    isDeleteDialogOpen.value = false
    return
  }

  isDeletingPL.value = true

  try {
    await deleteData({
      GsheetID: PL_sheetConfig.GsheetID,
      sheetName: PL_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: targetId,
      idColumn: PL_tableConfig.itemValue
    })

    store.deletePLRecord(targetId)
    isDeleteDialogOpen.value = false

    emit('delete', targetRow)

    notifySuccess(`Packing List "${deleteTargetLabel.value || targetId}" berhasil dihapus.`)
  } catch (error) {
    console.error('Failed to delete PL:', error)
    notifyError(`Gagal menghapus Packing List: ${error.message || 'Unknown error'}`)
  } finally {
    isDeletingPL.value = false
  }
}

function handleRowClick(event, payload) {
  emit('row-click', event, payload)
}

async function handleRefreshPL() {
  try {
    notifyInfo('Refreshing ' + PL_sheetConfig.sheetName + '...')
    await PL_fetchData()
    notifySuccess(PL_sheetConfig.sheetName + ' berhasil diperbarui.')
  } catch (error) {
    console.error('Failed to refresh PL:', error)
    notifyError(
      `Gagal memperbarui ${PL_sheetConfig.sheetName}: ${error.message}`
    )
  }
}

defineExpose({
  openAddDialog: handleOpenAddDialog,
  openDeleteDialog: handleOpenDeleteDialog,
  goToRow: (...args) => genericTableRef.value?.goToRow?.(...args),
  cancelScroll: () => genericTableRef.value?.cancelScroll?.(),
  getFrozenColumnWidthPx: () => genericTableRef.value?.getFrozenColumnWidthPx?.() ?? null
})
</script>

<template>
  <div class="panel-workspace">
    <GenericTable
      ref="genericTableRef"
      v-model:search="searchText"
      :reset-search-on-items-change="true"
      :items="filteredPL"
      :scheme="PL_scheme"
      :main-column="PL_tableConfig.mainColumn"
      :loading="PL_loading"
      :loading-text="PL_tableConfig.loadingText"
      :error="PL_error"
      :empty-text="!selectedRsrId ? 'Pilih RSR terlebih dahulu untuk melihat Packing List' : 'Tidak ada ' + PL_sheetConfig.sheetName"
      retry-text="Coba Lagi"
      :title="PL_tableConfig.title"
      :subtitle="PL_tableConfig.subtitle"
      :record-count="visibleRecordCount"
      :disable-delete="!selectedPL || isDeletingPL"
      :item-value="PL_tableConfig.itemValue"
      :selection-key="tableId"
      :selected-id="store.getSelectedRowId(tableId)"
      :density="PL_tableConfig.density"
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
      @refresh="handleRefreshPL"
      @retry="handleRefreshPL"
    >
      <template #item.status="{ item }">
        <StatusCell
          :value="item.raw?.status"
          :colors="PL_tableConfig.statusColors"
        />
      </template>
    </GenericTable>

    <AddDialog
      v-model="isAddDialogOpen"
      title="Add New Packing List"
      icon="mdi-package-variant-plus"
      field-key="PackingListNo"
      field-label="Packing List No"
      placeholder="Contoh: PL-2026-001"
      :field="packingListNoField"
      :dropdown-options="packingListNoOptions"
      :allow-duplicate="true"
      required-message="Nomor Packing List wajib diisi"
      :project-id="activeProjectID"
      :loading="isSavingPL"
      @submit="handleAddPL"
    />

    <ConfirmDeleteDialog
      v-model="isDeleteDialogOpen"
      title="Hapus Packing List"
      :item-label="deleteTargetLabel"
      :project-id="activeProjectID"
      :loading="isDeletingPL"
      @confirm="handleConfirmDeletePL"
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