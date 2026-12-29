<!-- File Name : ./components/form/FormContainer.vue -->

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useAppStore } from '../../stores/appStore.js'
import UniversalInput from './UniversalInput.vue'

const store = useAppStore()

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
  },

  // Threshold lebar container (px) untuk mode 1 kolom
  singleColumnBreakpoint: {
    type: Number,
    default: 900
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
// CONTAINER RESIZE OBSERVER (1 KOLOM JIKA < 900px)
// =====================================================

const formWrapperRef = ref(null)
const formWidth = ref(0)
let resizeObserver = null

const isSingleColumn = computed(
  () => formWidth.value > 0 && formWidth.value < props.singleColumnBreakpoint
)

onMounted(() => {
  if (!formWrapperRef.value || typeof ResizeObserver === 'undefined') return

  resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (entry) {
      formWidth.value = entry.contentRect.width
    }
  })

  resizeObserver.observe(formWrapperRef.value)
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})

// =====================================================
// GRID COLUMN COUNT
// =====================================================

const gridColumnCount = computed(() => {
  if (!props.layout?.length) return 1

  return Math.max(
    ...props.layout.map(row => row.length)
  )
})

const effectiveGridTemplateColumns = computed(() => {
  if (isSingleColumn.value) {
    return 'minmax(0, 1fr)'
  }

  return `repeat(${gridColumnCount.value}, minmax(0, 1fr))`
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
  const seenFieldIds = new Set()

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
        if (isSingleColumn.value) {
          if (seenFieldIds.has(field.fieldID)) {
            colIndex += colspan
            continue
          }
          seenFieldIds.add(field.fieldID)
        }

        const resolvedOptions =
          Array.isArray(field.dropdownOptions) && field.dropdownOptions.length > 0
            ? field.dropdownOptions
            : store.getDropdownOptions(field.dropdownSource)

        items.push({
          field: {
            ...field,
            dropdownOptions: resolvedOptions
          },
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
  <div
    ref="formWrapperRef"
    class="form-wrapper"
  >

    <!-- ================================================= -->
    <!-- FORM CONTENT (SCROLLABLE) -->
    <!-- ================================================= -->

    <section class="form-container">

      <!-- CSS GRID -->
      <div
        class="form-grid"
        :class="{ 'is-single-column': isSingleColumn }"
        :style="{
          gridTemplateColumns: effectiveGridTemplateColumns
        }"
      >
        <div
          v-for="item in gridItems"
          :key="item.field.fieldID"
          class="form-grid-item"
          :style="
            isSingleColumn
              ? {
                  gridColumn: '1 / -1',
                  maxWidth: '100%'
                }
              : {
                  gridColumn: `${item.column} / span ${item.colspan}`,
                  gridRow: item.row,
                  maxWidth: item.field.inputDefaultWidth || '100%'
                }
          "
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

    </section>

    <!-- ================================================= -->
    <!-- FOOTER (FIXED OUTSIDE SCROLL AREA) -->
    <!-- ================================================= -->

    <div
      v-if="showHeader || showActions"
      class="form-footer"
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

  </div>
</template>

<style scoped>

/* ===================================================== */
/* MAIN WRAPPER */
/* ===================================================== */

.form-wrapper {
  display: flex;
  flex-direction: column;

  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;

  width: 100%;
  height: 100%;

  gap: 10px;
  padding: 20px;

  background-color: #ffffff;

  border: 1px solid #cbd5e1;
  border-radius: 6px;

  overflow: hidden;
}

/* ===================================================== */
/* FORM CONTENT */
/* ===================================================== */

.form-container {
  flex: 1 1 auto;

  min-width: 0;
  min-height: 0;

  width: 100%;

  overflow-y: auto;
  overflow-x: hidden;
}

/* ===================================================== */
/* CSS GRID */
/* ===================================================== */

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

.form-grid.is-single-column .form-grid-item {
  padding: 10px 4px;
}

/* ===================================================== */
/* FOOTER */
/* ===================================================== */

.form-footer {
  flex: 0 0 auto;

  display: flex;
  align-items: center;
  justify-content: space-between;

  min-width: 0;
  width: 100%;

  gap: 10px;

  background-color: #f8fafc;

  border: 1px solid #e2e8f0;
  border-radius: 6px;

  padding: 8px 14px;
}

</style>