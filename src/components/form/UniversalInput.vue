<!-- File Name : ./components/form/UniversalInput.vue -->

<script setup>
import { computed } from 'vue'

// =====================================================
// PROPS
// =====================================================

const props = defineProps({
  modelValue: {
    type: [String, Number, Boolean, Array, Object],
    default: ''
  },

  field: {
    type: Object,
    required: true
  },

  rules: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue'])

// =====================================================
// FIELD CONFIGURATION
// =====================================================

const isFormulated = computed(() => Boolean(props.field.formulated))

const inputType = computed(() => {
  return props.field.inputComponent || 'text'
})

const inputLabel = computed(() => {
  return props.field.fieldTitle || props.field.fieldID
})

const inputReadonly = computed(() => {
  return Boolean(props.field.inputReadOnly) || isFormulated.value
})

const inputDisabled = computed(() => {
  return Boolean(props.field.disabled)
})

const inputBold = computed(() => {
  return Boolean(props.field.inputBold)
})

const inputClass = computed(() => ({
  'input-bold': inputBold.value,
  'formulated-field': isFormulated.value
}))

// dateModelValue

const dateModelValue = computed(() => {
  const value = props.modelValue

  if (value === null || value === undefined || value === '') {
    return null
  }

  // Sudah berupa Date
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value
  }

  // Google Sheets date serial number
  if (
    (typeof value === 'number' || /^\d+(\.\d+)?$/.test(String(value))) &&
    Number.isFinite(Number(value))
  ) {
    const serial = Number(value)
    const date = new Date(1899, 11, 30)
    date.setDate(date.getDate() + Math.floor(serial))

    return date
  }

  // ISO date string: YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
    const [year, month, day] = String(value).split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  const date = new Date(value)

  return isNaN(date.getTime()) ? null : date
})


// =====================================================
// UPDATE
// =====================================================

function updateValue(value) {
  if (isFormulated.value) return
  emit('update:modelValue', value)
}
</script>

<template>
 <!-- TEXT / STRING / NUMBER -->
<v-text-field
  v-if="['text', 'string', 'number'].includes(inputType)"
  :model-value="modelValue"
  :label="inputLabel"
  :type="inputType === 'number' ? 'number' : 'text'"
  :readonly="inputReadonly"
  :disabled="inputDisabled"
  :rules="rules"
  :class="[inputClass, 'italic-hint']"
  :hint="isFormulated ? 'Auto-calculated by Sheet formula' : field.fieldDescription"
  :persistent-hint="isFormulated"
  density="compact"
  variant="underlined"
  hide-details="auto"
  :clearable="!inputReadonly"
  @update:model-value="updateValue"
/>

<!-- DATEPICKER -->
<v-date-input
  v-else-if="inputType === 'datepicker'"
  :model-value="dateModelValue"
  :label="inputLabel"
  :readonly="inputReadonly"
  :disabled="inputDisabled"
  :rules="rules"
  :class="[inputClass, 'italic-hint']"
  :hint="isFormulated ? 'Auto-calculated by Sheet formula' : field.fieldDescription"
  :persistent-hint="isFormulated"
  density="compact"
  variant="underlined"
  hide-details="auto"
  :clearable="!inputReadonly"
  @update:model-value="updateValue"
/>

  <!-- SELECT -->
  <v-select
    v-else-if="inputType === 'select'"
    :model-value="modelValue"
    :label="inputLabel"
    :items="field.dropdownOptions || []"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :rules="rules"
    :class="[inputClass, 'italic-hint']"
    density="compact"
    variant="outlined"
    hide-details="auto"
    :clearable="!inputReadonly"
    @update:model-value="updateValue"
  />

  <!-- AUTOCOMPLETE -->
  <v-autocomplete
    v-else-if="inputType === 'autocomplete'"
    :model-value="modelValue"
    :label="inputLabel"
    :items="field.dropdownOptions || []"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :rules="rules"
    :class="[inputClass, 'italic-hint']"
    density="compact"
    variant="outlined"
    hide-details="auto"
    :clearable="!inputReadonly"
    @update:model-value="updateValue"
  />

  <!-- TEXTAREA -->
  <v-textarea
    v-else-if="inputType === 'textarea'"
    :model-value="modelValue"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :rules="rules"
    :class="[inputClass, 'italic-hint']"
    :hint="isFormulated ? 'Auto-calculated by Sheet formula' : field.fieldDescription"
    :persistent-hint="isFormulated"
    :rows="2"
    density="compact"
    variant="outlined"
    hide-details="auto"
    :clearable="!inputReadonly"
    @update:model-value="updateValue"
  />

  <!-- SWITCH -->
  <v-switch
    v-else-if="inputType === 'switch'"
    :model-value="Boolean(modelValue)"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled || isFormulated"
    color="primary"
    density="compact"
    hide-details
    @update:model-value="updateValue"
  />

  <!-- CHECKBOX -->
  <v-checkbox
    v-else-if="inputType === 'checkbox'"
    :model-value="Boolean(modelValue)"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled || isFormulated"
    color="primary"
    density="compact"
    hide-details
    @update:model-value="updateValue"
  />

  <!-- COMBOBOX -->
  <v-combobox
    v-else-if="inputType === 'combobox'"
    :model-value="modelValue"
    :label="inputLabel"
    :items="field.dropdownOptions || []"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :rules="rules"
    :class="[inputClass, 'italic-hint']"
    density="compact"
    variant="outlined"
    hide-details="auto"
    :clearable="!inputReadonly"
    @update:model-value="updateValue"
  />

  <!-- FALLBACK -->
  <v-text-field
    v-else
    :model-value="modelValue"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :rules="rules"
    :class="[inputClass, 'italic-hint']"
    density="compact"
    variant="outlined"
    hide-details="auto"
    :clearable="!inputReadonly"
    @update:model-value="updateValue"
  />
</template>

<style scoped>
.formulated-field :deep(.v-field) {
  background-color: #f8fafc;
}
</style>