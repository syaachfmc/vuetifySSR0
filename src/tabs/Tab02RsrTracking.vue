<!-- src/tabs/Tab02RsrTracking.vue -->
<script setup>
import { ref, computed } from 'vue'
import { useAppStore } from '../stores/appStore'
import { useResizable } from '../composables/useResizable'
import TabHeader from '../components/layout/TabHeader.vue'
import ResizableSplitter from '../components/layout/ResizableSplitter.vue'
import TablePanel from '../components/table/TablePanel.vue'
import FormContainer from '../components/form/FormContainer.vue'

const store = useAppStore()
const filterByTab1Selection = ref(true)
const searchRsr = ref('')
const searchAll = ref('')

const {
  containerRef,
  isDragging,
  leftPaneStyle,
  rightPaneStyle,
  startResize,
  resetSplit
} = useResizable({ initialLeftPercent: 50, minPercent: 25, maxPercent: 75 })

const rsrHeaders = [
  { title: 'RSR No', key: 'rsrNo' },
  { title: 'Shipment ID', key: 'shipmentId' },
  { title: 'Discipline', key: 'discipline' },
  { title: 'PIC', key: 'pic' },
  { title: 'Customs Status', key: 'clearanceStatus' }
]

const displayedRsr = computed(() =>
  filterByTab1Selection.value ? store.filteredRsrByShipment : store.rsrRecords
)

const selectedRsr = ref(store.rsrRecords[0] || {})

const rsrFields = [
  { key: 'rsrNo', label: 'RSR Number', type: 'text', readonly: true },
  { key: 'shipmentId', label: 'Linked Shipment', type: 'text', readonly: true },
  { key: 'discipline', label: 'Engineering Discipline', type: 'text' },
  { key: 'pic', label: 'Logistics PIC', type: 'text' },
  {
    key: 'clearanceStatus',
    label: 'Customs Clearance Status',
    type: 'select',
    items: ['PIB Drafted', 'Masterlist Approved', 'SPPB Issued', 'Completed']
  }
]

function selectRsr(_, { item }) {
  selectedRsr.value = { ...item }
}

function saveRsr() {
  const idx = store.rsrRecords.findIndex((r) => r.rsrNo === selectedRsr.value.rsrNo)
  if (idx !== -1) {
    store.rsrRecords[idx] = { ...selectedRsr.value }
  }
}
</script>

<template>
  <div class="tab-workspace">
    <TabHeader
      title="RSR & Customs Clearance Monitor"
      icon="mdi-file-document-check-outline"
      :badge-text="filterByTab1Selection ? `Filtered by Tab 1 (${store.selectedShipmentId})` : 'Showing All RSR'"
    >
      <template #extra>
        <v-switch
          v-model="filterByTab1Selection"
          label="Sync Filter dengan Shipment Tab 1"
          color="primary"
          density="compact"
          hide-details
        />
      </template>
    </TabHeader>

    <div ref="containerRef" class="split-tables-row">
      <div :style="leftPaneStyle" class="pane-wrapper">
        <TablePanel
          v-model:search="searchRsr"
          title="RSR Records (Cross-Tab Linked)"
          :subtitle="store.selectedShipment?.project || 'All Projects'"
          :record-count="displayedRsr.length"
          :show-add="false"
          :show-delete="false"
        >
          <v-data-table
            :headers="rsrHeaders"
            :items="displayedRsr"
            :search="searchRsr"
            item-value="rsrNo"
            density="compact"
            fixed-header
            hover
            hide-default-footer
            :items-per-page="-1"
            @click:row="selectRsr"
          />
        </TablePanel>
      </div>

      <ResizableSplitter
        :is-dragging="isDragging"
        @start-resize="startResize"
        @reset-split="resetSplit"
      />

      <div :style="rightPaneStyle" class="pane-wrapper">
        <TablePanel
          v-model:search="searchAll"
          title="All Active Shipments (Reference)"
          subtitle="Klik untuk mengganti active shipment global"
          :record-count="store.shipments.length"
          :show-add="false"
          :show-delete="false"
        >
          <v-data-table
            :headers="[
              { title: 'Shipment ID', key: 'id' },
              { title: 'Project', key: 'project' },
              { title: 'Vendor', key: 'vendor' }
            ]"
            :items="store.shipments"
            :search="searchAll"
            density="compact"
            fixed-header
            hover
            hide-default-footer
            :items-per-page="-1"
            :row-props="({ item }) => ({
              class: item.id === store.selectedShipmentId ? 'bg-blue-lighten-5 cursor-pointer' : 'cursor-pointer'
            })"
            @click:row="(_, { item }) => store.selectShipment(item.id)"
          />
        </TablePanel>
      </div>
    </div>

    <FormContainer
      v-model="selectedRsr"
      title="Update RSR Clearance Status"
      :fields="rsrFields"
      @save="saveRsr"
    />
  </div>
</template>

<style scoped>
.tab-workspace {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
}
.split-tables-row {
  flex: 1 1 auto;
  display: flex;
  min-height: 0;
}
.pane-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}
@media (max-width: 768px) {
  .split-tables-row {
    flex-direction: column;
    gap: 10px;
  }
  .pane-wrapper {
    flex: 1 1 auto !important;
  }
}
</style>