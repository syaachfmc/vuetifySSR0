<!-- File Name : ./components/dialogs/AddShipmentDialog.vue -->


<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  existingShipmentNos: {
    type: Array,
    default: () => []
  },
  projectId: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:modelValue',
  'submit'
])

const formRef = ref(null)
const shipmentNo = ref('')

const rules = {
  required: v => (v && v.trim().length > 0) || 'Nomor shipment wajib diisi',
  notDuplicate: v => {
    if (!v) return true
    const normalized = v.trim().toLowerCase()
    const isDup = props.existingShipmentNos.some(
      existing => String(existing ?? '').trim().toLowerCase() === normalized
    )
    return !isDup || 'Nomor shipment sudah ada di project ini'
  }
}

watch(
  () => props.modelValue,
  async isOpen => {
    if (isOpen) {
      shipmentNo.value = ''
      await nextTick()
      formRef.value?.resetValidation()
    }
  }
)

function closeDialog() {
  if (props.loading) return
  emit('update:modelValue', false)
}

async function handleSave() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  emit('submit', {
    ShipmentNo: shipmentNo.value.trim()
  })
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="420"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between py-3 px-4 bg-grey-lighten-5">
        <div class="d-flex align-center ga-2">
          <v-icon icon="mdi-ferry" color="primary" size="20" />
          <span class="text-subtitle-1 font-weight-bold">
            Add New Shipment
          </span>
        </div>

        <v-chip
          v-if="projectId"
          size="x-small"
          color="primary"
          variant="tonal"
        >
          Project: {{ projectId }}
        </v-chip>
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4 pb-2">
        <v-form ref="formRef" @submit.prevent="handleSave">
          <v-text-field
            v-model="shipmentNo"
            label="Shipment No"
            placeholder="Contoh: SHP-2026-001"
            prepend-inner-icon="mdi-barcode"
            variant="outlined"
            density="compact"
            autofocus
            clearable
            :disabled="loading"
            :rules="[rules.required, rules.notDuplicate]"
            @keydown.esc.prevent="closeDialog"
          />
        </v-form>
      </v-card-text>

      <v-divider />

      <v-card-actions class="px-4 py-3 justify-end ga-2">
        <v-btn
          variant="text"
          color="secondary"
          :disabled="loading"
          @click="closeDialog"
        >
          Batal
        </v-btn>

        <v-btn
          color="primary"
          variant="elevated"
          prepend-icon="mdi-check"
          :loading="loading"
          @click="handleSave"
        >
          Simpan
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>