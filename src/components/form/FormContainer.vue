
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
    default: () => []
  },

  disabled: {
    type: Boolean,
    default: false
  },

  saving: {
    type: Boolean,
    default: false
  },

  // Show / Hide Header
  showHeader: {
    type: Boolean,
    default: true
  },

  // Show / Hide Action Buttons
  showActions: {
    type: Boolean,
    default: true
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
  if (!props.layout?.length) return 1

  return Math.max(...props.layout.map(row => row.length))
})

// =====================================================
// GRID ENGINE
// =====================================================

const gridItems = computed(() => {
  const fieldMap = new Map(
    props.fields.map(field => [field.fieldID, field])
  )

  const items = []

  ;(props.layout || []).forEach((row, rowIndex) => {
    let colIndex = 0

    while (colIndex < row.length) {
      const cell = row[colIndex]

      if (!cell || cell === '#blank') {
        colIndex++
        continue
      }

      let colspan = 1

      while (
        colIndex + colspan < row.length &&
        row[colIndex + colspan] === ''
      ) {
        colspan++
      }

      const field = fieldMap.get(cell)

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
  const field = props.fields.find(
    f => f.fieldID === fieldID
  )

  if (field?.formulated) return

  emit('update:modelValue', {
    ...props.modelValue,
    [fieldID]: value
  })
}
</script>

<template>
  <section class="form-container">

    <!-- ================================================= -->
    <!-- CSS GRID -->
    <!-- ================================================= -->

    <div
      class="form-grid"
      :style="{
        gridTemplateColumns: `repeat(${gridColumnCount}, minmax(0, 1fr))`
      }"
    >
      <div
        v-for="item in gridItems"
        :key="item.field.fieldID"
        class="form-grid-item"
        :style="{
          gridColumn: `${item.column} / span ${item.colspan}`,
          gridRow: item.row,
          maxWidth: item.field.inputDefaultWidth || '100%'
        }"
      >
        <UniversalInput
          :model-value="modelValue?.[item.field.fieldID]"
          :field="{
            ...item.field,
            disabled: disabled || saving || item.field.disabled
          }"
          @update:model-value="
            updateField(item.field.fieldID, $event)
          "
        />
      </div>
    </div>

    <!-- ================================================= -->
    <!-- HEADER & ACTIONS (BOTTOM) -->
    <!-- ================================================= -->

    <div
      v-if="showHeader || showActions"
      class="form-header"
    >

      <!-- TITLE -->
      <div
        v-if="showHeader"
        class="d-flex align-center ga-2"
      >
        <v-icon
          icon="mdi-form-select"
          size="18"
          color="primary"
        />

        <span class="text-subtitle-2 font-weight-bold">
          {{ title }}
        </span>
      </div>

      <!-- ACTION BUTTONS -->
      <div
        v-if="showActions"
        class="d-flex align-center ga-1"
      >

        <slot name="header-actions" />

        <!-- Revert -->
        <v-tooltip
          text="Revert Changes"
          location="top"
        >
          <template #activator="{ props: tooltipProps }">
            <v-btn
              v-bind="tooltipProps"
              size="x-small"
              color="secondary"
              variant="tonal"
              class="text-none"
              :disabled="disabled || saving"
              @click="emit('revert')"
            >
              <v-icon
                icon="mdi-undo-variant"
                size="20"
              />
            </v-btn>
          </template>
        </v-tooltip>

        <!-- Save -->
        <v-tooltip
          text="Save Changes"
          location="top"
        >
          <template #activator="{ props: tooltipProps }">
            <v-btn
              v-bind="tooltipProps"
              size="x-small"
              color="primary"
              variant="tonal"
              class="text-none"
              :loading="saving"
              :disabled="disabled || saving"
              @click="emit('save')"
            >
              <v-icon
                icon="mdi-content-save-outline"
                size="20"
              />
            </v-btn>
          </template>
        </v-tooltip>

      </div>
    </div>

  </section>
</template>

<style scoped>
.form-container {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px 14px;
  margin-top: auto;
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
