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
  shipments_scheme,
  shipments_sheetConfig,
  shipments_fetchData
} from '../components/table/table_templates/Table_Shipment/Data_Shipment.js'

import {
  RSR_scheme,
  RSR_sheetConfig,
  RSR_fetchData,
  RSR_tableConfig
} from '../components/table/table_templates/Table_RSR/Data_RSR.js'

import {
  getFormulatedFieldIds,
  stripFormulatedFields
} from '../utils/schemeHelpers.js'

// =====================================================
// STORE
// =====================================================

const store = useAppStore()

// RSR State
const formData = ref({})
const originalFormData = ref({})
const isSaving = ref(false)

// Shipment Summary State
const isShipmentReadOnly = ref(true)
const shipmentFormData = ref({})
const originalShipmentFormData = ref({})
const isSavingShipment = ref(false)

// =====================================================
// RESIZABLE (HORIZONTAL + VERTICAL RIGHT PANE)
// =====================================================

const {
  containerRef,
  isDragging,
  leftPaneStyle,
  rightPaneStyle,
  startResize,
  resetSplit
} = useResizable({
  direction: 'horizontal',
  initialPercent: 45,
  minPercent: 20,
  maxPercent: 75
})

const {
  containerRef: rightPaneRef,
  isDragging: isDraggingVertical,
  leftPaneStyle: rsrPaneStyle,
  rightPaneStyle: shipmentPaneStyle,
  startResize: startVerticalResize,
  resetSplit: resetVerticalSplit
} = useResizable({
  direction: 'vertical',
  initialPercent: 50,
  minPercent: 18,
  maxPercent: 82
})

// =====================================================
// DIRTY STATE
// =====================================================

const isFormDirty = computed(() => {
  return (
    JSON.stringify(formData.value) !==
    JSON.stringify(originalFormData.value)
  )
})

const isShipmentDirty = computed(() => {
  return (
    JSON.stringify(shipmentFormData.value) !==
    JSON.stringify(originalShipmentFormData.value)
  )
})

// =====================================================
// FORMULATED FIELDS
// =====================================================

const formulatedFieldIds = computed(() =>
  getFormulatedFieldIds(RSR_scheme.fields)
)

const shipmentFormulatedFieldIds = computed(() =>
  getFormulatedFieldIds(shipments_scheme.fields)
)

// =====================================================
// SELECTED SHIPMENT & RSR
// =====================================================

const selectedShipment = computed(() => store.selectedShipment)
const selectedShipmentId = computed(() => store.selectedShipmentId)
const selectedRSR = computed(() =>
  store.getSelectedRow(
    RSR_scheme.tableId,
    store.RSR,
    RSR_tableConfig.itemValue
  )
)

watch(
  selectedShipment,
  (row) => {
    if (row) {
      shipmentFormData.value = { ...row }
      originalShipmentFormData.value = { ...row }
    } else {
      shipmentFormData.value = {}
      originalShipmentFormData.value = {}
    }
  },
  { immediate: true }
)

watch(selectedShipmentId, () => {
  isShipmentReadOnly.value = true
})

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

// ----------- Layout Array
const tab_RSRLayout = [
['RSRNo', '', 'RSRDate', '', 'Insured'],
['RSRDescription', 'PhotosAtOrigin', 'RSRApprovedDate', '', ''],
['PickupLocation', '', '', 'PhotosAtOrigin', '']
]


const tab_shipmentLayout = [
  ['ShipmentNo', '', 'MasterRef', 'CombinedShipmentCode'],
  ['ShipmentDescription', '', 'SIDate', 'ShipmentType']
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
      ...(selectedRSR.value || {}),
      ...cleanPayload,
      id: rowId
    })

    await RSR_fetchData({
      ProjectID: activeProjectID.value,
      silent: false,
      activityLabel: 'Sync formula setelah Apply Changes'
    })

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

// =====================================================
// HANDLER FUNCTIONS (SHIPMENT SUMMARY)
// =====================================================

async function handleSaveShipment() {
  const rowId = shipmentFormData.value?.id

  if (!rowId || isSavingShipment.value || !isShipmentDirty.value) return

  isSavingShipment.value = true

  try {
    const cleanPayload = stripFormulatedFields(
      shipmentFormData.value,
      shipments_scheme.fields
    )

    await updateData({
      GsheetID: shipments_sheetConfig.GsheetID,
      sheetName: shipments_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: rowId,
      idColumn: 'id',
      skipColumns: shipmentFormulatedFieldIds.value,
      data: cleanPayload
    })

    store.updateShipment({
      ...(store.selectedShipment || {}),
      ...cleanPayload,
      id: rowId
    })

    await shipments_fetchData({
      ProjectID: activeProjectID.value,
      silent: false,
      activityLabel: 'Sync formula setelah Apply Changes Shipment'
    })

    originalShipmentFormData.value = { ...shipmentFormData.value }
  } catch (error) {
    console.error('Failed to update shipment:', error)
  } finally {
    isSavingShipment.value = false
  }
}

function handleResetShipment() {
  shipmentFormData.value = { ...originalShipmentFormData.value }
}
</script>

<template>
  <div class="tab-rsr">
    <TabHeader
      title="RSR Management"
      icon="mdi-file-document-multiple-outline"
      :badge-text="`Selected RSR: ${selectedRSR?.['RSRNo'] ?? 'None'}`"
    />

    <div ref="containerRef" class="split-tables-row">
      <!-- LEFT: RSR TABLE -->
      <div :style="leftPaneStyle" class="pane-wrapper">
        <Table_RSR />
      </div>

      <!-- HORIZONTAL SPLITTER -->
      <ResizableSplitter
        :is-dragging="isDragging"
        @start-resize="startResize"
        @reset-split="resetSplit"
      />

      <!-- RIGHT: RSR FORM + VERTICAL SPLITTER + SHIPMENT SUMMARY -->
      <div
        ref="rightPaneRef"
        :style="rightPaneStyle"
        class="pane-wrapper right-pane-scroll"
      >
        <!-- TOP: RSR EDIT FORM -->
        <div
          :style="selectedShipment ? rsrPaneStyle : undefined"
          class="rsr-form-section"
        >
          <FormContainer
            v-if="selectedRSR"
            :key="`${selectedShipmentId ?? 'none'}-${selectedRSR.id}`"
            v-model="formData"
            :title="`Edited RSR: ${selectedRSR?.['RSRNo'] ?? 'None'}`"
            :fields="RSR_scheme.fields"
            :layout="tab_RSRLayout"
            :disabled="false"
            :saving="isSaving"
            :show-header="isFormDirty"
            :show-actions="isFormDirty"
            @save="handleSaveForm"
            @revert="handleResetForm"
          />

          <div v-else class="empty-state">
            No RSR selected. Please select an RSR from the list or add one.
          </div>
        </div>

        <!-- VERTICAL SPLITTER -->
        <ResizableSplitter
          v-if="selectedShipment"
          orientation="vertical"
          :is-dragging="isDraggingVertical"
          @start-resize="startVerticalResize"
          @reset-split="resetVerticalSplit"
        />

        <!-- BOTTOM: SHIPMENT SUMMARY (TOGGLEABLE READ-ONLY / EDIT) -->
        <div
          v-if="selectedShipment"
          :style="shipmentPaneStyle"
          class="shipment-summary-section"
        >
          <div class="summary-toolbar">
            <span class="summary-label">
              Shipment Summary Mode:
              <strong>{{ isShipmentReadOnly ? 'Read-Only' : 'Editable' }}</strong>
            </span>

            <v-switch
              v-model="isShipmentReadOnly"
              :label="isShipmentReadOnly ? 'Locked' : 'Unlocked'"
              color="primary"
              density="compact"
              hide-details
              inset
            />
          </div>

          <FormContainer
            :key="`shp-${selectedShipmentId}`"
            v-model="shipmentFormData"
            :title="`Shipment Reference: ${selectedShipment?.['ShipmentNo'] ?? 'None'}`"
            :fields="shipments_scheme.fields"
            :layout="tab_shipmentLayout"
            :disabled="isShipmentReadOnly"
            :saving="isSavingShipment"
            :show-header="true"
            :show-actions="!isShipmentReadOnly && isShipmentDirty"
            @save="handleSaveShipment"
            @revert="handleResetShipment"
          />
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
  gap: 10px;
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
  overflow: hidden;
}

.rsr-form-section {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}

.shipment-summary-section {
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 6px;
  overflow: auto;
}

.summary-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  flex-shrink: 0;
}

.summary-label {
  font-size: 0.85rem;
  color: #555;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  height: 100%;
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

  .right-pane-scroll {
    overflow: auto;
  }

  .rsr-form-section,
  .shipment-summary-section {
    flex: none !important;
    height: auto !important;
    overflow: visible;
  }
}
</style>