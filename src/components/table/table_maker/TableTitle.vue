<!-- File Name : ./components/table/table_maker/TableTitle.vue -->


<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  recordCount: { type: Number, default: null }
})
</script>

<template>
  <div class="table-title-bar">
    <div class="d-flex align-center ga-2 overflow-hidden">
      <span class="text-subtitle-2 font-weight-bold text-truncate">
        {{ title }}
      </span>
      <v-chip
        v-if="recordCount !== null"
        size="x-small"
        color="secondary"
        variant="flat"
      >
        {{ recordCount }} rows
      </v-chip>
      <span v-if="subtitle" class="text-caption text-medium-emphasis text-truncate">
        — {{ subtitle }}
      </span>
    </div>
    <div class="d-flex align-center ga-1">
      <slot name="header-right" />
    </div>
  </div>
</template>

<style scoped>
.table-title-bar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background-color: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  min-height: 40px;
}
</style>