// File Name : ./composables/useSplitterToggle.js

import { computed, nextTick, ref } from 'vue'
import { useResizable } from './useResizable.js'
import { useInitialFrozenWidth } from './useInitialFrozenWidth.js'

export function useSplitterToggle({
  tableRef,
  itemsRef,
  direction = 'horizontal',
  initialPercent,
  initialLeftPercent = 60,
  minPercent = 5,
  maxPercent = 75,
  bufferPx = 0
} = {}) {
  const isLeftFullWidth = ref(false)

  const {
    containerRef,
    leftPercent,
    rightPercent,
    isDragging,
    leftPaneStyle: baseLeftPaneStyle,
    rightPaneStyle: baseRightPaneStyle,
    setFixedPx,
    clearFixedPx,
    startResize,
    resetSplit
  } = useResizable({
    direction,
    initialPercent,
    initialLeftPercent,
    minPercent,
    maxPercent
  })

  const {
    isCollapsedToFrozen,
    applyFrozenWidth,
    collapseToFrozenWidth,
    expandFromFrozen,
    resetInitialFrozenWidth
  } = useInitialFrozenWidth({
    tableRef,
    itemsRef,
    setFixedPx,
    clearFixedPx,
    bufferPx
  })

  const leftPaneStyle = computed(() => {
    if (isLeftFullWidth.value) {
      return direction === 'vertical'
        ? {
            flex: '1 1 100%',
            height: '100%',
            maxHeight: '100%',
            minHeight: '0px'
          }
        : {
            flex: '1 1 100%',
            width: '100%',
            maxWidth: '100%',
            minWidth: '0px'
          }
    }
    return baseLeftPaneStyle.value
  })

  const rightPaneStyle = computed(() => {
    if (isLeftFullWidth.value) {
      return {
        display: 'none'
      }
    }
    return baseRightPaneStyle.value
  })

  function handleStartResize(event) {
    // Saat mode full-width aktif, abaikan pointerdown/single-click agar tidak
    // kembali ke lebar sebelum melebar; keluar full-width hanya via double-click.
    if (isLeftFullWidth.value) {
      event?.preventDefault?.()
      return
    }

    expandFromFrozen()
    startResize(event)
  }

  async function handleToggleSplit() {
    if (!isLeftFullWidth.value) {
      clearFixedPx()
      isLeftFullWidth.value = true
      return
    }

    isLeftFullWidth.value = false
    await nextTick()

    const applied = await collapseToFrozenWidth()
    if (!applied) {
      resetSplit()
    }
  }

  function resetSplitState() {
    isLeftFullWidth.value = false
    resetInitialFrozenWidth()
  }

  return {
    containerRef,
    leftPercent,
    rightPercent,
    isDragging,
    isLeftFullWidth,
    isCollapsedToFrozen,
    leftPaneStyle,
    rightPaneStyle,
    setFixedPx,
    clearFixedPx,
    applyFrozenWidth,
    collapseToFrozenWidth,
    expandFromFrozen,
    resetInitialFrozenWidth,
    resetSplit,
    resetSplitState,
    handleStartResize,
    handleToggleSplit
  }
}