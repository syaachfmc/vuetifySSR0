<!-- File Name : ./components/layout/TabNavigation.vue -->



<script setup>
defineProps({
  tabs: { type: Array, required: true },
  activeTabId: { type: String, required: true }
})

const emit = defineEmits(['select-tab', 'add-tab', 'remove-tab'])
</script>

<template>
  <nav class="tab-navigation" aria-label="Workspace Tabs">
    <div class="tab-list">
      <div
        v-for="tab in tabs"
        :key="tab.id"
        class="tab-btn-wrapper"
      >
        <v-btn
          :variant="tab.id === activeTabId ? 'flat' : 'tonal'"
          :color="tab.id === activeTabId ? 'primary' : 'blue-grey-darken-1'"
          size="small"
          class="text-none font-weight-medium tab-button"
          :prepend-icon="tab.icon"
          @click="emit('select-tab', tab.id)"
        >
          {{ tab.title }}
          <template v-if="tab.closable" #append>
            <v-icon
              icon="mdi-close-circle"
              size="15"
              class="ml-1 close-tab-icon"
              @click.stop="emit('remove-tab', tab.id)"
            />
          </template>
        </v-btn>
      </div>
    </div>

    <v-btn
      size="small"
      variant="outlined"
      color="primary"
      prepend-icon="mdi-plus"
      class="text-none flex-shrink-0"
      @click="emit('add-tab')"
    >
      Tab Baru
    </v-btn>
  </nav>
</template>

<style scoped>
.tab-navigation {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

.tab-list {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
}

.close-tab-icon {
  opacity: 0.7;
  transition: opacity 0.15s;
}

.close-tab-icon:hover {
  opacity: 1;
}
</style>