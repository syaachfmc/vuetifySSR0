<!-- File: src/components/table/SelectedRowInfo.vue -->


<script setup>
defineProps({
  label: {
    type: String,
    default: 'Selected Record'
  },

  selectedId: {
    type: [String, Number],
    default: null
  },

  disabled: {
    type: Boolean,
    default: false
  }
})



const emit = defineEmits(['go-to-selected'])
</script>

<template>
  <div class="d-flex align-center ga-2">
    <p class="mb-0">
      {{ label }}: {{ selectedId ?? '-' }}
    </p>

    <v-btn
      size="small"
      color="primary"
      variant="tonal"
      prepend-icon="mdi-crosshairs-gps"
      :disabled="disabled || selectedId == null"
      @click="emit('go-to-selected')"
    >
      Go to Selected
    </v-btn>
  </div>
</template>
