<!-- File Name : ./tabs/Tab02X.vue -->

<script setup>
import { computed, watch, ref } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import { activeProjectID } from '../config/projectConfig.js'
import { updateData } from '../dataSource/dataFactory.js'

import TabHeader from '../components/layout/TabHeader.vue'
import FormContainer from '../components/form/FormContainer.vue'
import Table_RSR from '../components/table/table_templates/Table_RSR/Table_RSR.vue'
import Table_PL from '../components/table/table_templates/Table_PL/Table_PL.vue'
import ResizableSplitter from '../components/layout/ResizableSplitter.vue'

import { useResizable } from '../composables/useResizable.js'
import { useSplitterToggle } from '../composables/useSplitterToggle.js'

import {
  RSR_sheetConfig,
  RSR_fetchData,
  RSR_tableConfig
} from '../components/table/table_templates/Table_RSR/Data_RSR.js'

import {
  PL_sheetConfig,
  PL_fetchData,
  PL_tableConfig
} from '../components/table/table_templates/Table_PL/Data_PL.js'

import { RSR_scheme, PL_scheme } from '../components/table/table_templates/table_schemes'

import {
  getFormulatedFieldIds,
  stripFormulatedFields
} from '../utils/schemeHelpers.js'

const store = useAppStore()
const rsrTableRef = ref(null)

// =====================================================
// 1. HORIZONTAL SPLIT: Table RSR | Splitter | Kolom Kanan (RSR + PL)
// =====================================================

const {
  containerRef: hContainerRef,
  isDragging: isHDragging,
  leftPaneStyle: rsrTablePaneStyle,
  rightPaneStyle: rightColumnPaneStyle,
  handleStartResize: handleStartHResize,
  handleToggleSplit: handleToggleHSplit
} = useSplitterToggle({
  tableRef: rsrTableRef,
  itemsRef: computed(() => store.RSR),
  direction: 'horizontal',
  initialPercent: 34,
  minPercent: 12,
  maxPercent: 65
})

// =====================================================
// 2. VERTICAL SPLIT (KOLOM KANAN): Form RSR | Splitter | (Form PL + Table PL)
// =====================================================

const {
  containerRef: vContainerRef,
  isDragging: isVDragging,
  leftPaneStyle: formRsrPaneStyle,
  rightPaneStyle: plSectionPaneStyle,
  startResize: handleStartVResize,
  resetSplit: handleResetVSplit
} = useResizable({
  direction: 'vertical',
  initialPercent: 45,
  minPercent: 15,
  maxPercent: 75
})

// =====================================================
// RSR FORM STATE
// =====================================================

const rsrFormData = ref({})
const rsrOriginalData = ref({})
const isSavingRsr = ref(false)

const selectedRSR = computed(() =>
  store.getSelectedRow(
    RSR_scheme.tableId,
    store.RSR,
    RSR_tableConfig.itemValue
  )
)

const rsrFormulatedIds = computed(() =>
  getFormulatedFieldIds(RSR_scheme.fields)
)

const isRsrDirty = computed(
  () => JSON.stringify(rsrFormData.value) !== JSON.stringify(rsrOriginalData.value)
)

watch(
  selectedRSR,
  (row) => {
    if (row) {
      rsrFormData.value = { ...row }
      rsrOriginalData.value = { ...row }
    } else {
      rsrFormData.value = {}
      rsrOriginalData.value = {}
    }
  },
  { immediate: true }
)

const tab_RSRLayout = [
  ['RSRNo', '', 'RSRDate', '', 'Insured'],
  ['RSRDescription', 'PhotosAtOrigin', 'RSRApprovedDate', '', ''],
  ['PickupLocation', '', '', 'PhotosAtOrigin', '']
]

async function handleSaveRsrForm() {
  const rowId = rsrFormData.value?.id
  if (!rowId || isSavingRsr.value || !isRsrDirty.value) return

  isSavingRsr.value = true
  try {
    const cleanPayload = stripFormulatedFields(rsrFormData.value, RSR_scheme.fields)

    await updateData({
      GsheetID: RSR_sheetConfig.GsheetID,
      sheetName: RSR_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: rowId,
      idColumn: 'id',
      skipColumns: rsrFormulatedIds.value,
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
      activityLabel: 'Sync formula RSR setelah Apply Changes'
    })

    rsrOriginalData.value = { ...rsrFormData.value }
  } catch (error) {
    console.error('Failed to update RSR:', error)
  } finally {
    isSavingRsr.value = false
  }
}

function handleResetRsrForm() {
  rsrFormData.value = { ...rsrOriginalData.value }
}

// =====================================================
// PL FORM STATE
// =====================================================

const plFormData = ref({})
const plOriginalData = ref({})
const isSavingPl = ref(false)

const selectedPL = computed(() =>
  store.getSelectedRow(
    PL_scheme.tableId,
    store.PL,
    PL_tableConfig.itemValue
  )
)

const plFormulatedIds = computed(() =>
  getFormulatedFieldIds(PL_scheme.fields)
)

const isPlDirty = computed(
  () => JSON.stringify(plFormData.value) !== JSON.stringify(plOriginalData.value)
)

watch(
  selectedPL,
  (row) => {
    if (row) {
      plFormData.value = { ...row }
      plOriginalData.value = { ...row }
    } else {
      plFormData.value = {}
      plOriginalData.value = {}
    }
  },
  { immediate: true }
)

const tab_PLLayout = [
  ['PackingListNo', '', 'PackingListDate', ''],
  ['PackingListMaterialDescription', '', 'PackageUnit', ''],
  ['PackingListQty', 'ShippedQty', 'GrossWeight(KGS)', 'Volume(CBM)'],
  ['CommercialInvoiceNo', 'HSCode', 'CommercialInvoiceCurrency', 'CommercialInvoiceValue'],
  ['PhotosatOrigin', '', '', '']
]

async function handleSavePlForm() {
  const rowId = plFormData.value?.id
  if (!rowId || isSavingPl.value || !isPlDirty.value) return

  isSavingPl.value = true
  try {
    const cleanPayload = stripFormulatedFields(plFormData.value, PL_scheme.fields)

    await updateData({
      GsheetID: PL_sheetConfig.GsheetID,
      sheetName: PL_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: rowId,
      idColumn: 'id',
      skipColumns: plFormulatedIds.value,
      data: cleanPayload
    })

    store.updatePLRecord({
      ...(selectedPL.value || {}),
      ...cleanPayload,
      id: rowId
    })

    await PL_fetchData({
      ProjectID: activeProjectID.value,
      silent: false,
      activityLabel: 'Sync formula PL setelah Apply Changes'
    })

    plOriginalData.value = { ...plFormData.value }
  } catch (error) {
    console.error('Failed to update PL:', error)
  } finally {
    isSavingPl.value = false
  }
}

function handleResetPlForm() {
  plFormData.value = { ...plOriginalData.value }
}
</script>

<template>
  <div class="tab-rsr-pl">
    <TabHeader
      title="RSR & Packing List Management"
      icon="mdi-file-document-multiple-outline"
      :badge-text="`RSR: ${selectedRSR?.['RSRNo'] ?? 'None'} | PL: ${selectedPL?.['PackingListNo'] ?? 'None'}`"
    />

    <!-- Baris utama: Table RSR | Splitter | (Form RSR / Splitter / Form PL + Table PL) -->
    <div ref="hContainerRef" class="split-horizontal-row">
      <!-- Kolom 2 (di gambar): Table RSR -->
      <div :style="rsrTablePaneStyle" class="pane-wrapper">
        <Table_RSR ref="rsrTableRef" />
      </div>

      <!-- Splitter horizontal -->
      <ResizableSplitter
        orientation="horizontal"
        :is-dragging="isHDragging"
        @start-resize="handleStartHResize"
        @reset-split="handleToggleHSplit"
      />

      <!-- Kolom 3 (di gambar): Vertikal Form RSR + Splitter + Form PL + Table PL -->
      <div :style="rightColumnPaneStyle" class="pane-wrapper">
        <div ref="vContainerRef" class="right-vertical-stack">
          <!-- Form RSR -->
          <div :style="formRsrPaneStyle" class="vertical-pane">
            <FormContainer
              v-if="selectedRSR"
              :key="`rsr-${selectedRSR.id}`"
              v-model="rsrFormData"
              :title="`Edited RSR: ${selectedRSR?.['RSRNo'] ?? 'None'}`"
              :fields="RSR_scheme.fields"
              :layout="tab_RSRLayout"
              :disabled="false"
              :saving="isSavingRsr"
              :show-header="isRsrDirty"
              :show-actions="isRsrDirty"
              @save="handleSaveRsrForm"
              @revert="handleResetRsrForm"
            />
            <div v-else class="empty-state">
              Pilih RSR terlebih dahulu untuk mengedit Form RSR.
            </div>
          </div>

          <!-- Splitter vertikal -->
          <ResizableSplitter
            orientation="vertical"
            :is-dragging="isVDragging"
            @start-resize="handleStartVResize"
            @reset-split="handleResetVSplit"
          />

          <!-- Bagian bawah: Form PL di atas, Table PL di bawah -->
          <div :style="plSectionPaneStyle" class="vertical-pane pl-section">
            <div class="pl-form-box">
              <FormContainer
                v-if="selectedPL"
                :key="`pl-${selectedPL.id}`"
                v-model="plFormData"
                :title="`Edited PL: ${selectedPL?.['PackingListNo'] ?? 'None'}`"
                :fields="PL_scheme.fields"
                :layout="tab_PLLayout"
                :disabled="false"
                :saving="isSavingPl"
                :show-header="isPlDirty"
                :show-actions="isPlDirty"
                @save="handleSavePlForm"
                @revert="handleResetPlForm"
              />
              <div v-else class="empty-state compact-empty">
                Pilih Packing List untuk mengedit Form PL.
              </div>
            </div>

            <div class="pl-table-box">
              <Table_PL />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-rsr-pl {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  gap: 10px;
  overflow: hidden;
}

.split-horizontal-row {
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

.right-vertical-stack {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.vertical-pane {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.pl-section {
  gap: 8px;
}

.pl-form-box {
  flex: 0 0 auto;
  max-height: 45%;
  min-height: 90px;
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.pl-table-box {
  flex: 1 1 auto;
  min-height: 160px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-height: 100px;
  height: 100%;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  background-color: #f8fafc;
  color: #64748b;
  font-size: 0.875rem;
  padding: 12px;
  text-align: center;
}

.compact-empty {
  min-height: 76px;
}

@media (max-width: 768px) {
  .split-horizontal-row {
    flex-direction: column;
    gap: 10px;
    overflow: auto;
  }

  .pane-wrapper {
    width: 100% !important;
    flex: 1 1 auto !important;
  }
}
</style>
