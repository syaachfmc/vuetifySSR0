<!-- File Name : ./components/table/table_maker/DataTable.vue -->

<script setup>
import { computed, ref, watch, nextTick, onBeforeUnmount, useSlots } from 'vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  headers: { type: Array, default: () => [] },
  scheme: {
    type: Object,
    default: () => ({
      fields: []
    })
  },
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
  height: { type: [Number, String], default: '100%' },
  frozenColumnWidth: { type: [Number, String], default: null }
})

const emit = defineEmits([
  'row-click',
  'update:visible-count',
  'update:page',
  'update:itemsPerPage',
  'update:active-filter-count'
])

const slots = useSlots()
const tableRef = ref(null)

// =====================================================
// REACTIVE SELECTION
// =====================================================

const activeSelectedId = ref(props.selectedId)

watch(
  () => props.selectedId,
  val => {
    if (String(val ?? '') !== String(activeSelectedId.value ?? '')) {
      activeSelectedId.value = val
    }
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

// =====================================================
// COLUMN FILTER STATE (ALA GOOGLE SHEETS)
// =====================================================

const columnFilters = ref({})
const openFilterKey = ref(null)
const filterSearchText = ref('')
const draftText = ref('')
const draftSelectedValues = ref([])
const draftIncludeBlanks = ref(false)

function normalizeCellValue(val) {
  if (val === null || val === undefined || String(val).trim() === '') {
    return ''
  }
  return String(val).trim()
}

function isColumnFiltered(key) {
  const f = columnFilters.value[key]
  if (!f) return false
  return (
    Boolean(f.text?.trim()) ||
    Array.isArray(f.values) ||
    f.includeBlanks === false
  )
}

const activeFilterCount = computed(() =>
  Object.keys(columnFilters.value).filter(isColumnFiltered).length
)

watch(
  activeFilterCount,
  count => {
    emit('update:active-filter-count', count)
  },
  { immediate: true }
)

function getUniqueValuesForColumn(key) {
  const counts = new Map()
  let blankCount = 0

  for (const row of props.items ?? []) {
    const raw = row?.raw ?? row
    const norm = normalizeCellValue(raw?.[key])
    if (!norm) {
      blankCount++
    } else {
      counts.set(norm, (counts.get(norm) ?? 0) + 1)
    }
  }

  const options = Array.from(counts.entries())
    .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
    .map(([value, count]) => ({ value, count }))

  return { options, blankCount }
}

const activeFilterMeta = computed(() => {
  if (!openFilterKey.value) return { options: [], blankCount: 0 }
  return getUniqueValuesForColumn(openFilterKey.value)
})

const filteredChecklistOptions = computed(() => {
  const q = filterSearchText.value.trim().toLowerCase()
  const { options } = activeFilterMeta.value
  if (!q) return options
  return options.filter(opt => opt.value.toLowerCase().includes(q))
})

function handleMenuToggle(key, isOpen) {
  if (isOpen) {
    const existing = columnFilters.value[key]
    const { options, blankCount } = getUniqueValuesForColumn(key)

    openFilterKey.value = key
    filterSearchText.value = ''
    draftText.value = existing?.text ?? ''
    draftIncludeBlanks.value =
      existing?.includeBlanks !== undefined ? existing.includeBlanks : blankCount > 0
    draftSelectedValues.value = Array.isArray(existing?.values)
      ? [...existing.values]
      : options.map(o => o.value)
  } else if (openFilterKey.value === key) {
    openFilterKey.value = null
  }
}

function selectAllDraftValues() {
  const visibleValues = filteredChecklistOptions.value.map(opt => opt.value)
  const selected = new Set(draftSelectedValues.value)
  visibleValues.forEach(value => selected.add(value))
  draftSelectedValues.value = [...selected]

  if (activeFilterMeta.value.blankCount > 0) {
    draftIncludeBlanks.value = true
  }
}

function clearAllDraftValues() {
  const visibleValues = new Set(
    filteredChecklistOptions.value.map(opt => opt.value)
  )
  draftSelectedValues.value = draftSelectedValues.value.filter(
    value => !visibleValues.has(value)
  )

  if (activeFilterMeta.value.blankCount > 0) {
    draftIncludeBlanks.value = false
  }
}

function applyColumnFilter(key) {
  const { options, blankCount } = getUniqueValuesForColumn(key)
  const cleanText = draftText.value.trim()
  const allOptionsSelected =
    options.every(o => draftSelectedValues.value.includes(o.value))
  const blanksUnchanged = blankCount === 0 || draftIncludeBlanks.value === true

  const next = { ...columnFilters.value }

  if (!cleanText && allOptionsSelected && blanksUnchanged) {
    delete next[key]
  } else {
    next[key] = {
      text: cleanText,
      values: [...draftSelectedValues.value],
      includeBlanks: draftIncludeBlanks.value
    }
  }

  columnFilters.value = next
  openFilterKey.value = null
  setPage(1)
}

function clearColumnFilter(key) {
  const next = { ...columnFilters.value }
  delete next[key]
  columnFilters.value = next
  openFilterKey.value = null
  setPage(1)
}

function clearAllColumnFilters() {
  columnFilters.value = {}
  openFilterKey.value = null
  setPage(1)
}

const columnFilteredItems = computed(() => {
  const rows = props.items ?? []
  const activeEntries = Object.entries(columnFilters.value).filter(([k]) =>
    isColumnFiltered(k)
  )

  if (activeEntries.length === 0) return rows

  return rows.filter(row => {
    const raw = row?.raw ?? row
    return activeEntries.every(([key, f]) => {
      const norm = normalizeCellValue(raw?.[key])
      const isBlank = norm === ''

      if (f.text) {
        if (!norm.toLowerCase().includes(f.text.toLowerCase())) return false
      }

      if (Array.isArray(f.values)) {
        if (isBlank) {
          if (!f.includeBlanks) return false
        } else {
          if (!f.values.includes(norm)) return false
        }
      } else if (isBlank && f.includeBlanks === false) {
        return false
      }

      return true
    })
  })
})

// =====================================================
// SEARCH INDEX (Dihitung dari hasil columnFilteredItems)
// =====================================================

const indexedRows = computed(() => {
  const rows = columnFilteredItems.value

  if (!Array.isArray(rows) || rows.length === 0) {
    return []
  }

  const keys = props.scheme.fields.length > 0
    ? props.scheme.fields
      .filter(field => !field.tableHidden)
      .map(field => field.fieldID)
    : props.headers.length > 0
      ? props.headers.map(header => header.key)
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

    return {
      item,
      raw,
      haystack
    }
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
  for (const field of props.scheme.fields) {
    if (field?.fieldID) map.set(field.fieldID, field)
  }
  return map
})

const tableHeaders = computed(() => {
  let headers = []

  if (props.scheme.fields.length > 0) {
    headers = props.scheme.fields
      .filter(field => !field.tableHidden)
      .map(field => ({
        title: field.fieldTitle,
        key: field.fieldID,
        sortable: field.tableSortable ?? true,
        ...(field.TableDefaultWidth ?? field.tableWidth
          ? { width: field.TableDefaultWidth ?? field.tableWidth }
          : {})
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
    const isFrozen = props.mainColumn && header.key === props.mainColumn
    const frozenOverride =
      isFrozen && props.frozenColumnWidth != null
        ? (typeof props.frozenColumnWidth === 'number'
            ? `${props.frozenColumnWidth}px`
            : props.frozenColumnWidth)
        : null

    const width =
      customPx != null
        ? `${customPx}px`
        : (frozenOverride ?? field?.TableDefaultWidth ?? field?.tableWidth ?? header.width)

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

function applySchemeDefaultWidths() {
  const rootEl = tableRef.value?.$el ?? tableRef.value
  const table = rootEl?.querySelector?.('table')
  if (!table) return

  tableHeaders.value.forEach((header, index) => {
    const customPx = columnWidths.value[header.key]
    const parsedPx =
      customPx != null ? customPx : parseWidthToPx(header.width)

    if (parsedPx != null) {
      applyWidthToDom(table, index, clampWidth(parsedPx), true)
    }
  })
}

watch(
  () => props.scheme.fields,
  () => {
    columnWidths.value = {}
    columnFilters.value = {}
    openFilterKey.value = null
  }
)

watch(
  () => [props.scheme.fields, props.items, props.frozenColumnWidth],
  async () => {
    await nextTick()
    applySchemeDefaultWidths()
  },
  { immediate: true, flush: 'post' }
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
  props.scheme.fields.filter(field => !field.tableHidden)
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
  for (const h of tableHeaders.value) names.add(`header.${h.key}`)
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
    'data-selected': isSelected ? 'true' : 'false',
    class: 'dt-row cursor-pointer'
  }
}

function handleRowClick(event, payload) {
  const row =
    payload?.item?.raw ??
    payload?.item ??
    payload?.raw ??
    null

  const rowId = row?.[props.itemValue]

  if (
    rowId != null &&
    rowId !== '' &&
    String(rowId) !== String(activeSelectedId.value ?? '')
  ) {
    activeSelectedId.value = rowId
  }

  emit('row-click', event, payload)
}

function getFrozenColumnWidthPx() {
  if (!props.mainColumn) return null
  const rootEl = tableRef.value?.$el ?? tableRef.value
  const th = rootEl?.querySelector?.('thead th:first-child')
  if (!th) return null
  return Math.ceil(th.getBoundingClientRect().width)
}

defineExpose({
  scrollToIndex: (...args) => tableRef.value?.scrollToIndex?.(...args),
  clearAllColumnFilters,
  activeFilterCount,
  getFrozenColumnWidthPx,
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
      :items="columnFilteredItems"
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
      <!-- COLUMN HEADER + GSHEET-STYLE FILTER POPOVER -->
      <template
        v-for="header in tableHeaders"
        :key="`header-${header.key}`"
        #[`header.${header.key}`]="{ column, getSortIcon, isSorted }"
      >
        <div class="dt-header-cell">
          <span class="dt-header-title" :title="column.title">
            {{ column.title }}
          </span>

          <div class="dt-header-actions">
            <v-icon
              v-if="isSorted(column)"
              :icon="getSortIcon(column)"
              size="15"
              class="dt-sort-icon"
            />

            <v-menu
              :model-value="openFilterKey === header.key"
              :close-on-content-click="false"
              location="bottom end"
              offset="6"
              @update:model-value="handleMenuToggle(header.key, $event)"
            >
              <template #activator="{ props: menuProps }">
                <v-btn
                  v-bind="menuProps"
                  icon
                  size="x-small"
                  variant="text"
                  :color="isColumnFiltered(header.key) ? 'success' : 'default'"
                  class="dt-filter-btn"
                  :class="{ 'is-active': isColumnFiltered(header.key) }"
                  :title="isColumnFiltered(header.key) ? `Filter aktif: ${column.title}` : `Filter ${column.title}`"
                  @pointerdown.stop
                  @click.stop
                >
                  <v-icon
                    :icon="isColumnFiltered(header.key) ? 'mdi-filter' : 'mdi-filter-variant'"
                    size="15"
                  />
                </v-btn>
              </template>

              <v-card
                min-width="250"
                max-width="300"
                rounded="md"
                elevation="8"
                class="dt-filter-card"
                @pointerdown.stop
                @click.stop
              >
                <div class="d-flex align-center justify-space-between px-3 py-2 border-b bg-grey-lighten-5">
                  <span class="text-caption font-weight-bold text-truncate">
                    Filter: {{ column.title }}
                  </span>
                  <v-btn
                    icon="mdi-close"
                    size="x-small"
                    variant="text"
                    @click="openFilterKey = null"
                  />
                </div>

                <div class="pa-3 d-flex flex-column ga-2">
                  <v-text-field
                    v-model="draftText"
                    density="compact"
                    variant="outlined"
                    placeholder="Contains text..."
                    hide-details
                    clearable
                  />

                  <v-text-field
                    v-model="filterSearchText"
                    density="compact"
                    variant="outlined"
                    placeholder="Cari nilai di daftar..."
                    prepend-inner-icon="mdi-magnify"
                    hide-details
                    clearable
                    @click:clear="filterSearchText = ''"
                  />

                  <div class="d-flex align-center justify-space-between text-caption">
                    <div class="d-flex ga-2">
                      <a href="#" class="text-primary text-decoration-none" @click.prevent="selectAllDraftValues">
                        Select all
                      </a>
                      <span class="text-disabled">•</span>
                      <a href="#" class="text-primary text-decoration-none" @click.prevent="clearAllDraftValues">
                        Clear
                      </a>
                    </div>
                    <span class="text-medium-emphasis">
                      {{ draftSelectedValues.length + (draftIncludeBlanks ? 1 : 0) }} terpilih
                    </span>
                  </div>

                  <div class="dt-filter-list border rounded">
                    <label
                      v-if="activeFilterMeta.blankCount > 0"
                      class="dt-filter-item"
                    >
                      <input
                        v-model="draftIncludeBlanks"
                        type="checkbox"
                      />
                      <span class="text-medium-emphasis font-italic text-truncate">
                        (Blanks)
                      </span>
                      <span class="dt-filter-count">{{ activeFilterMeta.blankCount }}</span>
                    </label>

                    <label
                      v-for="opt in filteredChecklistOptions"
                      :key="opt.value"
                      class="dt-filter-item"
                    >
                      <input
                        v-model="draftSelectedValues"
                        type="checkbox"
                        :value="opt.value"
                      />
                      <span class="text-truncate" :title="opt.value">
                        {{ opt.value }}
                      </span>
                      <span class="dt-filter-count">{{ opt.count }}</span>
                    </label>

                    <div
                      v-if="filteredChecklistOptions.length === 0 && activeFilterMeta.blankCount === 0"
                      class="pa-3 text-center text-caption text-medium-emphasis"
                    >
                      Tidak ada nilai
                    </div>
                  </div>
                </div>

                <v-divider />

                <div class="d-flex align-center justify-space-between px-3 py-2">
                  <v-btn
                    size="x-small"
                    variant="text"
                    color="secondary"
                    :disabled="!isColumnFiltered(header.key)"
                    @click="clearColumnFilter(header.key)"
                  >
                    Reset
                  </v-btn>

                  <div class="d-flex ga-1">
                    <v-btn
                      size="x-small"
                      variant="text"
                      @click="openFilterKey = null"
                    >
                      Batal
                    </v-btn>
                    <v-btn
                      size="x-small"
                      color="primary"
                      variant="elevated"
                      @click="applyColumnFilter(header.key)"
                    >
                      OK
                    </v-btn>
                  </div>
                </div>
              </v-card>
            </v-menu>
          </div>
        </div>
      </template>

      <!-- MULTILINE -->
      <template v-for="field in multilineFields" :key="field.fieldID" #[`item.${field.fieldID}`]="{ item }">
        <div class="cell-scroll">
          {{ (item?.raw ?? item)?.[field.fieldID] ?? '-' }}
        </div>
      </template>

      <!-- LINK -->
      <template v-for="field in linkFields" :key="field.fieldID" #[`item.${field.fieldID}`]="{ item }">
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
      <template v-for="field in dateFields" :key="field.fieldID" #[`item.${field.fieldID}`]="{ item }">
        <div class="cell-scroll">
          {{ formatDate((item?.raw ?? item)?.[field.fieldID]) }}
        </div>
      </template>

      <!-- NUMERIC -->
      <template v-for="field in numericFields" :key="field.fieldID" #[`item.${field.fieldID}`]="{ item }">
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
      <template v-for="slotName in forwardedSlotNames" :key="slotName" #[slotName]="slotProps">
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
  padding-left: 16px !important;
  padding-right: 10px !important;
}

.dt-header-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-width: 0;
  width: 100%;
}

.dt-header-title {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.dt-header-actions {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 2px;
}

.dt-filter-btn {
  width: 22px !important;
  height: 22px !important;
  opacity: 0.55;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}

.dt-header-cell:hover .dt-filter-btn,
.dt-filter-btn.is-active {
  opacity: 1;
}

.dt-filter-btn.is-active {
  background-color: rgba(22, 163, 74, 0.12);
}

.dt-filter-list {
  max-height: 200px;
  overflow-y: auto;
  background-color: #ffffff;
}

.dt-filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  font-size: 12px;
  cursor: pointer;
  user-select: none;
}

.dt-filter-item:hover {
  background-color: #f1f5f9;
}

.dt-filter-item input[type='checkbox'] {
  flex: 0 0 auto;
  cursor: pointer;
}

.dt-filter-count {
  margin-left: auto;
  font-size: 11px;
  color: #64748b;
}

.auto-width-table :deep(tbody tr),
.auto-width-table :deep(tbody tr td) {
  transition: none !important;
}

.auto-width-table :deep(tbody tr.dt-row[data-selected='true']) {
  background-color: #e3f2fd !important;
  font-weight: 500;
}

.auto-width-table.v-table--hover :deep(tbody tr.dt-row[data-selected='true']:hover) {
  background-color: #d6ecfc !important;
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

.auto-width-table.has-frozen-column :deep(tr.dt-row[data-selected='true'] td:first-child) {
  background-color: #e3f2fd !important;
}

.auto-width-table.has-frozen-column.v-table--hover :deep(tbody tr.dt-row[data-selected='true']:hover td:first-child) {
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