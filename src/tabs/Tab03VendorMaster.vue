<!-- src/tabs/Tab03VendorMaster.vue -->
 
<script setup>
import { ref } from 'vue'
import { useAppStore } from '../stores/appStore'
import { useResizable } from '../composables/useResizable'
import TabHeader from '../components/layout/TabHeader.vue'
import ResizableSplitter from '../components/layout/ResizableSplitter.vue'
import TablePanel from '../components/table/TablePanel.vue'
import FormContainer from '../components/form/FormContainer.vue'

const store = useAppStore()
const searchVendor = ref('')
const activeVendor = ref({ ...store.vendors[0] })

const {
  containerRef,
  isDragging,
  leftPaneStyle,
  rightPaneStyle,
  startResize,
  resetSplit
} = useResizable({ initialLeftPercent: 65, minPercent: 35, maxPercent: 80 })

const vendorHeaders = [
  { title: 'Code', key: 'code', width: '90px' },
  { title: 'Vendor Name', key: 'name' },
  { title: 'Country', key: 'country' },
  { title: 'Category', key: 'category' },
  { title: 'Rating', key: 'rating', width: '80px' }
]

const vendorFields = [
  { key: 'code', label: 'Vendor Code', type: 'text', readonly: true },
  { key: 'name', label: 'Company Name', type: 'text' },
  { key: 'country', label: 'Country', type: 'text' },
  { key: 'category', label: 'Supply Category', type: 'text' },
  { key: 'rating', label: 'Performance Rating', type: 'select', items: ['A+', 'A', 'B', 'C'] },
  { key: 'active', label: 'Approved Vendor Status', type: 'checkbox' }
]

function selectVendor(_, { item }) {
  activeVendor.value = { ...item }
}

function saveVendor() {
  const idx = store.vendors.findIndex((v) => v.code === activeVendor.value.code)
  if (idx !== -1) {
    store.vendors[idx] = { ...activeVendor.value }
  }
}
</script>

<template>
  <div class="tab-workspace">
    <TabHeader
      title="Approved Vendor Directory"
      icon="mdi-domain"
      badge-text="Alternative Split Layout"
    />

    <div ref="containerRef" class="split-main-row">
      <div :style="leftPaneStyle" class="pane-wrapper">
        <TablePanel
          v-model:search="searchVendor"
          title="Vendor Master List"
          :record-count="store.vendors.length"
          :show-delete="false"
        >
          <v-data-table
            :headers="vendorHeaders"
            :items="store.vendors"
            :search="searchVendor"
            item-value="code"
            density="compact"
            fixed-header
            hover
            hide-default-footer
            :items-per-page="-1"
            @click:row="selectVendor"
          />
        </TablePanel>
      </div>

      <ResizableSplitter
        :is-dragging="isDragging"
        @start-resize="startResize"
        @reset-split="resetSplit"
      />

      <div :style="rightPaneStyle" class="pane-wrapper">
        <FormContainer
          v-model="activeVendor"
          title="Vendor Profile Editor"
          :fields="vendorFields"
          @save="saveVendor"
        />
      </div>
    </div>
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
.split-main-row {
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
</style> 