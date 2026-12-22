<!-- File Name : ./components/layout/AppHeader.vue -->


<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  projectID: {
    type: String,
    default: '25-1808'
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:projectID'])

const projectOptions = [
  '25-1808',
  '25-1812'
]
</script>

<template>
  <header class="app-header">
    <div class="d-flex align-center ga-3">
      <v-avatar color="primary" size="34" rounded="lg">
        <v-icon icon="mdi-view-dashboard-outline" size="20" />
      </v-avatar>

      <div>
        <h1 class="text-subtitle-1 font-weight-bold text-slate-800 leading-tight">
          {{ title }}
        </h1>

        <p v-if="subtitle" class="text-caption text-medium-emphasis mb-0">
          {{ subtitle }}
        </p>
      </div>

      <!-- Project Selector -->
      <v-select
        :model-value="projectID"
        @update:model-value="emit('update:projectID', $event)"
        :items="projectOptions"
        :disabled="disabled"
        label="Project ID"
        variant="outlined"
        density="compact"
        hide-details
        class="project-select"
        prepend-inner-icon="mdi-folder-outline"
      />
    </div>

    <div class="d-flex align-center ga-2">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.app-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  min-height: 52px;
}

.project-select {
  width: 155px;
  flex: 0 0 155px;
  margin-left: 12px;
}
</style>
