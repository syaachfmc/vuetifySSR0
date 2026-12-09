<!-- File Name : ./components/table/table_maker/DataTable.vue -->



<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },

  headers: {
    type: Array,
    default: () => []
  },

  scheme: {
    type: Array,
    default: () => []
  },

  search: {
    type: String,
    default: ''
  },

  loading: {
    type: Boolean,
    default: false
  },

  loadingText: {
    type: String,
    default: 'Loading data...'
  },

  itemValue: {
    type: String,
    default: 'id'
  },

  selectedId: {
    type: [String, Number],
    default: null
  },

  density: {
    type: String,
    default: 'compact'
  },

  fixedHeader: {
    type: Boolean,
    default: true
  },

  hover: {
    type: Boolean,
    default: true
  },

  hideDefaultFooter: {
    type: Boolean,
    default: true
  },

  itemsPerPage: {
    type: Number,
    default: -1
  }
})

const emit = defineEmits([
  'row-click',
  'update:visible-count'
])

// =====================================================
// DYNAMIC HEADERS FROM SCHEME
// =====================================================

const tableHeaders = computed(() => {

  if (props.scheme.length > 0) {

    return props.scheme

      .filter(field => !field.tableHidden)

      .map(field => ({
        title: field.fieldTitle,
        key: field.fieldID,
        sortable: field.tableSortable ?? true
      }))

  }

  // Fallback: explicit headers
  if (props.headers.length > 0) {
    return props.headers
  }

  // Fallback: automatic headers
  if (!props.items.length) {
    return []
  }

  return Object.keys(props.items[0]).map(key => ({
    title: key,
    key,
    sortable: true
  }))

})

// =====================================================
// LINK FIELDS
// =====================================================

const linkFields = computed(() => {

  return props.scheme.filter(
    field =>
      field.tableComponent === 'link' &&
      !field.tableHidden
  )

})

// =====================================================
// DATE FIELDS
// =====================================================

const dateFields = computed(() => {

return props.scheme.filter(
  field =>
    field.tableComponent === 'date' &&
    !field.tableHidden
)

})

// =====================================================
// FORMAT DATE (dd mmm yyyy)
// =====================================================

function formatDate(value) {

if (!value) return '-'

const date = new Date(value)

// Kalau value-nya bukan tanggal valid, balikin teks aslinya biar gak error
if (Number.isNaN(date.getTime())) {
  return String(value)
}

const day = String(date.getDate()).padStart(2, '0')
const month = date.toLocaleString('en-GB', { month: 'short' })
const year = date.getFullYear()

return `${day} ${month} ${year}`

}

// =====================================================
// VALIDATE URL
// =====================================================

function getSafeUrl(value) {

  if (typeof value !== 'string' || !value.trim()) {
    return null
  }

  try {

    const url = new URL(value)

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null
    }

    return url.href

  } catch {
    return null
  }

}

// =====================================================
// OPEN LINK
// =====================================================

function openLink(value) {

  const url = getSafeUrl(value)

  if (!url) return

  window.open(
    url,
    '_blank',
    'noopener,noreferrer'
  )

}

// =====================================================
// VISIBLE COUNT
// =====================================================

function handleCurrentItems(items) {
  emit('update:visible-count', items.length)
}

// =====================================================
// ROW PROPS
// =====================================================

function getRowProps({ item }) {

  const row = item?.raw ?? item
  const rowId = row?.[props.itemValue]

  const isSelected =
    rowId != null &&
    props.selectedId != null &&
    String(rowId) === String(props.selectedId)

  return {
    'data-row-id': String(rowId ?? ''),

    class: isSelected
      ? 'bg-blue-lighten-5 font-weight-medium cursor-pointer'
      : 'cursor-pointer'
  }

}

// =====================================================
// ROW CLICK
// =====================================================

function handleRowClick(event, payload) {
  emit('row-click', event, payload)
}

</script>

<template>

  <v-data-table
    :items="items"
    :headers="tableHeaders"
    :search="search"
    :loading="loading"
    :loading-text="loadingText"
    :item-value="itemValue"
    :density="density"
    :fixed-header="fixedHeader"
    :hover="hover"
    :hide-default-footer="hideDefaultFooter"
    :items-per-page="itemsPerPage"
    :row-props="getRowProps"
    @update:current-items="handleCurrentItems"
    @click:row="handleRowClick"
  >

    <!-- =============================================== -->
    <!-- LINK COMPONENT -->
    <!-- =============================================== -->

    <template
      v-for="field in linkFields"
      :key="field.fieldID"
      #[`item.${field.fieldID}`]="{ item }"
    >

      <v-tooltip text="Open document" location="top">

        <template #activator="{ props: tooltipProps }">

          <v-icon
            v-bind="tooltipProps"
            icon="mdi-folder-open"
            color="primary"
            class="cursor-pointer"
            size="small"
            @click.stop="openLink(
              (item?.raw ?? item)?.[field.fieldID]
            )"
          />

        </template>

      </v-tooltip>

    </template>

<!-- =============================================== -->
    <!-- DATE COMPONENT                                  -->
    <!-- =============================================== -->

    <template
      v-for="field in dateFields"
      :key="field.fieldID"
      #[`item.${field.fieldID}`]="{ item }"
    >

      <span class="text-no-wrap">
        {{ formatDate((item?.raw ?? item)?.[field.fieldID]) }}
      </span>

    </template>
    
    
    <!-- =============================================== -->
    <!-- FORWARD CUSTOM SLOTS -->
    <!-- =============================================== -->

    <template
      v-for="(_, slotName) in $slots"
      :key="slotName"
      #[slotName]="slotProps"
    >

      <slot
        :name="slotName"
        v-bind="slotProps ?? {}"
      />

    </template>

  </v-data-table>

</template>
