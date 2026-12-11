<!-- File Name : ./components/table/table_maker/DataTable.vue -->

<script setup>
import { computed, ref, watch, nextTick, onBeforeUnmount, useSlots } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  headers: { type: Array, default: () => [] },
  scheme: { type: Array, default: () => [] },
  search: { type: String, default: '' },
  loading: { type: Boolean, default: false },
  loadingText: { type: String, default: 'Loading data...' },
  itemValue: { type: String, default: 'id' },
  selectedId: { type: [String, Number], default: null },
  density: { type: String, default: 'compact' },
  fixedHeader: { type: Boolean, default: true },
  hover: { type: Boolean, default: true },
  hideDefaultFooter: {
    type: Boolean,
    default: false
  },
  page: {
    type: Number,
    default: 1
  },
  itemsPerPage: {
    type: Number,
    default: 25
  },
  itemsPerPageOptions: {
    type: Array,
    default: () => [10, 25, 50, 100]
  },
  mainColumn: { type: String, default: '' },
  itemHeight: { type: [Number, Function], default: 36 },
  height: { type: [Number, String], default: '100%' }
})

const emit = defineEmits([
  'row-click',
  'update:visible-count',
  'update:page',
  'update:itemsPerPage'
])

const slots = useSlots()
const tableRef = ref(null)

// =====================================================
// INSTANT SELECTION HIGHLIGHT (DOM + REACTIVE SYNC)
// =====================================================

const activeSelectedId = ref(props.selectedId)
let lastHighlightedRow = null

function clearLastHighlight() {
  if (lastHighlightedRow && lastHighlightedRow.isConnected) {
    lastHighlightedRow.classList.remove('bg-blue-lighten-5', 'font-weight-medium')
    lastHighlightedRow.removeAttribute('data-selected')
  }
  lastHighlightedRow = null
}

function applyInstantHighlightDom(targetId, clickedRowEl = null) {
  if (clickedRowEl && lastHighlightedRow === clickedRowEl && targetId != null && targetId !== '') {
    return
  }

  clearLastHighlight()

  if (targetId == null || targetId === '') return

  let rowEl = clickedRowEl

  if (!rowEl) {
    const rootEl = tableRef.value?.$el ?? tableRef.value
    if (!rootEl) return
    const escapedId =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(String(targetId))
        : String(targetId).replace(/"/g, '\\"')
    rowEl = rootEl.querySelector(`tbody tr[data-row-id="${escapedId}"]`) ?? null
  }

  if (rowEl) {
    rowEl.classList.add('bg-blue-lighten-5', 'font-weight-medium')
    rowEl.setAttribute('data-selected', 'true')
    lastHighlightedRow = rowEl
  }
}

watch(
  () => props.selectedId,
  val => {
    activeSelectedId.value = val
    nextTick(() => {
      applyInstantHighlightDom(val)
    })
  },
  { immediate: true }
)

// =====================================================
// PAGINATION STATE (Sinkron dengan v-model parent)
// =====================================================

const internalPage = ref(props.page)
const internalItemsPerPage = ref(props.itemsPerPage)
const visibleRowCount = ref(0)

watch(
  () => props.page,
  val => {
    if (val != null && val !== internalPage.value) {
      internalPage.value = val
    }
  }
)

watch(
  () => props.itemsPerPage,
  val => {
    if (val != null && val !== internalItemsPerPage.value) {
      internalItemsPerPage.value = val
    }
  }
)

function setPage(newPage) {
  const safePage = Math.max(1, Math.min(pageCount.value, Number(newPage) || 1))
  internalPage.value = safePage
  emit('update:page', safePage)
}

function setItemsPerPage(newLimit) {
  const limit = Number(newLimit) || 25
  internalItemsPerPage.value = limit
  emit('update:itemsPerPage', limit)
  setPage(1)
}

const normalizedQuery = computed(() => props.search?.trim().toLowerCase() ?? '')

// Precompute searchable string per row saat `items` berubah (bukan saat `search` berubah)
const indexedRows = computed(() => {
  const rows = props.items
  if (!Array.isArray(rows) || rows.length === 0) return []

  const keys =
    tableHeaders.value.length > 0
      ? tableHeaders.value.map(h => h.key)
      : Object.keys(rows[0]?.raw ?? rows[0] ?? {})

  return rows.map(item => {
    const raw = item?.raw ?? item
    let haystack = ''
    for (let i = 0; i < keys.length; i++) {
      const val = raw?.[keys[i]]
      if (val != null) {
        haystack += ` ${String(val).toLowerCase()}`
      }
    }
    return { item, raw, haystack }
  })
})

const filteredRows = computed(() => {
  const q = normalizedQuery.value
  if (!q) return indexedRows.value
  return indexedRows.value.filter(entry => entry.haystack.includes(q))
})

const filteredTotalItems = computed(() => filteredRows.value.length)

watch(
  filteredTotalItems,
  count => {
    if (visibleRowCount.value !== count) {
      visibleRowCount.value = count
      emit('update:visible-count', count)
    }
  },
  { immediate: true }
)

const effectiveItemsPerPage = computed(() =>
  internalItemsPerPage.value < 0 ? Math.max(1, filteredTotalItems.value) : internalItemsPerPage.value
)

const pageCount = computed(() => {
  if (effectiveItemsPerPage.value <= 0) return 1
  return Math.max(1, Math.ceil(filteredTotalItems.value / effectiveItemsPerPage.value))
})

const paginationRangeText = computed(() => {
  const total = filteredTotalItems.value
  if (total === 0) return '0 of 0'

  const start = (internalPage.value - 1) * effectiveItemsPerPage.value + 1
  const end = Math.min(total, internalPage.value * effectiveItemsPerPage.value)
  return `${start}–${end} of ${total}`
})

watch(normalizedQuery, () => {
  if (internalPage.value !== 1) {
    setPage(1)
  }
})

watch(pageCount, newMax => {
  if (internalPage.value > newMax) {
    setPage(newMax)
  }
})

// =====================================================
// COLUMN WIDTH STATE (disimpan dalam angka px)
// =====================================================

const columnWidths = ref({})

const MIN_COLUMN_WIDTH = 40
const MAX_COLUMN_WIDTH = 600
const RESIZE_HANDLE_PX = 8

let resizingColumn = null
let startX = 0
let startWidth = 0
let currentWidth = 0
let resizeMoved = false
let pendingClickListener = null
let pendingClickTimer = null

function parseWidthToPx(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (trimmed.endsWith('px')) {
      const parsed = parseFloat(trimmed)
      return Number.isFinite(parsed) ? parsed : null
    }
  }
  return null
}

function clampWidth(width) {
  return Math.max(
    MIN_COLUMN_WIDTH,
    Math.min(MAX_COLUMN_WIDTH, Math.round(width))
  )
}

function clearPendingClickGuard() {
  if (pendingClickTimer) {
    clearTimeout(pendingClickTimer)
    pendingClickTimer = null
  }
  if (pendingClickListener) {
    window.removeEventListener('click', pendingClickListener, true)
    pendingClickListener = null
  }
}

// =====================================================
// DYNAMIC HEADERS (Lookup O(1) via Map)
// =====================================================

const schemeByFieldId = computed(() => {
  const map = new Map()
  for (const field of props.scheme) {
    if (field?.fieldID) map.set(field.fieldID, field)
  }
  return map
})

const tableHeaders = computed(() => {
  let headers = []

  if (props.scheme.length > 0) {
    headers = props.scheme
      .filter(field => !field.tableHidden)
      .map(field => ({
        title: field.fieldTitle,
        key: field.fieldID,
        sortable: field.tableSortable ?? true,
        ...(field.tableWidth ? { width: field.tableWidth } : {})
      }))
  } else if (props.headers.length > 0) {
    headers = [...props.headers]
  } else if (props.items.length > 0) {
    headers = Object.keys(props.items[0]?.raw ?? props.items[0]).map(key => ({
      title: key,
      key,
      sortable: true
    }))
  }

  if (props.mainColumn) {
    const index = headers.findIndex(
      header => header.key === props.mainColumn
    )

    if (index > 0) {
      const [mainHeader] = headers.splice(index, 1)
      headers.unshift(mainHeader)
    }
  }

  const schemeMap = schemeByFieldId.value
  const widthsMap = columnWidths.value

  return headers.map(header => {
    const field = schemeMap.get(header.key)
    const customPx = widthsMap[header.key]
    const width =
      customPx != null
        ? `${customPx}px`
        : (field?.tableWidth ?? header.width)

    return {
      ...header,
      ...(width ? { width } : {})
    }
  })
})

// =====================================================
// APPLY COLUMN WIDTH KE DOM
// =====================================================

function applyWidthToDom(table, index, widthPx, updateCells = true) {
  if (!table || index == null || index < 0) return

  const widthValue = `${widthPx}px`

  const col = table.querySelectorAll('colgroup col')[index]
  if (col) {
    col.style.width = widthValue
    col.style.minWidth = widthValue
    col.style.maxWidth = widthValue
  }

  const th = table.querySelectorAll('thead th')[index]
  if (th) {
    th.style.width = widthValue
    th.style.minWidth = widthValue
    th.style.maxWidth = widthValue
  }

  if (updateCells) {
    const rows = table.querySelectorAll('tbody tr')
    rows.forEach(row => {
      const cell = row.cells[index]
      if (!cell) return
      cell.style.width = widthValue
      cell.style.minWidth = widthValue
      cell.style.maxWidth = widthValue
    })
  }
}

async function reapplyAllCustomWidths() {
  await nextTick()
  const rootEl = tableRef.value?.$el ?? tableRef.value
  const table = rootEl?.querySelector?.('table')
  if (!table) return

  tableHeaders.value.forEach((header, index) => {
    const customPx = columnWidths.value[header.key]
    if (customPx != null) {
      applyWidthToDom(table, index, customPx, true)
    }
  })
}

watch(
  () => props.scheme,
  () => {
    columnWidths.value = {}
  }
)

watch(
  () => props.items,
  () => {
    if (Object.keys(columnWidths.value).length > 0) {
      reapplyAllCustomWidths()
    }
    if (activeSelectedId.value != null && activeSelectedId.value !== '') {
      nextTick(() => {
        applyInstantHighlightDom(activeSelectedId.value)
      })
    }
  },
  { flush: 'post' }
)

// =====================================================
// RESIZE HANDLERS
// =====================================================

function startColumnResize(event) {
  if (event.button !== 0) return

  const th = event.target.closest('th')
  if (!th) return

  const rect = th.getBoundingClientRect()
  if (event.clientX < rect.right - RESIZE_HANDLE_PX) return

  const table = th.closest('table')
  if (!table) return

  const index = th.cellIndex
  const header = tableHeaders.value[index]
  if (!header?.key) return

  event.preventDefault()
  event.stopPropagation()

  clearPendingClickGuard()

  const existingPx = columnWidths.value[header.key]
  const parsedPropPx = parseWidthToPx(header.width)
  const initialWidth = existingPx ?? parsedPropPx ?? rect.width

  resizingColumn = {
    th,
    table,
    index,
    key: header.key
  }

  startX = event.clientX
  startWidth = clampWidth(initialWidth)
  currentWidth = startWidth
  resizeMoved = false

  document.body.style.userSelect = 'none'
  document.body.style.cursor = 'col-resize'

  window.addEventListener('pointermove', moveColumnResize)
  window.addEventListener('pointerup', stopColumnResize)
  window.addEventListener('pointercancel', stopColumnResize)
}

function moveColumnResize(event) {
  if (!resizingColumn) return

  const delta = event.clientX - startX
  if (Math.abs(delta) > 2) {
    resizeMoved = true
  }

  if (!resizeMoved) return

  currentWidth = clampWidth(startWidth + delta)
  applyWidthToDom(
    resizingColumn.table,
    resizingColumn.index,
    currentWidth,
    false
  )
}

async function stopColumnResize() {
  if (!resizingColumn) return

  const resized = { ...resizingColumn }
  const finalWidth = currentWidth
  const didMove = resizeMoved

  resizingColumn = null

  document.body.style.userSelect = ''
  document.body.style.cursor = ''

  window.removeEventListener('pointermove', moveColumnResize)
  window.removeEventListener('pointerup', stopColumnResize)
  window.removeEventListener('pointercancel', stopColumnResize)

  if (!didMove) return

  columnWidths.value = {
    ...columnWidths.value,
    [resized.key]: finalWidth
  }

  const resizedTable = resized.table
  clearPendingClickGuard()

  pendingClickListener = function preventResizeClick(event) {
    if (resizedTable.contains(event.target)) {
      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation()
    }
    clearPendingClickGuard()
  }

  window.addEventListener('click', pendingClickListener, true)
  pendingClickTimer = setTimeout(clearPendingClickGuard, 250)

  await nextTick()
  applyWidthToDom(resized.table, resized.index, finalWidth, true)
}

async function autoFitColumn(event) {
  const th = event.target.closest('th')
  if (!th) return

  const rect = th.getBoundingClientRect()
  if (event.clientX < rect.right - RESIZE_HANDLE_PX) return

  event.preventDefault()
  event.stopPropagation()
  event.stopImmediatePropagation()

  const table = th.closest('table')
  if (!table) return

  const index = th.cellIndex
  const header = tableHeaders.value[index]
  if (!header?.key) return

  let maxWidth = th.scrollWidth

  const rows = table.querySelectorAll('tbody tr')
  rows.forEach(row => {
    const cell = row.cells[index]
    if (!cell) return

    const content = cell.querySelector('.cell-scroll')
    const contentWidth = content ? content.scrollWidth : cell.scrollWidth
    maxWidth = Math.max(maxWidth, contentWidth)
  })

  const fittedWidth = clampWidth(maxWidth + 24)

  columnWidths.value = {
    ...columnWidths.value,
    [header.key]: fittedWidth
  }

  await nextTick()
  applyWidthToDom(table, index, fittedWidth, true)
}

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', moveColumnResize)
  window.removeEventListener('pointerup', stopColumnResize)
  window.removeEventListener('pointercancel', stopColumnResize)
  clearPendingClickGuard()

  document.body.style.userSelect = ''
  document.body.style.cursor = ''
})

// =====================================================
// FIELD TYPES
// =====================================================

const visibleSchemeFields = computed(() =>
  props.scheme.filter(field => !field.tableHidden)
)

const numericFields = computed(() =>
  visibleSchemeFields.value.filter(field =>
    ['decimal', 'integer'].includes(field.fieldType)
  )
)

const multilineFields = computed(() =>
  visibleSchemeFields.value.filter(
    field => field.tableComponent === 'multiline'
  )
)

const linkFields = computed(() =>
  visibleSchemeFields.value.filter(field => field.tableComponent === 'link')
)

const dateFields = computed(() =>
  visibleSchemeFields.value.filter(field => field.tableComponent === 'date')
)

const managedSlotNames = computed(() => {
  const names = new Set()
  for (const f of multilineFields.value) names.add(`item.${f.fieldID}`)
  for (const f of linkFields.value) names.add(`item.${f.fieldID}`)
  for (const f of dateFields.value) names.add(`item.${f.fieldID}`)
  for (const f of numericFields.value) names.add(`item.${f.fieldID}`)
  return names
})

const forwardedSlotNames = computed(() =>
  Object.keys(slots).filter(name => !managedSlotNames.value.has(name))
)

// =====================================================
// FORMATTERS & HELPERS
// =====================================================

const monthFormatter = new Intl.DateTimeFormat('en-GB', { month: 'short' })
const decimalFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})
const integerFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0
})

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return String(value)
  }

  const day = String(date.getDate()).padStart(2, '0')
  const month = monthFormatter.format(date)

  return `${day} ${month} ${date.getFullYear()}`
}

function formatNumber(value, fieldType) {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  const number = Number(value)
  if (!Number.isFinite(number)) {
    return value
  }

  return fieldType === 'decimal'
    ? decimalFormatter.format(number)
    : integerFormatter.format(number)
}

function getSafeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return null
  }

  const trimmed = value.trim()
  const normalized = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`

  try {
    const url = new URL(normalized)
    if (!['http:', 'https:'].includes(url.protocol)) {
      return null
    }
    return url.href
  } catch {
    return null
  }
}

function openLink(value) {
  const url = getSafeUrl(value)
  if (!url) return

  window.open(url, '_blank', 'noopener,noreferrer')
}

function getRowProps({ item }) {
  const row = item?.raw ?? item
  const rowId = row?.[props.itemValue]

  const isSelected =
    rowId != null &&
    activeSelectedId.value != null &&
    String(rowId) === String(activeSelectedId.value)

  return {
    'data-row-id': rowId != null ? String(rowId) : '',
    class: isSelected
      ? 'bg-blue-lighten-5 font-weight-medium cursor-pointer'
      : 'cursor-pointer'
  }
}

function handleRowClick(event, payload) {
  const row =
    payload?.item?.raw ??
    payload?.item ??
    payload?.raw ??
    null

  const rowId = row?.[props.itemValue]
  const clickedTr = event?.target?.closest?.('tbody tr') ?? null

  if (rowId != null && rowId !== '') {
    activeSelectedId.value = rowId
    applyInstantHighlightDom(rowId, clickedTr)
  }

  emit('row-click', event, payload)
}

defineExpose({
  scrollToIndex: (...args) => tableRef.value?.scrollToIndex?.(...args),
  $el: computed(() => tableRef.value?.$el ?? tableRef.value)
})
</script>

<template>
  <div class="data-table-shell">
    <v-data-table-virtual
      ref="tableRef"
      :class="{
        'auto-width-table': true,
        'has-frozen-column': Boolean(mainColumn)
      }"
      :items="items"
      :headers="tableHeaders"
      :search="search"
      :loading="loading"
      :loading-text="loadingText"
      :item-value="itemValue"
      :item-height="itemHeight"
      :height="height"
      :density="density"
      :fixed-header="fixedHeader"
      :hover="hover"
      :row-props="getRowProps"
      @pointerdown.capture="startColumnResize"
      @dblclick.capture="autoFitColumn"
      @click:row="handleRowClick"
    >
      <!-- MULTILINE -->
      <template
        v-for="field in multilineFields"
        :key="field.fieldID"
        #[`item.${field.fieldID}`]="{ item }"
      >
        <div class="cell-scroll">
          {{ (item?.raw ?? item)?.[field.fieldID] ?? '-' }}
        </div>
      </template>

      <!-- LINK -->
      <template
        v-for="field in linkFields"
        :key="field.fieldID"
        #[`item.${field.fieldID}`]="{ item }"
      >
        <div class="cell-scroll">
          <v-tooltip text="Open document" location="top">
            <template #activator="{ props: tooltipProps }">
              <v-icon
                v-if="getSafeUrl((item?.raw ?? item)?.[field.fieldID])"
                v-bind="tooltipProps"
                icon="mdi-folder-open"
                color="primary"
                class="cursor-pointer"
                size="24"
                @click.stop="openLink((item?.raw ?? item)?.[field.fieldID])"
              />
            </template>
          </v-tooltip>
        </div>
      </template>

      <!-- DATE -->
      <template
        v-for="field in dateFields"
        :key="field.fieldID"
        #[`item.${field.fieldID}`]="{ item }"
      >
        <div class="cell-scroll">
          {{ formatDate((item?.raw ?? item)?.[field.fieldID]) }}
        </div>
      </template>

      <!-- NUMERIC -->
      <template
        v-for="field in numericFields"
        :key="field.fieldID"
        #[`item.${field.fieldID}`]="{ item }"
      >
        <div class="cell-scroll numeric-cell">
          {{
            formatNumber(
              (item?.raw ?? item)?.[field.fieldID],
              field.fieldType
            )
          }}
        </div>
      </template>

      <!-- FORWARD CUSTOM SLOTS -->
      <template
        v-for="slotName in forwardedSlotNames"
        :key="slotName"
        #[slotName]="slotProps"
      >
        <slot :name="slotName" v-bind="slotProps ?? {}" />
      </template>
    </v-data-table-virtual>

    <!-- CUSTOM PAGINATION BAR -->
    <div
      v-if="!hideDefaultFooter && filteredTotalItems > 0"
      class="table-pagination-bar d-flex flex-wrap align-center justify-space-between ga-3 px-4 py-2 border-t"
    >
      <div class="d-flex align-center ga-2 text-caption text-medium-emphasis">
        <span>Rows per page:</span>
        <v-select
          :model-value="internalItemsPerPage"
          :items="itemsPerPageOptions"
          density="compact"
          variant="outlined"
          hide-details
          class="rows-per-page-select"
          @update:model-value="setItemsPerPage"
        />
        <span class="ms-2">{{ paginationRangeText }}</span>
      </div>

      <v-pagination
        :model-value="internalPage"
        :length="pageCount"
        :total-visible="5"
        density="compact"
        size="small"
        rounded="circle"
        @update:model-value="setPage"
      />
    </div>
  </div>
</template>

<style scoped>
.data-table-shell {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

.table-pagination-bar {
  background-color: rgb(var(--v-theme-surface));
}

.rows-per-page-select {
  width: 84px;
}

.auto-width-table {
  width: 100%;
  min-width: 0;
}

.auto-width-table :deep(.v-table__wrapper) {
  width: 100%;
  overflow: auto;
  contain: strict;
}

.auto-width-table :deep(table) {
  table-layout: auto;
  width: max-content;
  min-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}

.auto-width-table :deep(th),
.auto-width-table :deep(td) {
  box-sizing: border-box;
  max-width: 600px;
  padding-left: 20px !important;
}

.auto-width-table :deep(tbody tr),
.auto-width-table :deep(tbody tr td) {
  transition: none !important;
}

.auto-width-table :deep(th .v-data-table-header__content) {
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.auto-width-table :deep(.cell-scroll) {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
  scrollbar-width: none;
}

.auto-width-table :deep(.cell-scroll::-webkit-scrollbar) {
  height: 0;
}

.auto-width-table :deep(.cell-scroll:hover),
.auto-width-table :deep(.cell-scroll:focus-within) {
  scrollbar-width: thin;
}

.auto-width-table :deep(.cell-scroll:hover::-webkit-scrollbar),
.auto-width-table :deep(.cell-scroll:focus-within::-webkit-scrollbar) {
  height: 6px;
}

.auto-width-table :deep(.cell-scroll:hover::-webkit-scrollbar-thumb),
.auto-width-table :deep(.cell-scroll:focus-within::-webkit-scrollbar-thumb) {
  background: #9e9e9e;
  border-radius: 6px;
}

.auto-width-table :deep(.numeric-cell) {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.auto-width-table.has-frozen-column :deep(th:first-child) {
  position: sticky !important;
  left: 0;
  z-index: 12 !important;
  background-color: rgb(var(--v-theme-surface)) !important;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.12);
}

.auto-width-table.has-frozen-column :deep(td:first-child) {
  position: sticky !important;
  left: 0;
  z-index: 4;
  background-color: rgb(var(--v-theme-surface)) !important;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.12);
}

.auto-width-table.has-frozen-column.v-table--hover :deep(tbody tr:hover td:first-child) {
  background-color: color-mix(
    in srgb,
    rgb(var(--v-theme-on-surface)) 4%,
    rgb(var(--v-theme-surface))
  ) !important;
}

.auto-width-table.has-frozen-column :deep(tr.bg-blue-lighten-5 td:first-child) {
  background-color: #e3f2fd !important;
}

.auto-width-table.has-frozen-column.v-table--hover :deep(tbody tr.bg-blue-lighten-5:hover td:first-child) {
  background-color: #d6ecfc !important;
}

.auto-width-table :deep(th) {
  position: relative;
}

.auto-width-table :deep(th::after) {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  width: 8px;
  height: 100%;
  cursor: col-resize;
  z-index: 10;
  touch-action: none;
}

.auto-width-table :deep(th:hover::after) {
  background: rgba(25, 118, 210, 0.25);
}
</style>