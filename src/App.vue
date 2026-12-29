<!-- File Name : ./App.vue -->

<script setup>
import { onMounted, ref, watch } from 'vue'
import GasActivityDialog from './components/dialogs/GasActivityDialog.vue'

// =====================================================
// GLOBAL PROJECT CONFIG
// =====================================================

import {
  activeProjectID,
  setActiveProjectID
} from './config/projectConfig.js'

// =====================================================
// DATA SOURCE
// =====================================================

import { reloadAllDataSources } from './dataSource/dataFactory.js'

// =====================================================
// STORE & COMPOSABLES
// =====================================================

import { useAppStore } from './stores/appStore.js'
import { useTabManager } from './composables/useTabManager.js'
import { useResizable } from './composables/useResizable.js'

// =====================================================
// COMPONENTS
// =====================================================

import MainContainer from './components/layout/MainContainer.vue'
import AppHeader from './components/layout/AppHeader.vue'
import TabNavigation from './components/layout/TabNavigation.vue'
import ResizableSplitter from './components/layout/ResizableSplitter.vue'

import Table_Shipment from './components/table/table_templates/Table_Shipment/Table_Shipment.vue'

import Tab01X from './tabs/Tab01X.vue'
import Tab02X from './tabs/Tab02X.vue'

// =====================================================
// STORE INITIALIZATION
// =====================================================

const store = useAppStore()

// =====================================================
// GLOBAL PROJECT ID
// =====================================================

// Ref lokal dipisahkan dari activeProjectID agar
// perubahan v-model tidak langsung mengubah konfigurasi global.
const projectID = ref(activeProjectID.value)
const isSwitchingProject = ref(false)

watch(activeProjectID, (val) => {
  if (val !== projectID.value) {
    projectID.value = val
  }
})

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
  initialLeftPercent: 60,
  minPercent: 5,
  maxPercent: 75
})

// =====================================================
// TAB MANAGER
// =====================================================

const {
  tabs,
  activeTabId,
  activeTab,
  setActiveTab,
  addTab,
  removeTab
} = useTabManager([
  {
    id: 'Tab01X',
    title: 'Tab01X',
    icon: 'mdi-ferry',
    component: Tab01X,
    closable: false
  },
  {
    id: 'Tab02X',
    title: 'Tab02X',
    icon: 'mdi-ferry',
    component: Tab02X,
    closable: false
  }
])

// =====================================================
// DYNAMIC TAB
// =====================================================

function handleAddDynamicTab() {
  const count = tabs.value.length + 1

  addTab({
    id: `tab-custom-${Date.now()}`,
    title: `0${count}. Custom View`,
    icon: 'mdi-table-plus',
    component: Tab01X,
    closable: true
  })
}

// =====================================================
// GLOBAL RELOAD
// =====================================================

async function handleGlobalReload(targetProjectID = activeProjectID.value) {
  try {
    const result = await reloadAllDataSources({
      ProjectID: targetProjectID
    })

    if (result.failed > 0) {
      console.error('Some Data Sources failed:', result.errors)
    }

    return result
  } catch (error) {
    console.error('Global Reload Error:', error)
    return null
  }
}

// =====================================================
// PROJECT CHANGE
// =====================================================

async function handleProjectChange(newProjectID) {
  if (!newProjectID || newProjectID === activeProjectID.value || isSwitchingProject.value) {
    return
  }

  isSwitchingProject.value = true

  try {
    setActiveProjectID(newProjectID)
    store.resetProjectState()

    showSnackbar(
      `Switching Project to ${newProjectID}. Loading data...`,
      'info'
    )

    const result = await handleGlobalReload(newProjectID)

    if (!result) {
      showSnackbar(`Gagal memuat data ProjectID ${newProjectID}`, 'error')
      return
    }

    if (result.failed > 0) {
      showSnackbar(
        `Project ${newProjectID}: ${result.success} berhasil, ${result.failed} gagal.`,
        'error'
      )
      return
    }

    store.markShipmentsFetched()
    showSnackbar(`Project ${newProjectID} berhasil dimuat.`, 'success')
  } finally {
    isSwitchingProject.value = false
  }
}

// =====================================================
// INITIAL FETCH
// =====================================================

onMounted(async () => {
  const initialProjectID = activeProjectID.value

  showSnackbar(`Loading Project ${initialProjectID}...`, 'info')

  const result = await handleGlobalReload(initialProjectID)

  if (!result) {
    showSnackbar('Gagal memuat data awal.', 'error')
    return
  }

  if (result.failed > 0) {
    showSnackbar(
      `Initial Fetch: ${result.success} berhasil, ${result.failed} gagal.`,
      'error'
    )
    return
  }

  store.markShipmentsFetched()
  showSnackbar(`Project ${initialProjectID} berhasil dimuat.`, 'success')
})

// =====================================================
// SNACKBAR NOTIFICATION
// =====================================================

const snackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')
const snackbarTimeout = 3000

function showSnackbar(message, color = 'success') {
  snackbarMessage.value = message
  snackbarColor.value = color
  snackbar.value = true
}
</script>

<template>
  <v-app>
    <MainContainer>

      <!-- =========================================== -->
      <!-- HEADER -->
      <!-- =========================================== -->

      <template #header>
        <AppHeader
          title="LOGISTICS DATA WORKSPACE"
          subtitle="Modular Multi-Table & Resizable Workspace"
          v-model:projectID="projectID"
          :disabled="isSwitchingProject"
          @update:projectID="handleProjectChange"
        >
          <template #actions>
            <v-chip
              color="primary"
              variant="tonal"
              size="small"
              prepend-icon="mdi-link-variant"
              :disabled="!store.selectedShipment"
              class="cursor-pointer"
              @click="store.requestFocusActiveShipment()"
            >
              Active Shipment:
              {{ store.selectedShipment?.['ShipmentNo'] ?? 'None' }}
            </v-chip>
          </template>
        </AppHeader>
      </template>

      <!-- =========================================== -->
      <!-- MAIN WORKSPACE -->
      <!-- =========================================== -->

      <div class="main-workspace">

        <div
          ref="containerRef"
          class="split-tables-row"
        >

          <!-- LEFT TABLE -->
          <div
            :style="leftPaneStyle"
            class="pane-wrapper"
          >
            <Table_Shipment />
          </div>

          <!-- RESIZABLE SPLITTER -->
          <ResizableSplitter
            :is-dragging="isDragging"
            @start-resize="startResize"
            @reset-split="resetSplit"
          />

          <!-- RIGHT PANE: ACTIVE TAB + TAB NAVIGATION -->
          <div
            :style="rightPaneStyle"
            class="pane-wrapper"
          >
            <div class="right-pane-column">

              <div class="right-pane-content">
                <KeepAlive>
                  <component
                    :is="activeTab?.component"
                    v-if="activeTab"
                    :key="activeTab.id"
                    v-bind="activeTab.props"
                  />
                </KeepAlive>
              </div>

              <TabNavigation
                :tabs="tabs"
                :active-tab-id="activeTabId"
                @select-tab="setActiveTab"
                @add-tab="handleAddDynamicTab"
                @remove-tab="removeTab"
              />

            </div>
          </div>

        </div>

      </div>

    </MainContainer>

    <!-- ============================================= -->
    <!-- GLOBAL SNACKBAR -->
    <!-- ============================================= -->

    <v-snackbar
      v-model="snackbar"
      :color="snackbarColor"
      :timeout="snackbarTimeout"
      location="bottom right"
      variant="elevated"
    >
      {{ snackbarMessage }}

      <template #actions>
        <v-btn
          variant="text"
          @click="snackbar = false"
        >
          Close
        </v-btn>
      </template>
    </v-snackbar>

    <!-- ============================================= -->
    <!-- GLOBAL GAS ACTIVITY POPUP -->
    <!-- ============================================= -->

    <GasActivityDialog />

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

.pane-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.right-pane-column {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  height: 100%;
  min-height: 0;
  min-width: 0;
  gap: 10px;
}

.right-pane-content {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  overflow: auto;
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