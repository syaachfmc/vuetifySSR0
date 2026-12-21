<!-- File Name : ./tabs/Tab01X.vue -->


<script setup>
import { computed, watch, ref } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import { activeProjectID } from '../config/projectConfig.js'
import { updateData } from '../dataSource/dataFactory.js'
import TabHeader from '../components/layout/TabHeader.vue'
import FormContainer from '../components/form/FormContainer.vue'

import {
  shipments_scheme,
  shipments_sheetConfig,
  shipments_fetchData
} from '../components/table/table_templates/Table_Shipment/Data_Shipment.js'

import {
  getFormulatedFieldIds,
  stripFormulatedFields
} from '../utils/schemeHelpers.js'

// =====================================================
// STORE
// =====================================================

const store = useAppStore()

const formData = ref({})
const originalFormData = ref({})
const isSaving = ref(false)

// =====================================================
// DIRTY STATE
// =====================================================

// Membandingkan data form dengan data awal.
const isFormDirty = computed(() => {
  return JSON.stringify(formData.value) !==
         JSON.stringify(originalFormData.value)
})

// =====================================================
// FORMULATED FIELDS
// =====================================================

const formulatedFieldIds = computed(() =>
  getFormulatedFieldIds(shipments_scheme.fields)
)

// =====================================================
// WATCH SELECTED SHIPMENT
// =====================================================

watch(
  () => store.selectedShipment,
  (row) => {
    if (row) {
      formData.value = { ...row }
      originalFormData.value = { ...row }
    } else {
      formData.value = {}
      originalFormData.value = {}
    }
  },
  { immediate: true }
)

// =====================================================
// SHIPMENT TAB GRID CONFIGURATION
// =====================================================

// ----------- Layout Array
const tab_shipmentLayout = [
['ShipmentNo', '', 'MasterRef', 'CombinedShipmentCode'],
['ShipmentDescription', '', 'SIDate', 'ShipmentType'],
['', 'PONo', '', 'POAddendum'],
['', '', 'ShipmentArrangedBy', ''],
['Files', 'PONo', '', ''],
['ForwardersAgentPhone', 'DeliveryTermCountryName', 'ShipmentMode', 'PortofLoading']
]


// =====================================================
// SELECTED SHIPMENT
// =====================================================

const selectedShipment = computed(() => store.selectedShipment)

// =====================================================
// HANDLER FUNCTIONS
// =====================================================

async function handleSaveForm() {
  const rowId = formData.value?.id

  if (!rowId || isSaving.value || !isFormDirty.value) return

  isSaving.value = true

  try {
    const cleanPayload = stripFormulatedFields(
      formData.value,
      shipments_scheme.fields
    )

    await updateData({
      GsheetID: shipments_sheetConfig.GsheetID,
      sheetName: shipments_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: rowId,
      idColumn: 'id',
      skipColumns: formulatedFieldIds.value,
      data: cleanPayload
    })

    store.updateShipment({
      ...(store.selectedShipment || {}),
      ...cleanPayload,
      id: rowId
    })

    // Refresh dari Sheet agar ARRAYFORMULA ikut sinkron.
    await shipments_fetchData({
      ProjectID: activeProjectID.value,
      silent: false,
      activityLabel: 'Sync formula setelah Apply Changes'
    })

    // Update baseline setelah save berhasil.
    originalFormData.value = { ...formData.value }

  } catch (error) {
    console.error('Failed to update shipment:', error)
  } finally {
    isSaving.value = false
  }
}

function handleResetForm() {
  formData.value = { ...originalFormData.value }
}
</script>

<template>
  <div class="tab-shipment">

    <!-- Tab Header -->
    <TabHeader
      title="Shipment & Packing List Management"
      icon="mdi-ferry"
      :badge-text="`Selected Shipment: ${store.selectedShipment?.['ShipmentNo'] ?? 'None'}`"
    />

    <!-- Shipment Form -->
    <FormContainer
      v-if="selectedShipment"
      v-model="formData"
      :title="`Edited Shipment: ${store.selectedShipment?.['ShipmentNo'] ?? 'None'}`"
      :fields="shipments_scheme.fields"
      :layout="tab_shipmentLayout"
      :disabled="false"
      :saving="isSaving"
      :show-header="isFormDirty"
      :show-actions="isFormDirty"
      @save="handleSaveForm"
      @revert="handleResetForm"
    />

    <!-- Empty State -->
    <div v-else class="empty-state">
      <span>
        No shipment selected. Please select a shipment from the list.
      </span>
    </div>

  </div>
</template>

<style scoped>
.tab-shipment {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: auto;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  color: #888;
}
</style>
