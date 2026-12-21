<!-- File Name : ./components/dialogs/ConfirmDeleteDialog.vue -->

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Konfirmasi Hapus'
  },
  itemLabel: {
    type: String,
    default: ''
  },
  projectId: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:modelValue',
  'confirm'
])

function closeDialog(loading) {
  if (loading) return
  emit('update:modelValue', false)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="420"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card rounded="lg">
      <v-card-title class="d-flex align-center justify-space-between py-3 px-4 bg-red-lighten-5">
        <div class="d-flex align-center ga-2">
          <v-icon icon="mdi-alert-circle-outline" color="error" size="20" />
          <span class="text-subtitle-1 font-weight-bold text-error">
            {{ title }}
          </span>
        </div>

        <v-chip
          v-if="projectId"
          size="x-small"
          color="error"
          variant="tonal"
        >
          Project: {{ projectId }}
        </v-chip>
      </v-card-title>

      <v-divider />

      <v-card-text class="pt-4 pb-3">
        <div class="text-body-2">
          Yakin mau menghapus data ini secara permanen dari Google Sheets?
        </div>

        <div
          v-if="itemLabel"
          class="mt-3 pa-2 rounded bg-grey-lighten-4 border text-body-2 font-weight-medium"
        >
          {{ itemLabel }}
        </div>
      </v-card-text>

      <v-divider />

      <v-card-actions class="px-4 py-3 justify-end ga-2">
        <v-btn
          variant="text"
          color="secondary"
          :disabled="loading"
          @click="closeDialog(loading)"
        >
          Batal
        </v-btn>

        <v-btn
          color="error"
          variant="elevated"
          prepend-icon="mdi-delete-outline"
          :loading="loading"
          @click="emit('confirm')"
        >
          Hapus
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>