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
const hasRetryableError = computed(
  () =>
    activeList.value.some(
      item => item.status === 'error' && typeof item.retryFn === 'function'
    )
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
  method = 'GET',
  attempt = 0,
  maxRetries = 0,
  retryFn = null,
  cancelFn = null
}) {
  clearHideTimer()

  const activityId =
    id || `${method}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

  const existing = activities.get(activityId)

  activities.set(activityId, {
    id: activityId,
    label,
    detail,
    method,
    status: 'loading',
    message: '',
    attempt,
    maxRetries,
    isRetrying: false,
    retryFn: retryFn ?? existing?.retryFn ?? null,
    cancelFn: cancelFn ?? null,
    startedAt: Date.now(),
    finishedAt: null
  })

  isDialogVisible.value = true
  return activityId
}

function updateActivity(activityId, patch = {}) {
  const item = activities.get(activityId)
  if (!item) return

  if (patch.label !== undefined) item.label = patch.label
  if (patch.detail !== undefined) item.detail = patch.detail
  if (patch.status !== undefined) item.status = patch.status
  if (patch.message !== undefined) item.message = patch.message
  if (patch.attempt !== undefined) item.attempt = patch.attempt
  if (patch.maxRetries !== undefined) item.maxRetries = patch.maxRetries
  if (patch.isRetrying !== undefined) item.isRetrying = patch.isRetrying
  if (patch.retryFn !== undefined) item.retryFn = patch.retryFn
  if (patch.cancelFn !== undefined) item.cancelFn = patch.cancelFn

  if (patch.status === 'loading') {
    clearHideTimer()
    isDialogVisible.value = true
  }
}

function finishActivity(activityId, { status = 'success', message = '', retryFn } = {}) {
  const item = activities.get(activityId)
  if (!item) return

  item.status = status
  item.message = message
  item.isRetrying = false
  item.cancelFn = null
  item.finishedAt = Date.now()
  if (retryFn !== undefined) {
    item.retryFn = retryFn
  }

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

function cancelActivity(activityId) {
  const item = activities.get(activityId)
  if (!item) return

  if (typeof item.cancelFn === 'function') {
    item.cancelFn()
  }

  item.status = 'error'
  item.isRetrying = false
  item.cancelFn = null
  item.message = '[CANCELLED] Dibatalkan oleh user.'
  item.finishedAt = Date.now()
  isDialogVisible.value = true
}

async function retryActivity(activityId) {
  const item = activities.get(activityId)
  if (!item || typeof item.retryFn !== 'function') return

  clearHideTimer()
  item.status = 'loading'
  item.isRetrying = false
  item.attempt = 0
  item.message = 'Menjalankan retry manual...'
  isDialogVisible.value = true

  try {
    await item.retryFn(activityId)
  } catch {
    // Error sudah ditangani & dicatat di finishActivity oleh caller
  }
}

async function retryAllFailedActivities() {
  const failedItems = activeList.value.filter(
    item => item.status === 'error' && typeof item.retryFn === 'function'
  )
  await Promise.allSettled(failedItems.map(item => retryActivity(item.id)))
}

function closeActivityDialog() {
  clearHideTimer()
  // Cancel semua proses yang masih jalan biar gak ada request nyangkut di background
  for (const item of activities.values()) {
    if (item.status === 'loading' && typeof item.cancelFn === 'function') {
      item.cancelFn()
    }
  }
  isDialogVisible.value = false
  activities.clear()
}

export function useGasActivity() {
  return {
    isDialogVisible,
    isActive,
    activeList,
    totalCount,
    runningCount,
    hasError,
    hasRetryableError,
    startActivity,
    updateActivity,
    finishActivity,
    cancelActivity,
    retryActivity,
    retryAllFailedActivities,
    closeActivityDialog
  }
}