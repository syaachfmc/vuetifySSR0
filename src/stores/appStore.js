// File Name: ./stores/appStore.js

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  shipments_data
} from '../components/table/table_templates/Table_Shipment/Data_Shipment.js'

import {
  RSR_data
} from '../components/table/table_templates/Table_RSR/Data_RSR.js'

export const useAppStore = defineStore('appStore', () => {

  // =====================================================
  // SHARED DATA SOURCE
  // =====================================================

  const shipments = shipments_data
  const RSR = RSR_data

  const cargoItems = ref([
    {
      id: 'PKG-101',
      shipmentId: 'SHP-001',
      packageNo: 'BOX-01',
      description: 'H-Beam Steel Column',
      grossWeight: 14500,
      cbm: 22.5
    },
    {
      id: 'PKG-102',
      shipmentId: 'SHP-001',
      packageNo: 'BOX-02',
      description: 'Anchor Bolts & Plates',
      grossWeight: 4200,
      cbm: 5.1
    },
    {
      id: 'PKG-103',
      shipmentId: 'SHP-002',
      packageNo: 'CRATE-01',
      description: 'PLC Control Cabinet',
      grossWeight: 1850,
      cbm: 4.8
    },
    {
      id: 'PKG-104',
      shipmentId: 'SHP-003',
      packageNo: 'CASE-01',
      description: 'DN400 Gate Valve',
      grossWeight: 3100,
      cbm: 3.9
    }
  ])

  // Legacy data, dipertahankan untuk kompatibilitas.
  const rsrRecords = ref([
    {
      rsrNo: 'RSR-LMB-001',
      shipmentId: 'SHP-001',
      project: 'Lombok CFSPP FTP-2',
      discipline: 'Civil & Steel',
      pic: 'Syarif Achmad',
      clearanceStatus: 'PIB Drafted'
    },
    {
      rsrNo: 'RSR-LMB-002',
      shipmentId: 'SHP-001',
      project: 'Lombok CFSPP FTP-2',
      discipline: 'Mechanical',
      pic: 'Hertiana W.',
      clearanceStatus: 'Masterlist Approved'
    },
    {
      rsrNo: 'RSR-BTG-014',
      shipmentId: 'SHP-002',
      project: 'PKT Soda Ash Pkg B',
      discipline: 'Instrument',
      pic: 'Reyner Riano',
      clearanceStatus: 'SPPB Issued'
    },
    {
      rsrNo: 'RSR-CKP-009',
      shipmentId: 'SHP-003',
      project: 'NPK PKC Cikampek',
      discipline: 'Piping',
      pic: 'Syarif Achmad',
      clearanceStatus: 'Completed'
    }
  ])

  const vendors = ref([
    {
      code: 'VND-01',
      name: 'PT Baja Nusantara',
      country: 'Indonesia',
      category: 'Structural Steel',
      rating: 'A',
      active: true
    },
    {
      code: 'VND-02',
      name: 'Siemens Energy',
      country: 'Germany',
      category: 'Automation & Electrical',
      rating: 'A+',
      active: true
    },
    {
      code: 'VND-03',
      name: 'Mitsubishi Heavy Ind',
      country: 'Japan',
      category: 'Rotating & Valves',
      rating: 'A',
      active: true
    }
  ])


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

    // Jika parent Shipment berganti, bersihkan selection anak RSR
    // agar form/detail tidak menampilkan record lama.
    if (tableId === 'Tb_Shipments') {
      const prevShipmentId = selectedRows.value['Tb_Shipments'] ?? null
      const nextShipmentId = next['Tb_Shipments'] ?? null

      if (String(prevShipmentId ?? '') !== String(nextShipmentId ?? '')) {
        delete next['Tb_RSR']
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

  function selectShipment(id) {
    selectTableRow('Tb_Shipments', id)
  }


  // =====================================================
  // RSR SELECTION COMPATIBILITY
  // =====================================================

  const selectedRSRId = computed({
    get() {
      return getSelectedRowId('Tb_RSR')
    },

    set(value) {
      selectTableRow('Tb_RSR', value)
    }
  })

  const selectedRSR = computed(() =>
    getSelectedRow(
      'Tb_RSR',
      RSR.value
    )
  )

  function selectRSR(id) {
    selectTableRow('Tb_RSR', id)
  }


  // =====================================================
  // GENERIC FOREIGN KEY COMPUTED DATA
  // =====================================================

  const filteredCargoByShipment = computed(() => {
    const targetId = selectedShipmentId.value

    if (targetId == null || targetId === '') return []

    return cargoItems.value.filter(
      item => String(item.shipmentId) === String(targetId)
    )
  })

  // Legacy filter dipertahankan.
  const filteredRsrByShipment = computed(() => {
    const targetId = selectedShipmentId.value

    if (targetId == null || targetId === '') return []

    return rsrRecords.value.filter(
      item => String(item.shipmentId) === String(targetId)
    )
  })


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
  // CARGO ACTIONS
  // =====================================================

  function addCargoItem(item) {
    cargoItems.value.push(item)
  }


  // =====================================================
  // PROJECT RESET
  // =====================================================

  function resetProjectState() {
    selectedRows.value = {}
    shipmentsFetched.value = false
    lastShipmentFetchAt.value = null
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

  function resetShipmentsFetchState() {
    shipmentsFetched.value = false
    lastShipmentFetchAt.value = null
  }


  // =====================================================
  // RETURN
  // =====================================================

  return {
    // Data
    shipments,
    RSR,
    cargoItems,
    rsrRecords,
    vendors,

    // Generic selection
    selectedRows,
    selectTableRow,
    getSelectedRowId,
    getSelectedRow,

    // Generic foreign key
    filterRowsByForeignKeys,

    // Shipment compatibility
    selectedShipmentId,
    selectedShipment,
    selectShipment,

    // RSR compatibility
    selectedRSRId,
    selectedRSR,
    selectRSR,

    // Existing filters
    filteredCargoByShipment,
    filteredRsrByShipment,

    // Shipment actions
    updateShipment,
    addShipment,
    deleteShipment,
    addCargoItem,

    // RSR actions
    addRsrRecord,
    updateRsrRecord,
    deleteRsrRecord,

    // Fetch state
    shipmentsFetched,
    lastShipmentFetchAt,
    markShipmentsFetched,
    resetShipmentsFetchState,

    resetProjectState
  }
})