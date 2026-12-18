// File Name : ./stores/gasActivityStore.js

import { computed, reactive, ref } from 'vue'

const activities = reactive(new Map())
const isDialogVisible = ref(false)
let hideTimer = null

const activeList = computed(() => Array.from(activities.values()))

const totalCount = computed(() => activeList.value.length)
const runningCount = computed(
  () => activeList.value.filter(item => item.status === 'loading').length
)
const hasError = computed(
  () => activeList.value.some(item => item.status === 'error')
)

const isActive = computed(() => runningCount.value > 0)

function clearHideTimer() {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

function startActivity({
  id,
  label = 'Memproses data...',
  detail = '',
  method = 'GET'
}) {
  clearHideTimer()

  const activityId = id || `${method}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

  activities.set(activityId, {
    id: activityId,
    label,
    detail,
    method,
    status: 'loading',
    message: '',
    startedAt: Date.now()
  })

  isDialogVisible.value = true
  return activityId
}

function finishActivity(activityId, { status = 'success', message = '' } = {}) {
  const item = activities.get(activityId)
  if (!item) return

  item.status = status
  item.message = message
  item.finishedAt = Date.now()

  // Kalau semua aktivitas sudah selesai:
  // - Jika ada error, JANGAN auto-hide; biarkan user baca dan klik "Tutup"
  // - Jika semua sukses, tutup otomatis setelah jeda singkat
  if (runningCount.value === 0) {
    clearHideTimer()

    if (hasError.value) {
      isDialogVisible.value = true
      return
    }

    hideTimer = setTimeout(() => {
      if (runningCount.value === 0 && !hasError.value) {
        isDialogVisible.value = false
        activities.clear()
      }
    }, 700)
  }
}

function closeActivityDialog() {
  clearHideTimer()
  isDialogVisible.value = false
  if (runningCount.value === 0) {
    activities.clear()
  }
}

export function useGasActivity() {
  return {
    isDialogVisible,
    isActive,
    activeList,
    totalCount,
    runningCount,
    hasError,
    startActivity,
    finishActivity,
    closeActivityDialog
  }
}