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
  shipments_scheme
} from '../components/table/table_templates/Table_Shipment/Data_Shipment.js'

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
// DIRTY STATE (RSR)
// =====================================================

const isFormDirty = computed(() => {
  return JSON.stringify(formData.value) !==
         JSON.stringify(originalFormData.value)
})

// =====================================================
// FORMULATED FIELDS (RSR)
// =====================================================

const formulatedFieldIds = computed(() =>
  getFormulatedFieldIds(RSR_scheme.fields)
)

// =====================================================
// SELECTED SHIPMENT & RSR
// =====================================================

const selectedShipment = computed(() => store.selectedShipment)
const selectedShipmentId = computed(() => store.selectedShipmentId)
const selectedRSR = computed(() => store.selectedRSR)

// Data lokal khusus preview Shipment (biar tidak mutasi store langsung)
const shipmentPreviewData = computed(() =>
  selectedShipment.value ? { ...selectedShipment.value } : {}
)

// Guard tambahan: kalau shipment berubah, pastikan state form RSR kosong
watch(
  selectedShipmentId,
  () => {
    formData.value = {}
    originalFormData.value = {}
  }
)

watch(
  selectedRSR,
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
// LAYOUT ARRAYS
// =====================================================

// Sebagian field Shipment (read-only reference)
const tab_shipmentLayout = [
  ['ShipmentNo', '', 'MasterRef', 'CombinedShipmentCode'],
  ['ShipmentDescription', '', 'SIDate', 'ShipmentType']
]

// Field RSR (editable)
const tab_Layout = [
  ['RSRNo', 'RSRDate', '', ''],
  ['RSRDescription', '', '', '']
]

// =====================================================
// HANDLER FUNCTIONS (RSR)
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

    store.updateRsrRecord({
      ...(store.selectedRSR || {}),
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
    console.error('Failed to update RSR:', error)
  } finally {
    isSaving.value = false
  }
}

function handleResetForm() {
  formData.value = { ...originalFormData.value }
}
</script>

<template>
  <div class="tab-rsr">

    <div
      ref="containerRef"
      class="split-tables-row"
    >

      <!-- LEFT: RSR TABLE -->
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

      <!-- RIGHT: SHIPMENT PREVIEW + RSR FORM -->
      <div
        :style="rightPaneStyle"
        class="pane-wrapper right-pane-scroll"
      >

        <TabHeader
          title="RSR Management"
          icon="mdi-file-document-multiple-outline"
          :badge-text="`Selected RSR: ${selectedRSR?.['RSRNo'] ?? 'None'}`"
        />

        <!-- SHIPMENT SUMMARY (READ-ONLY) -->
        <FormContainer
          v-if="selectedShipment"
          :key="`shp-${selectedShipmentId}`"
          :model-value="shipmentPreviewData"
          :title="`Shipment Reference: ${selectedShipment?.['ShipmentNo'] ?? 'None'}`"
          :fields="shipments_scheme.fields"
          :layout="tab_shipmentLayout"
          :disabled="true"
          :show-header="true"
          :show-actions="false"
        />

        <!-- RSR EDIT FORM -->
        <FormContainer
          v-if="selectedRSR"
          :key="`${selectedShipmentId ?? 'none'}-${selectedRSR.id}`"
          v-model="formData"
          :title="`Edited RSR: ${selectedRSR?.['RSRNo'] ?? 'None'}`"
          :fields="RSR_scheme.fields"
          :layout="tab_Layout"
          :disabled="false"
          :saving="isSaving"
          :show-header="isFormDirty"
          :show-actions="isFormDirty"
          @save="handleSaveForm"
          @revert="handleResetForm"
        />

        <div v-else class="empty-state">
          No RSR selected. Please select an RSR from the list.
        </div>

      </div>

    </div>

  </div>
</template>

<style scoped>
.tab-rsr {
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

.right-pane-scroll {
  gap: 10px;
  overflow: auto;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  color: #888;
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
</style>