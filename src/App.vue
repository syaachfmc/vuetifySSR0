<!-- src/App.vue -->
<script setup>
import { useAppStore } from './stores/appStore'
import { useTabManager } from './composables/useTabManager'
import MainContainer from './components/layout/MainContainer.vue'
import AppHeader from './components/layout/AppHeader.vue'
import TabNavigation from './components/layout/TabNavigation.vue'
import ResizableSplitter from './components/layout/ResizableSplitter.vue'
import { useResizable } from './composables/useResizable'
import Table_Shipment from './components/table/Table_Shipment.vue'
import Tab01Shipments from './tabs/Tab01Shipments.vue'
import Tab01X from './tabs/Tab01X.vue'
import Tab02RsrTracking from './tabs/Tab02RsrTracking.vue'
import Tab03VendorMaster from './tabs/Tab03VendorMaster.vue'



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
} = useResizable({ initialLeftPercent: 60, minPercent:  5, maxPercent: 75 })


const {
  tabs,
  activeTabId,
  activeTab,
  setActiveTab,
  addTab,
  removeTab
} = useTabManager([
  {
    id: 'tab-shipments',
    title: '01. Shipments & Cargo',
    icon: 'mdi-ferry',
    component: Tab01Shipments,
    closable: false
  },
  {
    id: 'Tab01X',
    title: 'Tab01X',
    icon: 'mdi-ferry',
    component: Tab01X,
    closable: false
  },  
  {
    id: 'tab-rsr',
    title: '02. RSR & Customs',
    icon: 'mdi-file-document-check-outline',
    component: Tab02RsrTracking,
    closable: false
  },
  {
    id: 'tab-vendors',
    title: '03. Vendor Master',
    icon: 'mdi-domain',
    component: Tab03VendorMaster,
    closable: true
  },

 
])

function handleAddDynamicTab() {
  const count = tabs.value.length + 1
  addTab({
    id: `tab-custom-${Date.now()}`,
    title: `0${count}. Custom View`,
    icon: 'mdi-table-plus',
    component: Tab01Shipments,
    closable: true
  })
}
</script>

<template>
  <v-app>
    <MainContainer>
      <!-- Top Application Header -->
      <template #header>
        <AppHeader title="LOGISTICS & PROCUREMENT DATA WORKSPACE" subtitle="Modular Multi-Table & Resizable Workspace">
          <template #actions>
            <v-chip color="primary" variant="tonal" size="small" prepend-icon="mdi-link-variant">
              Active Shipment: {{ store.selectedShipment?.['ShipmentNo'] ?? 'None' }}
            </v-chip>
          </template>
        </AppHeader>
      </template>

      <div class="main-workspace">
        <!-- Dual Resizable Table Area -->
        <div ref="containerRef" class="split-tables-row">
          <!-- Left TablePanel -->
          <div :style="leftPaneStyle" class="pane-wrapper"> 
            <Table_Shipment />
                       
          </div>

          <!-- Resizable Drag Handler -->
          <ResizableSplitter :is-dragging="isDragging" @start-resize="startResize" @reset-split="resetSplit" />

          <!-- Right TablePanel -->
          <div :style="rightPaneStyle" class="pane-wrapper">
            <!-- Dynamic Active Tab Content -->
            <KeepAlive>
              <component :is="activeTab?.component" v-if="activeTab" :key="activeTab.id" v-bind="activeTab.props" />
            </KeepAlive>
          </div>
        </div>
      </div>

      <!-- Bottom Tab Navigation Buttons -->
      <template #footer>
        <TabNavigation :tabs="tabs" :active-tab-id="activeTabId" @select-tab="setActiveTab"
          @add-tab="handleAddDynamicTab" @remove-tab="removeTab" />
      </template>
    </MainContainer>
  </v-app>
</template>

<style scoped>
.main-workspace {
  flex: 1 1 auto;
  display: flex;
  flex-direction: row;
  gap: 10px;
  min-height: 0;
}

.split-tables-row {
  flex: 1 1 auto;
  display: flex;
  flex-direction: row;
  min-height: 0;
  min-width: 0;
  width: 100%;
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