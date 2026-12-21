<!-- File Name : ./components/dialogs/AddDialog.vue -->

<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Add New Data'
  },
  icon: {
    type: String,
    default: 'mdi-database-plus-outline'
  },
  fieldKey: {
    type: String,
    default: 'name'
  },
  fieldLabel: {
    type: String,
    default: 'Name'
  },
  fieldIcon: {
    type: String,
    default: 'mdi-barcode'
  },
  placeholder: {
    type: String,
    default: ''
  },
  existingValues: {
    type: Array,
    default: () => []
  },
  requiredMessage: {
    type: String,
    default: 'Field ini wajib diisi'
  },
  duplicateMessage: {
    type: String,
    default: 'Data ini sudah ada di project ini'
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
const inputValue = ref('')

const rules = {
  required: v => (v && String(v).trim().length > 0) || props.requiredMessage,
  notDuplicate: v => {
    if (!v) return true
    const normalized = String(v).trim().toLowerCase()
    const isDup = (props.existingValues ?? []).some(
      existing => String(existing ?? '').trim().toLowerCase() === normalized
    )
    return !isDup || props.duplicateMessage
  }
}

watch(
  () => props.modelValue,
  async isOpen => {
    if (isOpen) {
      inputValue.value = ''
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
  const result = await formRef.value?.validate?.()
  if (!result?.valid) return

  const trimmed = String(inputValue.value ?? '').trim()
  if (!trimmed) return

  emit('submit', {
    [props.fieldKey]: trimmed,
    value: trimmed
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
          <v-icon :icon="icon" color="primary" size="20" />
          <span class="text-subtitle-1 font-weight-bold">
            {{ title }}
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
            v-model="inputValue"
            :label="fieldLabel"
            :placeholder="placeholder"
            :prepend-inner-icon="fieldIcon"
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