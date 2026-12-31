<!-- File Name : ./tabs/Tab03X.vue -->

<script setup>
import { computed, watch, ref } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import { activeProjectID } from '../config/projectConfig.js'
import { updateData } from '../dataSource/dataFactory.js'
import TabHeader from '../components/layout/TabHeader.vue'
import FormContainer from '../components/form/FormContainer.vue'

import Table_PL from '../components/table/table_templates/Table_PL/Table_PL.vue'
import ResizableSplitter from '../components/layout/ResizableSplitter.vue'
import { useSplitterToggle } from '../composables/useSplitterToggle.js'

import {
  PL_sheetConfig,
  PL_fetchData,
  PL_tableConfig
} from '../components/table/table_templates/Table_PL/Data_PL.js'

import { PL_scheme } from '../components/table/table_templates/table_schemes'

import {
  getFormulatedFieldIds,
  stripFormulatedFields
} from '../utils/schemeHelpers.js'

const store = useAppStore()
const PLTableRef = ref(null)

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
  tableRef: PLTableRef,
  itemsRef: computed(() => store.PL),
  direction: 'horizontal',
  initialPercent: 45,
  minPercent: 5,
  maxPercent: 75
})

const isFormDirty = computed(() => {
  return (
    JSON.stringify(formData.value) !==
    JSON.stringify(originalFormData.value)
  )
})

const formulatedFieldIds = computed(() =>
  getFormulatedFieldIds(PL_scheme.fields)
)

const selectedPL = computed(() =>
  store.getSelectedRow(
    PL_scheme.tableId,
    store.PL,
    PL_tableConfig.itemValue
  )
)

watch(
  selectedPL,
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

// ----------- Layout Array
const tab_PLLayout = [
['PackingListNo', '', 'PackingListDate', '', ''],
['PackingListMaterialDescription', 'PhotosAtOrigin', '', '', ''],
['HSCode', '', 'GrossWeight(KGS)', 'Volume(CBM)', ''],
['PackingListQty', '', '', '', '']
]


async function handleSaveForm() {
  const rowId = formData.value?.id

  if (!rowId || isSaving.value || !isFormDirty.value) return

  isSaving.value = true

  try {
    const cleanPayload = stripFormulatedFields(
      formData.value,
      PL_scheme.fields
    )

    await updateData({
      GsheetID: PL_sheetConfig.GsheetID,
      sheetName: PL_sheetConfig.sheetName,
      ProjectID: activeProjectID.value,
      id: rowId,
      idColumn: 'id',
      skipColumns: formulatedFieldIds.value,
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
      activityLabel: 'Sync formula setelah Apply Changes'
    })

    originalFormData.value = { ...formData.value }
  } catch (error) {
    console.error('Failed to update PL:', error)
  } finally {
    isSaving.value = false
  }
}

function handleResetForm() {
  formData.value = { ...originalFormData.value }
}
</script>

<template>
  <div class="tab-PL">
    <TabHeader
      title="PL Management"
      icon="mdi-file-document-multiple-outline"
      :badge-text="`Selected PL: ${selectedPL?.['PLNo'] ?? 'None'}`"
    />

    <div ref="containerRef" class="split-tables-row">
      <div :style="leftPaneStyle" class="pane-wrapper">
        <Table_PL ref="PLTableRef" />
      </div>

      <ResizableSplitter
        :is-dragging="isDragging"
        @start-resize="handleStartResize"
        @reset-split="handleToggleSplit"
      />

      <div :style="rightPaneStyle" class="pane-wrapper pane-form">
        <FormContainer
          v-if="selectedPL"
          :key="selectedPL.id"
          v-model="formData"
          :title="`Edited PL: ${selectedPL?.['PLNo'] ?? 'None'}`"
          :fields="PL_scheme.fields"
          :layout="tab_PLLayout"
          :disabled="false"
          :saving="isSaving"
          :show-header="isFormDirty"
          :show-actions="isFormDirty"
          @save="handleSaveForm"
          @revert="handleResetForm"
        />

        <div v-else class="empty-state">
          No PL selected. Please select an PL from the list or add one.
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-PL {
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

.pane-form {
  overflow: auto;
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
    overflow: auto;
  }

  .pane-wrapper {
    width: 100% !important;
    flex: 1 1 auto !important;
  }
}
</style>