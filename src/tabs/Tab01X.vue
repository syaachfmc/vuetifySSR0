<!-- File Name : ./tabs/Tab01X.vue -->

<script setup>
import { computed, watch, ref } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import { activeProjectID } from '../config/projectConfig.js'
import { updateData } from '../dataSource/dataFactory.js'
import { useSplitterToggle } from '../composables/useSplitterToggle.js'

import TabHeader from '../components/layout/TabHeader.vue'
import ResizableSplitter from '../components/layout/ResizableSplitter.vue'
import Table_Shipment from '../components/table/table_templates/Table_Shipment/Table_Shipment.vue'
import FormContainer from '../components/form/FormContainer.vue'

import {  
  shipments_sheetConfig,
  shipments_fetchData
} from '../components/table/table_templates/Table_Shipment/data_shipment.js'

import { Shipments_scheme } from '../components/table/table_templates/table_schemes'

import {
  getFormulatedFieldIds,
  stripFormulatedFields
} from '../utils/schemeHelpers.js'

const store = useAppStore()
const shipmentTableRef = ref(null)

const formData = ref({})
const originalFormData = ref({})
const isSaving = ref(false)

const {
  containerRef,
  isDragging,
  leftPaneStyle,
  rightPaneStyle,
  handleStartResize,
  handleToggleSplit
} = useSplitterToggle({
  tableRef: shipmentTableRef,
  itemsRef: computed(() => store.shipments),
  initialLeftPercent: 60,
  minPercent: 5,
  maxPercent: 75
})

const isFormDirty = computed(() => {
  return JSON.stringify(formData.value) !==
         JSON.stringify(originalFormData.value)
})

const formulatedFieldIds = computed(() =>
  getFormulatedFieldIds(Shipments_scheme.fields)
)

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

const tab_shipmentLayout = [
  ['ShipmentNo', '', 'MasterRef', 'CombinedShipmentCode'],
  ['ShipmentDescription', '', 'SIDate', 'ShipmentType'],
  ['', 'PONo', '', 'POAddendum'],
  ['', '', 'ShipmentArrangedBy', ''],
  ['Files', 'PONo', '', ''],
  ['ForwardersAgentPhone', 'DeliveryTermCountryName', 'ShipmentMode', 'PortofLoading']
]

const selectedShipment = computed(() => store.selectedShipment)

async function handleSaveForm() {
  const rowId = formData.value?.id

  if (!rowId || isSaving.value || !isFormDirty.value) return

  isSaving.value = true

  try {
    const cleanPayload = stripFormulatedFields(
      formData.value,
      Shipments_scheme.fields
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

    await shipments_fetchData({
      ProjectID: activeProjectID.value,
      silent: false,
      activityLabel: 'Sync formula setelah Apply Changes'
    })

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

    <TabHeader
      title="Shipment & Packing List Management"
      icon="mdi-ferry"
      :badge-text="`Selected Shipment: ${store.selectedShipment?.['ShipmentNo'] ?? 'None'}`"
    />

    <div
      ref="containerRef"
      class="split-pane-row"
    >
      <div
        :style="leftPaneStyle"
        class="pane-wrapper"
      >
        <Table_Shipment ref="shipmentTableRef" />
      </div>

      <ResizableSplitter
        :is-dragging="isDragging"
        @start-resize="handleStartResize"
        @reset-split="handleToggleSplit"
      />

      <div
        :style="rightPaneStyle"
        class="pane-wrapper pane-form"
      >
        <FormContainer
          v-if="selectedShipment"
          v-model="formData"
          :title="`Edited Shipment: ${store.selectedShipment?.['ShipmentNo'] ?? 'None'}`"
          :fields="Shipments_scheme.fields"
          :layout="tab_shipmentLayout"
          :disabled="false"
          :saving="isSaving"
          :show-header="isFormDirty"
          :show-actions="isFormDirty"
          @save="handleSaveForm"
          @revert="handleResetForm"
        />

        <div v-else class="empty-state">
          <span>
            No shipment selected. Please select a shipment from the list.
          </span>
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
  overflow: hidden;
}

.split-pane-row {
  flex: 1 1 auto;
  display: flex;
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
}

.pane-form {
  overflow: auto;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-height: 150px;
  color: #888;
}

@media (max-width: 768px) {
  .split-pane-row {
    flex-direction: column;
    gap: 10px;
    overflow: auto;
  }

  .pane-wrapper {
    flex: 1 1 auto !important;
    width: 100% !important;
  }
}
</style>