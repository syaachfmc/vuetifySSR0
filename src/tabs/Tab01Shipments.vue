<!-- File Name : ./tabs/Tab01Shipments.vue -->

<script setup>
import { ref, watch } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import { useResizable } from '../composables/useResizable.js'
import TabHeader from '../components/layout/TabHeader.vue'
import FormContainer from '../components/form/FormContainer.vue'
import Table_Shipment from '../components/table/table_templates/Table_Shipment/Table_Shipment.vue'

const shipmentLayout = [
  ['id', 'blNumber', '', 'project'],
  ['incoterm', 'eta', '', 'status'],
  ['remarks', '', '', 'isPriority']
]

const store = useAppStore()

// Resizable split antara Tabel Kiri (60%) dan Tabel Kanan (40%)
const {
  containerRef,
  leftPercent,
  isDragging,
  leftPaneStyle,
  rightPaneStyle,
  startResize,
  resetSplit
} = useResizable({ initialLeftPercent: 60, minPercent: 25, maxPercent: 75 })

const searchLeft = ref('')
const searchRight = ref('')

// Definisi kolom tabel kiri (Shipments)
const shipmentHeaders = [
  { title: 'ID', key: 'id', width: '95px' },
  { title: 'B/L Number', key: 'blNumber' },
  { title: 'Project', key: 'project' },
  { title: 'Incoterm', key: 'incoterm', width: '90px' },
  { title: 'ETA', key: 'eta', width: '110px' },
  { title: 'Status', key: 'status', width: '140px' }
]

// Definisi kolom tabel kanan (Cargo Packages milik Shipment terpilih)
const cargoHeaders = [
  { title: 'Pkg No', key: 'packageNo', width: '90px' },
  { title: 'Description', key: 'description' },
  { title: 'Weight (kg)', key: 'grossWeight', align: 'end' },
  { title: 'CBM', key: 'cbm', align: 'end' }
]

// Form state yang tersinkronisasi dengan baris terpilih
const formData = ref({})

watch(
  () => store.selectedShipment,
  (row) => {
    formData.value = row ? { ...row } : {}
  },
  { immediate: true }
)

const formFields = [
  { key: 'id', label: 'Shipment ID', type: 'text', readonly: true, minWidth: '130px', maxWidth: '150px' },
  { key: 'blNumber', label: 'B/L Number', type: 'text', minWidth: '180px' },
  {
    key: 'project',
    label: 'Project Name',
    type: 'autocomplete',
    items: ['Lombok CFSPP FTP-2', 'PKT Soda Ash Pkg B', 'NPK PKC Cikampek', 'ii'],
    minWidth: '200px'
  },
  {
    key: 'incoterm',
    label: 'Incoterm',
    type: 'select',
    items: ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'DDP'],
    minWidth: '120px',
    maxWidth: '140px'
  },
  { key: 'eta', label: 'Estimated Arrival (ETA)', type: 'date', minWidth: '160px' },
  {
    key: 'status',
    label: 'Shipment Status',
    type: 'select',
    items: ['Booked', 'In Transit', 'Customs Clearance', 'Delivered'],
    minWidth: '170px'
  },
  { key: 'remarks', label: 'Cargo Remarks', type: 'text', minWidth: '240px' },
  { key: 'isPriority', label: 'Priority Cargo', type: 'switch', minWidth: '140px', maxWidth: '160px' }
]

function handleRowClick(_, { item }) {
  store.selectShipment(item.id)
}

function handleSaveForm() {
  if (!formData.value?.id) return
  store.updateShipment(formData.value)
}

function handleResetForm() {
  if (store.selectedShipment) {
    formData.value = { ...store.selectedShipment }
  }
}

function handleAddShipment() {
  const nextNum = store.shipments.length + 1
  const newId = `SHP-00${nextNum}`
  store.addShipment({
    id: newId,
    blNumber: `BL-NEW-2026-00${nextNum}`,
    project: 'Lombok CFSPP FTP-2',
    vendor: 'PT Baja Nusantara',
    incoterm: 'CFR',
    origin: 'Jakarta, ID',
    destination: 'Lombok, ID',
    eta: '2026-12-25',
    status: 'Booked',
    remarks: 'New shipment entry',
    isPriority: false
  })
}

function handleDeleteShipment() {
  if (store.selectedShipmentId) {
    store.deleteShipment(store.selectedShipmentId)
  }
}

function handleAddCargo() {
  if (!store.selectedShipmentId) return
  const nextPkg = store.cargoItems.length + 101
  store.addCargoItem({
    id: `PKG-${nextPkg}`,
    shipmentId: store.selectedShipmentId,
    packageNo: `BOX-${nextPkg}`,
    description: 'Additional Equipment',
    grossWeight: 1200,
    cbm: 2.4
  })
}
</script>

<template>
  <div class="tab-workspace">
    <!-- Tab Header -->
    <TabHeader title="Shipment & Packing List Management" icon="mdi-ferry"
      :badge-text="`Selected: ${store.selectedShipmentId || 'None'}`">
      <template #extra>
        <span class="text-caption text-medium-emphasis d-none d-sm-inline">
          Split Ratio: {{ Math.round(leftPercent) }}% / {{ Math.round(100 - leftPercent) }}%
        </span>
      </template>
    </TabHeader>
    <!-- <Table_Shipment /> -->

    <!-- Bottom Text Field Container -->
    <FormContainer
        v-model="formData"
        :title="`Edit Shipment: ${formData.id || '-'}`"
        :fields="formFields"
        :layout="shipmentLayout"
        :disabled="!store.selectedShipment"
        @save="handleSaveForm"
        @reset="handleResetForm"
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
  min-width: 0;
}

.split-tables-row {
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

.panel-workspace {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  min-width: 0;
  height: 800px;
}

@media (max-width: 768px) {
  .split-tables-row {
    flex-direction: column;
    gap: 10px;
  }

  .pane-wrapper {
    flex: 1 1 auto !important;
    width: 100% !important;
  }
}
</style>