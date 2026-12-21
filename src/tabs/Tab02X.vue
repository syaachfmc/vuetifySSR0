<!-- File Name : ./tabs/Tab02X.vue -->


<script setup>
import { computed, watch, ref } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import { activeProjectID } from '../config/projectConfig.js'
import { updateData } from '../dataSource/dataFactory.js'
import TabHeader from '../components/layout/TabHeader.vue'
import FormContainer from '../components/form/FormContainer.vue'

import Table_RSR from '../components/table/table_templates/Table_RSR/Table_RSR.vue'
import ResizableSplitter from '../components/layout/ResizableSplitter.vue'
import { useResizable } from '../composables/useResizable.js'


import {
  RSR_scheme,
  RSR_sheetConfig,
  RSR_fetchData
} from '../components/table/table_templates/Table_RSR/Data_RSR.js'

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
// RESIZABLE
// =====================================================

const {
  containerRef,
  isDragging,
  leftPaneStyle,
  rightPaneStyle,
  startResize,
  resetSplit
} = useResizable({
  initialLeftPercent: 45,
  minPercent: 20,
  maxPercent: 75
})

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
  getFormulatedFieldIds(RSR_scheme.fields)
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
      RSR_scheme.fields
    )

    await updateData({
      GsheetID: RSR_sheetConfig.GsheetID,
      sheetName: RSR_sheetConfig.sheetName,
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
    await RSR_fetchData({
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

    <div
      ref="containerRef"
      class="split-tables-row"
    >

      <!-- LEFT: SHIPMENT TABLE -->
      <div
        :style="leftPaneStyle"
        class="pane-wrapper"
      >
        <Table_RSR />
      </div>

      <!-- RESIZABLE SPLITTER -->
      <ResizableSplitter
        :is-dragging="isDragging"
        @start-resize="startResize"
        @reset-split="resetSplit"
      />

      <!-- RIGHT: SHIPMENT FORM -->
      <div
        :style="rightPaneStyle"
        class="pane-wrapper"
      >

        <TabHeader
          title="Shipment & Packing List Management"
          icon="mdi-ferry"
          :badge-text="`Selected Shipment: ${store.selectedShipment?.['ShipmentNo'] ?? 'None'}`"
        />

        <FormContainer
          v-if="selectedShipment"
          v-model="formData"
          :title="`Edited Shipment: ${store.selectedShipment?.['ShipmentNo'] ?? 'None'}`"
          :fields="RSR_scheme.fields"
          :layout="tab_shipmentLayout"
          :disabled="false"
          :saving="isSaving"
          :show-header="isFormDirty"
          :show-actions="isFormDirty"
          @save="handleSaveForm"
          @revert="handleResetForm"
        />

        <div v-else class="empty-state">
          No shipment selected. Please select a shipment from the list.
        </div>

      </div>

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

.tab-shipment {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.split-tables-row {
  display: flex;
  flex: 1 1 auto;
  flex-direction: row;
  min-height: 0;
  min-width: 0;
  width: 100%;
}

.pane-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

@media (max-width: 768px) {
  .split-tables-row {
    flex-direction: column;
    gap: 10px;
  }

  .pane-wrapper {
    width: 100% !important;
    flex: 1 1 auto !important;
  }
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  color: #888;
}
 
</style>
