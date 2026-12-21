<!-- File Name : ./components/layout/TabHeader.vue -->



<script setup>
defineProps({
  title: { type: String, required: true },
  icon: { type: String, default: 'mdi-folder-table-outline' },
  badgeText: { type: String, default: '' }
})
</script>

<template>
  <div class="tab-header">
    <div class="d-flex align-center ga-2">
      <v-icon :icon="icon" color="primary" size="20" />
      <span class="text-subtitle-2 font-weight-bold text-uppercase tracking-wide">
        {{ title }}
      </span>
      <v-chip
        v-if="badgeText"
        size="x-small"
        color="primary"
        variant="tonal"
        class="font-weight-medium"
      >
        {{ badgeText }}
      </v-chip>
    </div>
    <div class="d-flex align-center ga-2">
      <slot name="extra" />
    </div>
  </div>
</template>

<style scoped>
.tab-header {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
}
</style>