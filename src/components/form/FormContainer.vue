<!-- File Name : ./components/form/FormContainer.vue -->


<script setup>
import { computed } from 'vue'
import UniversalInput from './UniversalInput.vue'

// =====================================================
// PROPS
// =====================================================

const props = defineProps({

  title: {
    type: String,
    default: 'Detail Form'
  },

  modelValue: {
    type: Object,
    default: () => ({})
  },

  fields: {
    type: Array,
    required: true
  },

  layout: {
    type: Array,
    required: false
  },

  disabled: {
    type: Boolean,
    default: false
  }

})

// =====================================================
// EMITS
// =====================================================

const emit = defineEmits([
  'update:modelValue',
  'save',
  'revert'
])

// =====================================================
// GRID COLUMN COUNT
// =====================================================

const gridColumnCount = computed(() => {

  if (!props.layout.length) return 1

  return Math.max(
    ...props.layout.map(row => row.length)
  )

})

// =====================================================
// GRID ENGINE
// =====================================================

const gridItems = computed(() => {

  const fieldMap = new Map(
    props.fields.map(field => [
      field.fieldID,
      field
    ])
  )

  const items = []

  props.layout.forEach((row, rowIndex) => {

    let colIndex = 0

    while (colIndex < row.length) {

      const cell = row[colIndex]

      // Blank cell / spacer
      if (!cell || cell === '#blank') {

        colIndex++
        continue

      }

      // Calculate colspan
      let colspan = 1

      while (
        colIndex + colspan < row.length &&
        row[colIndex + colspan] === ''
      ) {

        colspan++

      }

      // Find field from scheme
      const field = fieldMap.get(cell)

      // Ignore missing and hidden fields
      if (field && !field.inputHidden) {

        items.push({

          field,

          row: rowIndex + 1,

          column: colIndex + 1,

          colspan

        })

      }

      colIndex += colspan

    }

  })

  return items

})

// =====================================================
// UPDATE FIELD
// =====================================================

function updateField(fieldID, value) {

  emit('update:modelValue', {

    ...props.modelValue,

    [fieldID]: value

  })

}

</script>

<template>

  <section class="form-container">

    <!-- HEADER -->
    <div class="form-header">

      <div class="d-flex align-center ga-2">

        <v-icon
          icon="mdi-form-select"
          size="18"
          color="primary"
        />

        <span class="text-subtitle-2 font-weight-bold">
          {{ title }}
        </span>

      </div>

      <div class="d-flex align-center ga-2">

        <slot name="header-actions" />

        <v-btn
          size="x-small"
          variant="text"
          color="secondary"
          class="text-none"
          :disabled="disabled"
          @click="emit('revert')"
        >
        Revert
        </v-btn>

        <v-btn
          size="x-small"
          variant="flat"
          color="primary"
          prepend-icon="mdi-content-save-outline"
          class="text-none"
          :disabled="disabled"
          @click="emit('save')"
        >
          Apply Changes
        </v-btn>

      </div>

    </div>

    <!-- CSS GRID -->
    <div
      class="form-grid"
      :style="{
        gridTemplateColumns:
          `repeat(${gridColumnCount}, minmax(0, 1fr))`
      }"
    >

      <div
        v-for="item in gridItems"
        :key="item.field.fieldID"
        class="form-grid-item"
        :style="{
          gridColumn:
            `${item.column} / span ${item.colspan}`,

          gridRow: item.row,

          maxWidth:
            item.field.inputDefaultWidth || '100%'
        }"
      >

        <UniversalInput
          :model-value="
            modelValue?.[item.field.fieldID]
          "
          :field="{
            ...item.field,
            disabled:
              disabled || item.field.disabled
          }"
          @update:model-value="
            updateField(item.field.fieldID, $event)
          "
        />

      </div>

    </div>

  </section>

</template>

<style scoped>

.form-container {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 20px;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 6px;
}

.form-grid {
  display: grid;
  width: 100%;
  gap: 10px;
  align-items: center;
}

.form-grid-item {
  min-width: 0;
  width: 100%;
  padding: 20px;
}

</style>
