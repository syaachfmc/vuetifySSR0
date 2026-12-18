// File Name : ./stores/appStore.js

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// DATA SOURCE
import { shipments_data } from '../components/table/table_templates/Table_Shipment/Data_Shipment.js'

export const useAppStore = defineStore('appStore', () => {
  // Shipments data source
  const shipments = shipments_data
  const selectedShipmentId = ref(null)

  const selectedShipment = computed(() => {
    const targetId = selectedShipmentId.value
    if (targetId == null || targetId === '') return null

    return (
      shipments.value.find(
        item => String(item.id) === String(targetId)
      ) || null
    )
  })

  function resetProjectState() {
    selectedShipmentId.value = null
    shipmentsFetched.value = false
    lastShipmentFetchAt.value = null
  }

  // cargo items data source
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

  // RSR records data source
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

  // Vendors data source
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
  // CROSS-TAB SELECTION STATE
  // =====================================================

  const filteredCargoByShipment = computed(() => {
    const targetId = selectedShipmentId.value
    if (targetId == null || targetId === '') return []

    return cargoItems.value.filter(
      item => String(item.shipmentId) === String(targetId)
    )
  })

  const filteredRsrByShipment = computed(() => {
    const targetId = selectedShipmentId.value
    if (targetId == null || targetId === '') return []

    return rsrRecords.value.filter(
      item => String(item.shipmentId) === String(targetId)
    )
  })

  // =====================================================
  // ACTIONS
  // =====================================================

  function selectShipment(id) {
    if (id === null) {
      selectedShipmentId.value = null
      return
    }

    if (id === undefined || id === '') {
      return
    }

    if (String(selectedShipmentId.value) === String(id)) {
      return
    }

    selectedShipmentId.value = id
  }

  function updateShipment(updatedRow) {
    const index = shipments.value.findIndex(
      item => String(item.id) === String(updatedRow.id)
    )

    if (index !== -1) {
      shipments.value[index] = { ...updatedRow }
    }
  }

  function addShipment(newRow) {
    if (!newRow?.id) {
      console.error('addShipment: Shipment ID wajib diisi')
      return
    }

    shipments.value.push(newRow)
    selectedShipmentId.value = newRow.id
  }

  function deleteShipment(id) {
    const targetId = String(id ?? '')
    shipments.value = shipments.value.filter(
      item => String(item.id) !== targetId
    )

    if (String(selectedShipmentId.value) === targetId) {
      selectedShipmentId.value =
        shipments.value[0]?.id ?? null
    }
  }

  function addCargoItem(item) {
    cargoItems.value.push(item)
  }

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
    // Shared data
    shipments,
    cargoItems,
    rsrRecords,
    vendors,

    // Selection
    selectedShipmentId,
    selectedShipment,

    // Computed filters
    filteredCargoByShipment,
    filteredRsrByShipment,

    // Actions
    selectShipment,
    updateShipment,
    addShipment,
    deleteShipment,
    addCargoItem,

    // Fetch state
    shipmentsFetched,
    lastShipmentFetchAt,
    markShipmentsFetched,
    resetShipmentsFetchState,

    resetProjectState
  }
})