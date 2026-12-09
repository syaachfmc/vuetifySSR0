<!-- File Name : ./tabs/Tab01X.vue -->

<script setup>
import { computed, watch, ref } from 'vue'
import { useAppStore } from '../stores/appStore.js'
import FormContainer from '../components/form/FormContainer.vue'
import { shipments_scheme } from '../components/table/table_templates/Table_Shipment/Data_Shipment.js'


// =====================================================
// STORE
// =====================================================

const store = useAppStore()
const formData = ref({})
watch(
  () => store.selectedShipment,
  (row) => {
    formData.value = row ? { ...row } : {}
  },
  { immediate: true }
)


// =====================================================
// SHIPMENT TAB GRID CONFIGURATION
// =====================================================

const tab_shipmentLayout = [
['ShipmentNo', '', 'MasterRef', 'CombinedShipmentCode'],
['ShipmentDescription', '', 'SIDate', 'ShipmentType'],
['', 'PONo', '', 'POAddendum'],
['', '', 'ShipmentArrangedBy', ''],
['PackingListFile', 'PONo', '', '']
]

// =====================================================
// SELECTED SHIPMENT
// =====================================================

const selectedShipment = computed(() => store.selectedShipment)


// =====================================================
// HANDLER FUNCTIONS
// =====================================================

function handleSaveForm() {
  if (!formData.value?.id) return

  store.updateShipment(formData.value)
}

function handleResetForm() {
  if (store.selectedShipment) {
    formData.value = {
      ...store.selectedShipment
    }
  }
}

</script>

<template>
  <div class="tab-shipment">
    <FormContainer 
    v-if="selectedShipment" 
    v-model="formData" 
    :title="`Edit Shipment: ${formData.id || '-'}`"
    :fields="shipments_scheme" 
    :layout="tab_shipmentLayout" 
    :disabled="false" 
    @save="handleSaveForm"
    @revert="handleResetForm" />

    <div v-else class="empty-state">
      <span>
        No shipment selected. Please select a shipment from the list.
      </span>
    </div>
  </div>
</template>

<style scoped>
.tab-shipment {
  width: 100%;
  height: 100%;
  overflow: auto;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  color: #888;
}
</style>
