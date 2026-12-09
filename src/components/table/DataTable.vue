<!-- File:  components\table\DataTable.vue  -->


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
  <v-data-table :items="items" :headers="tableHeaders" :search="search" :loading="loading" :loading-text="loadingText"
    :item-value="itemValue" :density="density" :fixed-header="fixedHeader" :hover="hover"
    :hide-default-footer="hideDefaultFooter" :items-per-page="itemsPerPage" :row-props="getRowProps"
    @update:current-items="handleCurrentItems" @click:row="handleRowClick">
    <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </v-data-table>
</template>
