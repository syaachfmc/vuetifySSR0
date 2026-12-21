// File Name : ./components/table/table_composables/useTableNavigation.js


import { nextTick, onBeforeUnmount } from 'vue'

const DEFAULT_DURATION = 500

function createSmoothScroller() {
  let rafId = null

  function cancel() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  function scrollTo(element, target, duration = DEFAULT_DURATION) {
    cancel()
    if (!element) return

    const maxScroll = Math.max(0, element.scrollHeight - element.clientHeight)
    const clampedTarget = Math.min(Math.max(0, target), maxScroll)

    if (!duration || duration <= 0) {
      element.scrollTop = clampedTarget
      return
    }

    const start = element.scrollTop
    const distance = clampedTarget - start
    if (distance === 0) return

    const startTime = performance.now()

    function animate(currentTime) {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      const ease =
        progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2

      element.scrollTop = start + distance * ease

      if (progress < 1) {
        rafId = requestAnimationFrame(animate)
      } else {
        rafId = null
      }
    }

    rafId = requestAnimationFrame(animate)
  }

  return {
    scrollTo,
    cancel
  }
}

export function useTableNavigation(
  tableRef,
  {
    duration = DEFAULT_DURATION
  } = {}
) {
  const scroller = createSmoothScroller()

  onBeforeUnmount(() => {
    scroller.cancel()
  })

  function computeCenteredTarget(scrollContainer, rowEl) {
    const rowRect = rowEl.getBoundingClientRect()
    const containerRect = scrollContainer.getBoundingClientRect()

    return (
      scrollContainer.scrollTop +
      rowRect.top -
      containerRect.top -
      scrollContainer.clientHeight / 2 +
      rowEl.offsetHeight / 2
    )
  }

  async function findAndScrollToRow(selectedId, effectiveDuration, items = [], itemValue = 'id') {
    await nextTick()

    const comp = tableRef?.value
    const rootEl = comp?.$el ?? comp
    if (!rootEl) {
      return false
    }

    const escapedId =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(String(selectedId))
        : String(selectedId).replace(/"/g, '\\"')

    const scrollContainer =
      rootEl.querySelector('.v-table__wrapper') ?? rootEl
    if (!scrollContainer) {
      return false
    }

    // 1. Jika baris sudah ada di DOM, langsung smooth scroll dari posisi scrollTop sekarang
    const targetRow = rootEl.querySelector(`tbody tr[data-row-id="${escapedId}"]`)
    if (targetRow) {
      const targetPosition = computeCenteredTarget(scrollContainer, targetRow)
      scroller.scrollTo(scrollContainer, targetPosition, effectiveDuration)
      return true
    }

    // 2. Virtual table fallback: simpan scrollTop awal, lompatkan index agar row ter-render,
    //    hitung posisi target, lalu kembalikan scrollTop awal dan animasikan dengan smooth scroller
    if (Array.isArray(items) && items.length > 0) {
      const rowIndex = items.findIndex(
        row => String((row?.raw ?? row)?.[itemValue]) === String(selectedId)
      )

      if (rowIndex >= 0) {
        const previousScrollTop = scrollContainer.scrollTop

        if (typeof comp?.scrollToIndex === 'function') {
          comp.scrollToIndex(rowIndex, 'center')
          await nextTick()

          const renderedRow = rootEl.querySelector(`tbody tr[data-row-id="${escapedId}"]`)
          if (renderedRow) {
            const targetPosition = computeCenteredTarget(scrollContainer, renderedRow)
            scrollContainer.scrollTop = previousScrollTop
            scroller.scrollTo(scrollContainer, targetPosition, effectiveDuration)
            return true
          }
        }

        const avgRowHeight =
          scrollContainer.scrollHeight > 0
            ? scrollContainer.scrollHeight / items.length
            : 40
        const targetPosition =
          rowIndex * avgRowHeight - scrollContainer.clientHeight / 2 + avgRowHeight / 2
        scrollContainer.scrollTop = previousScrollTop
        scroller.scrollTo(scrollContainer, targetPosition, effectiveDuration)
        return true
      }
    }

    return false
  }

  async function goToRow(
    selectedId,
    {
      items = [],
      itemValue = 'id',
      itemsPerPage = 25,
      currentPage = 1,
      setPage = null,
      duration: callDuration
    } = {}
  ) {
    if (
      selectedId === null ||
      selectedId === undefined ||
      selectedId === ''
    ) {
      return false
    }

    const effectiveDuration = callDuration ?? duration

    const foundOnCurrentPage = await findAndScrollToRow(
      selectedId,
      effectiveDuration,
      items,
      itemValue
    )
    if (foundOnCurrentPage) {
      return true
    }

    if (typeof setPage === 'function' && Array.isArray(items) && items.length > 0) {
      const rowIndex = items.findIndex(
        row => String((row?.raw ?? row)?.[itemValue]) === String(selectedId)
      )

      if (rowIndex >= 0 && itemsPerPage > 0) {
        const targetPage = Math.floor(rowIndex / itemsPerPage) + 1
        if (targetPage !== currentPage) {
          setPage(targetPage)
          await nextTick()
          await nextTick()
          const foundAfterPageChange = await findAndScrollToRow(
            selectedId,
            effectiveDuration,
            items,
            itemValue
          )
          if (foundAfterPageChange) {
            return true
          }
        }
      }
    }

    return false
  }

  return {
    goToRow,
    cancelScroll: scroller.cancel
  }
}