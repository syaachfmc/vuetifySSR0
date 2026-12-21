<!-- File Name : ./components/table/table_maker/TableStatusCell.vue -->


<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: [String, Number],
    default: '-'
  },
  colors: {
    type: Object,
    default: () => ({
      Delivered: 'success',
      'In Transit': 'info',
      Booked: 'warning',
      Pending: 'warning',
      Completed: 'success',
      Cancelled: 'error',
      Active: 'success',
      Inactive: 'grey'
    })
  }
})

const color = computed(() => props.colors[props.value] || 'grey')
</script>

<template>
  <v-chip
    size="x-small"
    :color="color"
    variant="tonal"
  >
    {{ value || '-' }}
  </v-chip>
</template>