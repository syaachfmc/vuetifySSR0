// File Name : ./composables/useResizable.js

import { ref, computed, onBeforeUnmount } from 'vue'

export function useResizable({
  direction = 'horizontal', // 'horizontal' | 'vertical'
  initialPercent,
  initialLeftPercent = 55,
  minPercent = 20,
  maxPercent = 80
} = {}) {
  const isVertical = direction === 'vertical'
  const startPercent = initialPercent ?? initialLeftPercent

  const primaryPercent = ref(startPercent)
  const fixedPx = ref(null)
  const isDragging = ref(false)
  const containerRef = ref(null)

  let activeListeners = null

  const secondaryPercent = computed(() => 100 - primaryPercent.value)

  const leftPaneStyle = computed(() => {
    if (fixedPx.value != null) {
      return isVertical
        ? {
            flex: `0 0 ${fixedPx.value}px`,
            height: `${fixedPx.value}px`,
            minHeight: '0px'
          }
        : {
            flex: `0 0 ${fixedPx.value}px`,
            width: `${fixedPx.value}px`,
            minWidth: '0px'
          }
    }

    return isVertical
      ? {
          flex: `0 0 calc(${primaryPercent.value}% - 4px)`,
          minHeight: '0px'
        }
      : {
          flex: `0 0 calc(${primaryPercent.value}% - 4px)`,
          minWidth: '0px'
        }
  })

  const rightPaneStyle = computed(() =>
    isVertical
      ? {
          flex: `1 1 calc(${secondaryPercent.value}% - 4px)`,
          minHeight: '0px'
        }
      : {
          flex: `1 1 calc(${secondaryPercent.value}% - 4px)`,
          minWidth: '0px'
        }
  )

  function setFixedPx(px) {
    const num = Number(px)
    fixedPx.value = Number.isFinite(num) && num > 0 ? Math.round(num) : null
  }

  function clearFixedPx() {
    fixedPx.value = null
  }

  function cleanupListeners(pointerId, target) {
    if (activeListeners) {
      window.removeEventListener('pointermove', activeListeners.onPointerMove)
      window.removeEventListener('pointerup', activeListeners.onPointerUp)
      activeListeners = null
    }
    if (target && pointerId !== undefined) {
      target.releasePointerCapture?.(pointerId)
    }
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }

  function startResize(event) {
    if (!containerRef.value) return

    clearFixedPx()
    cleanupListeners(event.pointerId, event.target)
    isDragging.value = true

    const captureTarget = event.target
    const pointerId = event.pointerId
    captureTarget.setPointerCapture?.(pointerId)

    document.body.style.cursor = isVertical ? 'row-resize' : 'col-resize'
    document.body.style.userSelect = 'none'

    const containerRect = containerRef.value.getBoundingClientRect()

    const onPointerMove = (moveEvent) => {
      if (!isDragging.value) return

      const offset = isVertical
        ? moveEvent.clientY - containerRect.top
        : moveEvent.clientX - containerRect.left
      const total = isVertical ? containerRect.height : containerRect.width
      if (!total) return

      let newPercent = (offset / total) * 100
      newPercent = Math.max(minPercent, Math.min(maxPercent, newPercent))
      primaryPercent.value = Number(newPercent.toFixed(2))
    }

    const onPointerUp = () => {
      isDragging.value = false
      cleanupListeners(pointerId, captureTarget)
    }

    activeListeners = { onPointerMove, onPointerUp }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  function resetSplit() {
    clearFixedPx()
    primaryPercent.value = startPercent
  }

  onBeforeUnmount(() => {
    isDragging.value = false
    cleanupListeners()
  })

  return {
    containerRef,
    leftPercent: primaryPercent,
    rightPercent: secondaryPercent,
    isDragging,
    leftPaneStyle,
    rightPaneStyle,
    setFixedPx,
    clearFixedPx,
    startResize,
    resetSplit
  }
}