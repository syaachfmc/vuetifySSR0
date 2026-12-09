
<!-- src/components/form/UniversalInput.vue -->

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
  }
})

const emit = defineEmits(['update:modelValue'])

// =====================================================
// FIELD CONFIGURATION
// =====================================================

const inputType = computed(() => {
  return props.field.inputComponent || 'text'
})

const inputLabel = computed(() => {
  return props.field.fieldTitle || props.field.fieldID
})

const inputReadonly = computed(() => {
  return props.field.inputReadOnly || false
})

const inputDisabled = computed(() => {
  return props.field.disabled || false
})

const inputBold = computed(() => {
  return props.field.inputBold || false
})

const inputClass = computed(() => ({
  'input-bold': inputBold.value
}))

// =====================================================
// UPDATE
// =====================================================

function updateValue(value) {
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
    :class="[inputClass, 'italic-hint']"    
    :hint="field.fieldDescription"
    :persistent-hint="false"
    density="compact"
    variant="underlined"
    hide-details="auto"
    clearable 
    @update:model-value="updateValue"
  />

  <!-- DATEPICKER -->
  <v-date-input
    v-else-if="inputType === 'datepicker'"
    :model-value="modelValue"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :class="[inputClass, 'italic-hint']"
    :hint="field.fieldDescription"
    :persistent-hint="false" 
    density="compact"
    variant="underlined"
    hide-details="auto"
    clearable 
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
    :class="[inputClass, 'italic-hint']"
    density="compact"
    variant="outlined"
    hide-details="auto"
    clearable 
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
    :class="[inputClass, 'italic-hint']"
    density="compact"
    variant="outlined"
    hide-details="auto"
    clearable 
    @update:model-value="updateValue"
  />

  <!-- TEXTAREA -->
  <v-textarea
    v-else-if="inputType === 'textarea'"
    :model-value="modelValue"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :class="[inputClass, 'italic-hint']"
    :hint="field.fieldDescription"
    :rows="2"
    density="compact"
    variant="outlined"
    hide-details="auto"
    clearable 
    @update:model-value="updateValue"
  />

  <!-- SWITCH -->
  <v-switch
    v-else-if="inputType === 'switch'"
    :model-value="Boolean(modelValue)"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    color="primary"
    density="compact"
    hide-details
    clearable 
    @update:model-value="updateValue"
  />

  <!-- CHECKBOX -->
  <v-checkbox
    v-else-if="inputType === 'checkbox'"
    :model-value="Boolean(modelValue)"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    color="primary"
    density="compact"
    hide-details
    clearable 
    @update:model-value="updateValue"
  />

  <!-- FALLBACK -->
  <v-text-field
    v-else
    :model-value="modelValue"
    :label="inputLabel"
    :readonly="inputReadonly"
    :disabled="inputDisabled"
    :class="[inputClass, 'italic-hint']"
    density="compact"
    variant="outlined"
    hide-details="auto"
    clearable 
    @update:model-value="updateValue"
  />

</template>

<style scoped>

.input-bold {
  font-weight: 700;
}

.input-bold :deep(input),
.input-bold :deep(textarea),
.input-bold :deep(.v-field__input),
.input-bold :deep(.v-select__selection-text) {
  font-weight: 700;
}

.italic-hint :deep(.v-messages__message) {
  font-style: italic;
  font-size: 11px;
  color: #032134;
}

</style>
