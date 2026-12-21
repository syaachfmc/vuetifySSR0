// File Name : ./composables/useResizable.js



import { ref, computed } from 'vue'

export function useResizable({
  initialLeftPercent = 55,
  minPercent = 20,
  maxPercent = 80
} = {}) {
  const leftPercent = ref(initialLeftPercent)
  const isDragging = ref(false)
  const containerRef = ref(null)

  const rightPercent = computed(() => 100 - leftPercent.value)

  const leftPaneStyle = computed(() => ({
    flex: `0 0 calc(${leftPercent.value}% - 4px)`,
    minWidth: '0px'
  }))

  const rightPaneStyle = computed(() => ({
    flex: `1 1 calc(${rightPercent.value}% - 4px)`,
    minWidth: '0px'
  }))

  function startResize(event) {
    if (!containerRef.value) return
    isDragging.value = true

    // Mengunci pointer agar drag tetap mulus meski kursor keluar dari garis splitter
    event.target.setPointerCapture?.(event.pointerId)

    const containerRect = containerRef.value.getBoundingClientRect()

    const onPointerMove = (moveEvent) => {
      if (!isDragging.value) return
      const offsetX = moveEvent.clientX - containerRect.left
      let newPercent = (offsetX / containerRect.width) * 100

      // Clamp antara minPercent dan maxPercent
      newPercent = Math.max(minPercent, Math.min(maxPercent, newPercent))
      leftPercent.value = Number(newPercent.toFixed(2))
    }

    const onPointerUp = (upEvent) => {
      isDragging.value = false
      upEvent.target.releasePointerCapture?.(upEvent.pointerId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
  }

  function resetSplit() {
    leftPercent.value = initialLeftPercent
  }

  return {
    containerRef,
    leftPercent,
    rightPercent,
    isDragging,
    leftPaneStyle,
    rightPaneStyle,
    startResize,
    resetSplit
  }
}