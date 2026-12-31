// File Name : ./composables/useInitialFrozenWidth.js

import { nextTick, onMounted, ref, watch } from 'vue'

export function useInitialFrozenWidth({
  tableRef,
  itemsRef,
  setFixedPx,
  clearFixedPx,
  bufferPx = 0
}) {
  const isCollapsedToFrozen = ref(false)
  let appliedOnce = false

  async function measureFrozenWidthPx() {
    await nextTick()

    const comp = tableRef?.value
    const frozenPx =
      comp?.getFrozenColumnWidthPx?.() ??
      comp?.$el?.querySelector?.('thead th:first-child')?.getBoundingClientRect?.().width

    if (!frozenPx) return null

    return Math.ceil(frozenPx) + bufferPx
  }

  async function applyFrozenWidth() {
    if (appliedOnce) return

    const targetPx = await measureFrozenWidthPx()
    if (!targetPx) return

    setFixedPx(targetPx)
    isCollapsedToFrozen.value = true
    appliedOnce = true
  }

  async function collapseToFrozenWidth() {
    const targetPx = await measureFrozenWidthPx()
    if (!targetPx) return false

    setFixedPx(targetPx)
    isCollapsedToFrozen.value = true
    appliedOnce = true
    return true
  }

  function expandFromFrozen() {
    clearFixedPx()
    isCollapsedToFrozen.value = false
  }

  function resetInitialFrozenWidth() {
    appliedOnce = false
    isCollapsedToFrozen.value = false
    clearFixedPx()
    applyFrozenWidth()
  }

  onMounted(applyFrozenWidth)

  watch(
    () => itemsRef?.value?.length,
    (len) => {
      if (len > 0 && !appliedOnce) {
        applyFrozenWidth()
      }
    }
  )

  return {
    isCollapsedToFrozen,
    applyFrozenWidth,
    collapseToFrozenWidth,
    expandFromFrozen,
    resetInitialFrozenWidth
  }
}