// File Name: ./stores/appStore.js

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  shipments_data
} from '../components/table/table_templates/Table_Shipment/data_shipment.js'

import {
  RSR_data
} from '../components/table/table_templates/Table_RSR/Data_RSR.js'

import {
  PL_data
} from '../components/table/table_templates/Table_PL/Data_PL.js'

export const useAppStore = defineStore('appStore', () => {

  // =====================================================
  // SHARED DATA SOURCE
  // =====================================================

  const shipments = shipments_data
  const RSR = RSR_data
  const PL = PL_data

  // =====================================================
  // GENERIC TABLE SELECTION
  // =====================================================

  const selectedRows = ref({})

  function selectTableRow(tableId, id) {
    if (!tableId) return

    const next = { ...selectedRows.value }

    if (id === null || id === undefined || id === '') {
      delete next[tableId]
    } else {
      next[tableId] = id
    }

    // Jika parent Shipment berganti, bersihkan selection anak RSR & PL
    if (tableId === 'Tb_Shipments') {
      const prevShipmentId = selectedRows.value['Tb_Shipments'] ?? null
      const nextShipmentId = next['Tb_Shipments'] ?? null

      if (String(prevShipmentId ?? '') !== String(nextShipmentId ?? '')) {
        delete next['Tb_RSR']
        delete next['Tb_PL']
      }
    }

    // Jika parent RSR berganti, bersihkan selection anak PL
    if (tableId === 'Tb_RSR') {
      const prevRsrId = selectedRows.value['Tb_RSR'] ?? null
      const nextRsrId = next['Tb_RSR'] ?? null

      if (String(prevRsrId ?? '') !== String(nextRsrId ?? '')) {
        delete next['Tb_PL']
      }
    }

    selectedRows.value = next
  }

  function getSelectedRowId(tableId) {
    return selectedRows.value[tableId] ?? null
  }

  function getSelectedRow(tableId, rows, itemValue = 'id') {
    const selectedId = getSelectedRowId(tableId)

    if (selectedId == null) return null

    return (
      (rows ?? []).find(
        row => String(row?.[itemValue]) === String(selectedId)
      ) ?? null
    )
  }

  // =====================================================
  // GENERIC FOREIGN KEY FILTER
  // =====================================================

  function filterRowsByForeignKeys(rows, fields = []) {
    if (!Array.isArray(rows)) return []

    const relations = (fields ?? [])
      .filter(field => typeof field?.foreignKey === 'string' && field.foreignKey.trim())
      .map(field => {
        const [parentTableId, parentField] = field.foreignKey
          .split('.')
          .map(value => value.trim())

        return {
          childField: field.fieldID,
          parentTableId,
          parentField
        }
      })
      .filter(relation =>
        relation.childField &&
        relation.parentTableId &&
        relation.parentField
      )

    if (relations.length === 0) return rows

    const activeRelations = relations.map(relation => ({
      ...relation,
      selectedId: getSelectedRowId(relation.parentTableId)
    }))

    if (
      activeRelations.some(
        relation =>
          relation.selectedId === null ||
          relation.selectedId === undefined ||
          relation.selectedId === ''
      )
    ) {
      return []
    }

    return rows.filter(row =>
      activeRelations.every(relation =>
        String(row?.[relation.childField] ?? '') ===
        String(relation.selectedId)
      )
    )
  }

  // =====================================================
  // SHIPMENT SELECTION COMPATIBILITY
  // =====================================================

  const selectedShipmentId = computed({
    get() {
      return getSelectedRowId('Tb_Shipments')
    },

    set(value) {
      selectTableRow('Tb_Shipments', value)
    }
  })

  const selectedShipment = computed(() =>
    getSelectedRow(
      'Tb_Shipments',
      shipments.value
    )
  )

  // =====================================================
  // SHIPMENT ACTIONS
  // =====================================================

  function updateShipment(updatedRow) {
    const index = shipments.value.findIndex(
      item => String(item.id) === String(updatedRow.id)
    )

    if (index !== -1) {
      shipments.value[index] = {
        ...shipments.value[index],
        ...updatedRow
      }
    }
  }

  function addShipment(newRow) {
    if (!newRow?.id) {
      console.error('addShipment: Shipment ID wajib diisi')
      return
    }

    shipments.value.push(newRow)
    selectTableRow('Tb_Shipments', newRow.id)
  }

  function deleteShipment(id) {
    const targetId = String(id ?? '')

    shipments.value = shipments.value.filter(
      item => String(item.id) !== targetId
    )

    if (String(selectedShipmentId.value) === targetId) {
      selectTableRow(
        'Tb_Shipments',
        shipments.value[0]?.id ?? null
      )
    }
  }

  // =====================================================
  // RSR ACTIONS
  // =====================================================

  function addRsrRecord(newRecord) {
    if (!newRecord?.id) {
      console.error('addRsrRecord: RSR ID wajib diisi')
      return
    }

    const exists = RSR.value.some(
      item => String(item.id) === String(newRecord.id)
    )

    if (exists) {
      console.warn('addRsrRecord: RSR sudah tersedia', newRecord.id)
      return
    }

    RSR.value.push(newRecord)
  }

  function deleteRsrRecord(id) {
    const targetId = String(id ?? '')

    const index = RSR.value.findIndex(
      item => String(item.id) === targetId
    )

    if (index === -1) return

    RSR.value.splice(index, 1)

    if (
      String(getSelectedRowId('Tb_RSR') ?? '') === targetId
    ) {
      selectTableRow('Tb_RSR', null)
    }
  }

  function updateRsrRecord(updatedRecord) {
    if (!updatedRecord?.id) return

    const index = RSR.value.findIndex(
      item => String(item.id) === String(updatedRecord.id)
    )

    if (index === -1) return

    RSR.value[index] = {
      ...RSR.value[index],
      ...updatedRecord
    }
  }

  // =====================================================
  // PL (PACKING LIST) ACTIONS
  // =====================================================

  function addPLRecord(newRecord) {
    if (!newRecord?.id) {
      console.error('addPLRecord: PL ID wajib diisi')
      return
    }

    const exists = PL.value.some(
      item => String(item.id) === String(newRecord.id)
    )

    if (exists) {
      console.warn('addPLRecord: PL sudah tersedia', newRecord.id)
      return
    }

    PL.value.push(newRecord)
  }

  function deletePLRecord(id) {
    const targetId = String(id ?? '')

    const index = PL.value.findIndex(
      item => String(item.id) === targetId
    )

    if (index === -1) return

    PL.value.splice(index, 1)

    if (
      String(getSelectedRowId('Tb_PL') ?? '') === targetId
    ) {
      selectTableRow('Tb_PL', null)
    }
  }

  function updatePLRecord(updatedRecord) {
    if (!updatedRecord?.id) return

    const index = PL.value.findIndex(
      item => String(item.id) === String(updatedRecord.id)
    )

    if (index === -1) return

    PL.value[index] = {
      ...PL.value[index],
      ...updatedRecord
    }
  }

  // =====================================================
  // SHIPMENT FETCH STATE
  // =====================================================

  const shipmentsFetched = ref(false)
  const lastShipmentFetchAt = ref(null)

  function markShipmentsFetched() {
    shipmentsFetched.value = true
    lastShipmentFetchAt.value = Date.now()
  }

  // =====================================================
  // PROJECT RESET
  // =====================================================

  function resetProjectState() {
    selectedRows.value = {}
    shipmentsFetched.value = false
    lastShipmentFetchAt.value = null
    focusShipmentNonce.value = 0
  }

  // =====================================================
  // GENERIC DROPDOWN OPTIONS
  // =====================================================

  const dropdownTableRegistry = {
    Tb_Shipments: shipments,
    Tb_RSR: RSR,
    Tb_PL: PL
  }

  function getDropdownOptions(dropdownSource) {
    if (Array.isArray(dropdownSource)) {
      return [...new Set(
        dropdownSource
          .map(v => String(v ?? '').trim())
          .filter(Boolean)
      )]
    }

    if (typeof dropdownSource !== 'string' || !dropdownSource.trim()) {
      return []
    }

    const dotIndex = dropdownSource.indexOf('.')
    if (dotIndex === -1) return []

    const tableId = dropdownSource.slice(0, dotIndex).trim()
    const fieldKey = dropdownSource.slice(dotIndex + 1).trim()

    const sourceRef = dropdownTableRegistry[tableId]
    const rows = sourceRef?.value

    if (!Array.isArray(rows) || !fieldKey) return []

    const seen = new Set()
    const options = []

    for (const row of rows) {
      const rawVal = row?.[fieldKey]
      if (rawVal === null || rawVal === undefined) continue

      const strVal = String(rawVal).trim()
      if (!strVal || seen.has(strVal)) continue

      seen.add(strVal)
      options.push(strVal)
    }

    return options
  }

  // =====================================================
  // FOCUS SHIPMENT ROW
  // =====================================================

  const focusShipmentNonce = ref(0)

  function requestFocusActiveShipment() {
    if (!selectedShipment.value) return
    focusShipmentNonce.value = Date.now()
  }

  // =====================================================
  // RETURN
  // =====================================================

  return {
    // Data
    shipments,
    RSR,
    PL,

    // Generic selection
    selectedRows,
    selectTableRow,
    getSelectedRowId,
    getSelectedRow,

    // Generic foreign key
    filterRowsByForeignKeys,

    // DropdownOptions
    getDropdownOptions,

    // Shipment compatibility
    selectedShipmentId,
    selectedShipment,

    // Shipment actions
    updateShipment,
    addShipment,
    deleteShipment,

    // RSR actions
    addRsrRecord,
    updateRsrRecord,
    deleteRsrRecord,

    // PL actions
    addPLRecord,
    updatePLRecord,
    deletePLRecord,

    // Fetch state
    shipmentsFetched,
    lastShipmentFetchAt,
    markShipmentsFetched,

    // Focus shipment row
    focusShipmentNonce,
    requestFocusActiveShipment,

    resetProjectState
  }
})