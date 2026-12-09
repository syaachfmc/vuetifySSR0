// File Name : ./components/table/table_composables/useTableNavigation.js



import { nextTick } from 'vue'

// =====================================================
// CONFIGURATION
// =====================================================

const DEFAULT_DURATION = 300

// =====================================================
// CUSTOM SCROLL ANIMATION
// =====================================================

function smoothScrollTo(
  element,
  target,
  duration = DEFAULT_DURATION
) {
  const start = element.scrollTop
  const distance = target - start
  const startTime = performance.now()

  function animate(currentTime) {
    const elapsed = currentTime - startTime

    const progress = Math.min(
      elapsed / duration,
      1
    )

    // Ease-in-out
    const ease =
      progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2

    element.scrollTop =
      start + distance * ease

    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }

  requestAnimationFrame(animate)
}

// =====================================================
// TABLE NAVIGATION
// =====================================================

export function useTableNavigation(
  tableRef,
  {
    duration = DEFAULT_DURATION
  } = {}
) {

  async function goToRow(selectedId) {

    if (
      selectedId === null ||
      selectedId === undefined ||
      selectedId === ''
    ) {
      return false
    }

    await nextTick()

    const table = tableRef.value?.$el

    if (!table) {
      console.warn('Data table element tidak ditemukan')
      return false
    }

    const rows = table.querySelectorAll(
      'tbody tr[data-row-id]'
    )

    const targetRow = [...rows].find(
      row =>
        row.dataset.rowId === String(selectedId)
    )

    if (!targetRow) {
      console.warn('Selected row tidak ditemukan:', selectedId)
      return false
    }

    const scrollContainer = table.querySelector(
      '.v-table__wrapper'
    )

    if (!scrollContainer) {
      console.warn('Table scroll container tidak ditemukan')
      return false
    }

    // =================================================
    // CALCULATE TARGET POSITION
    // =================================================

    const rowRect = targetRow.getBoundingClientRect()

    const containerRect =
      scrollContainer.getBoundingClientRect()

    const targetPosition =
      scrollContainer.scrollTop +
      rowRect.top -
      containerRect.top -
      scrollContainer.clientHeight / 2 +
      targetRow.offsetHeight / 2

    // =================================================
    // ANIMATED SCROLL
    // =================================================

    smoothScrollTo(
      scrollContainer,
      Math.max(0, targetPosition),
      duration
    )

    return true
  }

  return {
    goToRow
  }
}
