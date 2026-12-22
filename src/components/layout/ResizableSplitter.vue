<!-- File Name : ./components/layout/ResizableSplitter.vue -->

<script setup>
defineProps({
  isDragging: { type: Boolean, default: false },
  orientation: {
    type: String,
    default: 'horizontal',
    validator: (v) => ['horizontal', 'vertical'].includes(v)
  }
})

const emit = defineEmits(['start-resize', 'reset-split'])
</script>

<template>
  <div
    class="resizable-splitter"
    :class="[`is-${orientation}`, { 'is-dragging': isDragging }]"
    :title="
      orientation === 'vertical'
        ? 'Drag untuk mengubah tinggi panel (Double-click untuk reset)'
        : 'Drag untuk mengubah lebar panel (Double-click untuk reset)'
    "
    @pointerdown="emit('start-resize', $event)"
    @dblclick="emit('reset-split')"
  >
    <div class="splitter-handle">
      <span class="dot" />
      <span class="dot" />
      <span class="dot" />
    </div>
  </div>
</template>

<style scoped>
.resizable-splitter {
  flex: 0 0 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: col-resize;
  user-select: none;
  touch-action: none;
  position: relative;
  z-index: 10;
  transition: background-color 0.15s ease;
  border-radius: 4px;
}

.resizable-splitter.is-vertical {
  cursor: row-resize;
  width: 100%;
  margin: 2px 0;
}

.resizable-splitter:hover,
.resizable-splitter.is-dragging {
  background-color: rgba(25, 118, 210, 0.14);
}

.splitter-handle {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 6px 2px;
  background-color: #cbd5e1;
  border-radius: 4px;
  transition: background-color 0.15s ease;
}

.resizable-splitter.is-vertical .splitter-handle {
  flex-direction: row;
  padding: 2px 6px;
}

.resizable-splitter:hover .splitter-handle,
.resizable-splitter.is-dragging .splitter-handle {
  background-color: #1976d2;
}

.dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background-color: #ffffff;
}

@media (max-width: 768px) {
  .resizable-splitter {
    display: none;
  }
}
</style>