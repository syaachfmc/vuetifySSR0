// File Name : ./dataSource/dataFactory.js

 

import { ref } from 'vue'
import { useGasActivity } from '../stores/gasActivityStore.js'
import { activeProjectID } from '../config/projectConfig.js'

const API_URL =
  'https://script.google.com/macros/s/AKfycbyXAZ5RnaCpF12RU46sZrkG-YLmPOymg4qHnmKYUcQxqJxNLfw9UAfLbInkNkYtqbZIZg/exec'

const DEFAULT_TIMEOUT = 15000
const DEFAULT_GET_RETRIES = 5
const DEFAULT_RETRY_DELAY_MS = 1200
const MAX_RETRY_DELAY_MS = 8000
const DEFAULT_TIMEOUT_MULTIPLIER = 1.5
const MAX_RETRY_TIMEOUT = 45000

const RETRYABLE_CODES = new Set([
  'TIMEOUT',
  'NETWORK_ERROR',
  'HTTP_ERROR'
])

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function formatTimeoutSec(ms) {
  const sec = Math.round((ms / 1000) * 10) / 10
  return `${sec}s`
}

function getAttemptTimeout(
  baseTimeout,
  attempt,
  multiplier = DEFAULT_TIMEOUT_MULTIPLIER,
  maxTimeout = MAX_RETRY_TIMEOUT
) {
  if (attempt <= 0) return baseTimeout
  const scaled = Math.round(baseTimeout * Math.pow(multiplier, attempt))
  return Math.min(Math.max(baseTimeout, scaled), maxTimeout)
}

function getRetryBackoffMs(baseDelay, attempt, maxDelay = MAX_RETRY_DELAY_MS) {
  const scaled = baseDelay * Math.pow(2, Math.max(0, attempt - 1))
  return Math.min(scaled, maxDelay)
}

function createAbortReason(timeoutMs, operation) {
  const err = new Error(`Timeout (${formatTimeoutSec(timeoutMs)}) saat ${operation}`)
  err.name = 'AbortError'
  return err
}

function isAbortError(err) {
  return (
    err?.name === 'AbortError' ||
    err?.code === 20 ||
    /signal is aborted|aborted without reason|timeout/i.test(String(err?.message || ''))
  )
}

// =====================================================
// ERROR CLASSIFIER (GAS & NETWORK DIAGNOSTICS)
// =====================================================

function classifyGasError(
  err,
  { operation = 'REQUEST', timeoutMs = DEFAULT_TIMEOUT, rawText = '' } = {}
) {
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false

  if (isAbortError(err)) {
    return {
      code: 'TIMEOUT',
      message: isOffline
        ? `Koneksi terputus (offline) saat ${operation}.`
        : `Timeout (${formatTimeoutSec(timeoutMs)}): server GAS tidak merespons saat ${operation}.`
    }
  }

  if (err?.name === 'SyntaxError') {
    const looksLikeHtml = /<!doctype html|<html/i.test(rawText)
    return {
      code: looksLikeHtml ? 'GAS_HTML_RESPONSE' : 'INVALID_JSON',
      message: looksLikeHtml
        ? 'Server GAS mengembalikan halaman HTML (cek akses Web App: "Anyone" / deployment aktif).'
        : 'Response dari GAS bukan JSON yang valid.'
    }
  }

  if (err instanceof TypeError || isOffline) {
    if (isOffline) {
      return {
        code: 'OFFLINE',
        message: 'Tidak ada koneksi internet (browser offline).'
      }
    }
    return {
      code: 'NETWORK_ERROR',
      message:
        'Gagal terhubung ke jaringan/GAS (DNS gagal, CORS/redirect blokir, atau koneksi terputus).'
    }
  }

  const msg = String(err?.message || '').trim()
  if (/^HTTP Error:\s*\d+/i.test(msg)) {
    return {
      code: 'HTTP_ERROR',
      message: `Server GAS mengembalikan ${msg}.`
    }
  }

  return {
    code: err?.code || 'GAS_ERROR',
    message: msg || `Terjadi kesalahan tidak diketahui saat ${operation}.`
  }
}

async function parseGasResponse(response, timeoutMs, operation) {
  if (!response.ok) {
    const err = new Error(`HTTP Error: ${response.status}`)
    throw classifyGasError(err, { operation, timeoutMs })
  }

  const rawText = await response.text()

  try {
    return JSON.parse(rawText)
  } catch (err) {
    throw classifyGasError(err, { operation, timeoutMs, rawText })
  }
}

function normalizeError(err, context) {
  if (err && typeof err === 'object' && err.code && err.message) {
    return err
  }
  return classifyGasError(err, context)
}

function isRetryableError(code) {
  return RETRYABLE_CODES.has(code)
}

// =====================================================
// DATA SOURCE REGISTRY
// =====================================================

const dataSourceRegistry = new Set()

export function getRegisteredDataSources() {
  return [...dataSourceRegistry]
}

// =====================================================
// GLOBAL RELOAD
// =====================================================

export async function reloadAllDataSources(options = {}) {
  const projectID = options.ProjectID ?? activeProjectID.value

  const sources = [...dataSourceRegistry]

  const results = await Promise.allSettled(
    sources.map(source => {
      return source.fetchData({
        ...(source.useProjectID ? { ProjectID: projectID } : {})
      })
    })
  )

  const failed = results
    .map((result, index) => ({
      result,
      source: sources[index]
    }))
    .filter(item => item.result.status === 'rejected')

  return {
    total: sources.length,
    success: sources.length - failed.length,
    failed: failed.length,
    errors: failed.map(item => item.result.reason)
  }
}

// =====================================================
// CREATE DATA SOURCE
// =====================================================

export function createDataSource({
  url = API_URL,
  timeout = DEFAULT_TIMEOUT,
  retries = DEFAULT_GET_RETRIES,
  retryDelayMs = DEFAULT_RETRY_DELAY_MS,
  maxRetryDelayMs = MAX_RETRY_DELAY_MS,
  timeoutMultiplier = DEFAULT_TIMEOUT_MULTIPLIER,
  maxRetryTimeout = MAX_RETRY_TIMEOUT,
  method = 'GET',
  headers = {},
  body = null,
  initialData = [],
  validator = Array.isArray,

  // Per Data Source Configuration
  GsheetID = '',
  sheetName = '',
  useProjectID = false
}) {
  const data = ref(initialData)
  const loading = ref(false)
  const error = ref(null)

  let controller = null
  let requestID = 0

  async function fetchData(options = {}) {
    const currentRequestID = ++requestID

    controller?.abort(new DOMException('Superseded by newer request', 'AbortError'))

    loading.value = true
    error.value = null

    const spreadsheetID = options.GsheetID ?? GsheetID
    const targetSheet = options.sheetName ?? sheetName
    const projectID = options.ProjectID ?? activeProjectID.value
    const effectiveTimeout = options.timeout ?? timeout
    const maxRetries = Math.max(0, Number(options.retries ?? retries) || 0)
    const baseDelay = Math.max(
      200,
      Number(options.retryDelayMs ?? retryDelayMs) || DEFAULT_RETRY_DELAY_MS
    )
    const effectiveMaxDelay = Math.max(
      baseDelay,
      Number(options.maxRetryDelayMs ?? maxRetryDelayMs) || MAX_RETRY_DELAY_MS
    )
    const effectiveMultiplier = Math.max(
      1,
      Number(options.timeoutMultiplier ?? timeoutMultiplier) || DEFAULT_TIMEOUT_MULTIPLIER
    )
    const effectiveMaxTimeout = Math.max(
      effectiveTimeout,
      Number(options.maxRetryTimeout ?? maxRetryTimeout) || MAX_RETRY_TIMEOUT
    )

    const { startActivity, updateActivity, finishActivity } = useGasActivity()
    const baseLabel =
      options.activityLabel || `Mengambil : ${targetSheet || 'Sheet'}`

    let manualCancelled = false

    const manualRetryFn = targetActivityId =>
      fetchData({
        ...options,
        _activityId: targetActivityId ?? options._activityId,
        _isManualRetry: true
      })

    const activityId = options.silent
      ? null
      : startActivity({
        id: options._activityId,
        label: baseLabel,
        detail:
          useProjectID && projectID
            ? `ProjectID: ${projectID}`
            : 'Memuat data dari GAS',
        method: 'GET',
        attempt: 0,
        maxRetries,
        retryFn: manualRetryFn,
        cancelFn: () => {
          manualCancelled = true
          controller?.abort(new DOMException('Cancelled by user', 'AbortError'))
        }
      })

    const requestUrl = new URL(options.url ?? url)
    if (spreadsheetID) requestUrl.searchParams.set('GsheetID', spreadsheetID)
    if (targetSheet) requestUrl.searchParams.set('sheetName', targetSheet)
    if (useProjectID && projectID) requestUrl.searchParams.set('ProjectID', projectID)

    let attempt = 0
    let lastInfo = null
    let lastErr = null

    try {
      while (attempt <= maxRetries) {
        if (manualCancelled) {
          throw new DOMException('Cancelled by user', 'AbortError')
        }

        if (currentRequestID !== requestID) {
          throw new Error('Request dibatalkan karena ada request baru.')
        }

        const attemptTimeout = getAttemptTimeout(
          effectiveTimeout,
          attempt,
          effectiveMultiplier,
          effectiveMaxTimeout
        )

        const currentController = new AbortController()
        controller = currentController

        const timeoutId = setTimeout(() => {
          currentController.abort(createAbortReason(attemptTimeout, 'GET data'))
        }, attemptTimeout)

        try {
          if (activityId) {
            updateActivity(activityId, {
              attempt,
              maxRetries,
              isRetrying: attempt > 0,
              message:
                attempt > 0
                  ? `Auto-retry loop ke-${attempt}/${maxRetries} (timeout: ${formatTimeoutSec(attemptTimeout)})...`
                  : ''
            })
          }

          console.log(
            `fetchData (attempt ${attempt + 1}/${maxRetries + 1}, timeout ${formatTimeoutSec(attemptTimeout)}):`,
            requestUrl.toString()
          )

          const response = await fetch(requestUrl.toString(), {
            method: options.method ?? method,
            headers: options.headers ?? headers,
            body: options.body ?? body,
            signal: currentController.signal,
            redirect: 'follow'
          })

          const result = await parseGasResponse(
            response,
            attemptTimeout,
            'GET data'
          )

          if (!validator(result)) {
            throw {
              code: 'INVALID_PAYLOAD',
              message: result?.message || 'Format response GET tidak sesuai validator.'
            }
          }

          if (currentRequestID === requestID) {
            data.value = result
          }

          if (activityId) {
            const retryNote =
              attempt > 0 ? ` (sukses setelah auto-retry ${attempt}x)` : ''
            finishActivity(activityId, {
              status: 'success',
              message: `Berhasil memuat ${Array.isArray(result) ? result.length : 1} data${retryNote}`,
              retryFn: null
            })
          }

          return result
        } catch (err) {
          lastErr = err
          lastInfo = normalizeError(err, {
            operation: 'GET data',
            timeoutMs: attemptTimeout
          })

          if (manualCancelled) {
            lastInfo = {
              code: 'CANCELLED',
              message: 'Request dibatalkan oleh user.'
            }
            break
          }

          const isOffline =
            typeof navigator !== 'undefined' && navigator.onLine === false
          const canRetry =
            currentRequestID === requestID &&
            !isOffline &&
            attempt < maxRetries &&
            isRetryableError(lastInfo.code)

          if (!canRetry) {
            break
          }

          attempt += 1
          const backoffMs = getRetryBackoffMs(baseDelay, attempt, effectiveMaxDelay)
          const nextTimeout = getAttemptTimeout(
            effectiveTimeout,
            attempt,
            effectiveMultiplier,
            effectiveMaxTimeout
          )

          if (activityId) {
            updateActivity(activityId, {
              attempt,
              maxRetries,
              isRetrying: true,
              message: `[${lastInfo.code}] Menunggu ${Math.round(backoffMs / 100) / 10}s sebelum auto-retry loop ke-${attempt}/${maxRetries} (timeout naik jadi ${formatTimeoutSec(nextTimeout)})...`
            })
          }

          console.warn(
            `fetchData retry ${attempt}/${maxRetries} dalam ${backoffMs}ms (next timeout: ${formatTimeoutSec(nextTimeout)}) [${lastInfo.code}]`
          )
          await sleep(backoffMs)
        } finally {
          clearTimeout(timeoutId)
        }
      }

      const finalTimeout = getAttemptTimeout(
        effectiveTimeout,
        attempt,
        effectiveMultiplier,
        effectiveMaxTimeout
      )
      const info =
        lastInfo ||
        normalizeError(lastErr, {
          operation: 'GET data',
          timeoutMs: finalTimeout
        })
      const retrySuffix =
        maxRetries > 0 && info.code !== 'CANCELLED'
          ? ` (auto-retry: ${attempt}/${maxRetries})`
          : ''
      const formattedMsg = `[${info.code}] ${info.message}${retrySuffix}`

      if (currentRequestID === requestID) {
        error.value = formattedMsg
        console.error('fetchData:', info.code, lastErr)
      }

      if (activityId && !manualCancelled) {
        finishActivity(activityId, {
          status: 'error',
          message: formattedMsg,
          retryFn: manualRetryFn
        })
      }

      const enrichedError = new Error(info.message)
      enrichedError.code = info.code
      throw enrichedError
    } finally {
      if (currentRequestID === requestID) {
        controller = null
        loading.value = false
      }
    }
  }

  function reset() {
    data.value = initialData
    error.value = null
  }

  function cancel() {
    controller?.abort(new DOMException('Cancelled by user', 'AbortError'))
  }

  const source = {
    data,
    loading,
    error,
    fetchData,
    reset,
    cancel,
    useProjectID,
    GsheetID,
    sheetName
  }

  dataSourceRegistry.add(source)
  return source
}

export async function postData({
  url = API_URL,
  timeout = DEFAULT_TIMEOUT,
  GsheetID = '',
  sheetName = '',
  ProjectID = activeProjectID.value,
  data = {},
  activityLabel = '',
  silent = false,
  _activityId = null
} = {}) {
  if (!GsheetID || !sheetName) {
    throw new Error('GsheetID dan sheetName wajib disediakan untuk postData')
  }

  const { startActivity, finishActivity } = useGasActivity()
  let manualCancelled = false
  const controller = new AbortController()

  const manualRetryFn = targetActivityId =>
    postData({
      url,
      timeout,
      GsheetID,
      sheetName,
      ProjectID,
      data,
      activityLabel,
      silent,
      _activityId: targetActivityId ?? _activityId
    })

  const activityId = silent
    ? null
    : startActivity({
      id: _activityId,
      label: activityLabel || `Menyimpan data: ${sheetName}`,
      detail: ProjectID ? `ProjectID: ${ProjectID}` : 'Mengirim data ke GAS',
      method: 'POST',
      retryFn: manualRetryFn,
      cancelFn: () => {
        manualCancelled = true
        controller.abort(new DOMException('Cancelled by user', 'AbortError'))
      }
    })

  const timeoutId = setTimeout(() => {
    controller.abort(createAbortReason(timeout, 'POST tambah data'))
  }, timeout)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action: 'add',
        GsheetID,
        sheetName,
        ProjectID,
        data
      }),
      signal: controller.signal,
      redirect: 'follow'
    })

    const result = await parseGasResponse(response, timeout, 'POST tambah data')

    if (result?.success === false) {
      throw {
        code: 'GAS_REJECTED',
        message: result?.message || 'GAS menolak penyimpanan data ke Google Sheets.'
      }
    }

    if (activityId) {
      finishActivity(activityId, {
        status: 'success',
        message: 'Data berhasil disimpan ke Sheet',
        retryFn: null
      })
    }

    return result
  } catch (err) {
    const info = manualCancelled
      ? { code: 'CANCELLED', message: 'Request dibatalkan oleh user.' }
      : normalizeError(err, {
        operation: 'POST tambah data',
        timeoutMs: timeout
      })
    const formattedMsg = `[${info.code}] ${info.message}`

    if (activityId && !manualCancelled) {
      finishActivity(activityId, {
        status: 'error',
        message: formattedMsg,
        retryFn: manualRetryFn
      })
    }

    const enrichedError = new Error(info.message)
    enrichedError.code = info.code
    throw enrichedError
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function deleteData({
  url = API_URL,
  timeout = DEFAULT_TIMEOUT,
  GsheetID = '',
  sheetName = '',
  ProjectID = activeProjectID.value,
  id = '',
  idColumn = 'id',
  activityLabel = '',
  silent = false,
  _activityId = null
} = {}) {
  const cleanId = String(id ?? '').trim()

  if (!GsheetID || !sheetName || !cleanId) {
    throw new Error('GsheetID, sheetName, dan id wajib disediakan untuk deleteData')
  }

  const { startActivity, finishActivity } = useGasActivity()
  let manualCancelled = false
  const controller = new AbortController()

  const manualRetryFn = targetActivityId =>
    deleteData({
      url,
      timeout,
      GsheetID,
      sheetName,
      ProjectID,
      id: cleanId,
      idColumn,
      activityLabel,
      silent,
      _activityId: targetActivityId ?? _activityId
    })

  const activityId = silent
    ? null
    : startActivity({
      id: _activityId,
      label: activityLabel || `Menghapus data: ${sheetName}`,
      detail: ProjectID
        ? `ProjectID: ${ProjectID} • ID: ${cleanId}`
        : `ID: ${cleanId}`,
      method: 'POST',
      retryFn: manualRetryFn,
      cancelFn: () => {
        manualCancelled = true
        controller.abort(new DOMException('Cancelled by user', 'AbortError'))
      }
    })

  const timeoutId = setTimeout(() => {
    controller.abort(createAbortReason(timeout, 'POST hapus data'))
  }, timeout)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action: 'delete',
        GsheetID,
        sheetName,
        ProjectID,
        id: cleanId,
        idColumn
      }),
      signal: controller.signal,
      redirect: 'follow'
    })

    const result = await parseGasResponse(response, timeout, 'POST hapus data')

    if (result?.success === false) {
      throw {
        code: 'GAS_REJECTED',
        message:
          result?.message || 'GAS menolak penghapusan data dari Google Sheets.'
      }
    }

    if (activityId) {
      finishActivity(activityId, {
        status: 'success',
        message: 'Data berhasil dihapus dari Sheet',
        retryFn: null
      })
    }

    return result
  } catch (err) {
    const info = manualCancelled
      ? { code: 'CANCELLED', message: 'Request dibatalkan oleh user.' }
      : normalizeError(err, {
        operation: 'POST hapus data',
        timeoutMs: timeout
      })
    const formattedMsg = `[${info.code}] ${info.message}`

    if (activityId && !manualCancelled) {
      finishActivity(activityId, {
        status: 'error',
        message: formattedMsg,
        retryFn: manualRetryFn
      })
    }

    const enrichedError = new Error(info.message)
    enrichedError.code = info.code
    throw enrichedError
  } finally {
    clearTimeout(timeoutId)
  }
}

export async function updateData({
  url = API_URL,
  timeout = DEFAULT_TIMEOUT,
  GsheetID = '',
  sheetName = '',
  ProjectID = activeProjectID.value,
  id = '',
  idColumn = 'id',
  data = {},
  skipColumns = [],
  activityLabel = '',
  silent = false,
  _activityId = null
} = {}) {
  const cleanId = String(id ?? data?.[idColumn] ?? '').trim()

  if (!GsheetID || !sheetName || !cleanId) {
    throw new Error('GsheetID, sheetName, dan id wajib disediakan untuk updateData')
  }

  const normalizedSkipColumns = Array.isArray(skipColumns)
    ? skipColumns.map(col => String(col).trim()).filter(Boolean)
    : []

  const { startActivity, finishActivity } = useGasActivity()
  let manualCancelled = false
  const controller = new AbortController()

  const manualRetryFn = targetActivityId =>
    updateData({
      url,
      timeout,
      GsheetID,
      sheetName,
      ProjectID,
      id: cleanId,
      idColumn,
      data,
      skipColumns: normalizedSkipColumns,
      activityLabel,
      silent,
      _activityId: targetActivityId ?? _activityId
    })

  const activityId = silent
    ? null
    : startActivity({
        id: _activityId,
        label: activityLabel || `Memperbarui data: ${sheetName}`,
        detail: ProjectID
          ? `ProjectID: ${ProjectID} • ID: ${cleanId}`
          : `ID: ${cleanId}`,
        method: 'POST',
        retryFn: manualRetryFn,
        cancelFn: () => {
          manualCancelled = true
          controller.abort(new DOMException('Cancelled by user', 'AbortError'))
        }
      })

  const timeoutId = setTimeout(() => {
    controller.abort(createAbortReason(timeout, 'POST update data'))
  }, timeout)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({
        action: 'update',
        GsheetID,
        sheetName,
        ProjectID,
        id: cleanId,
        idColumn,
        skipColumns: normalizedSkipColumns,
        data
      }),
      signal: controller.signal,
      redirect: 'follow'
    })

    const result = await parseGasResponse(response, timeout, 'POST update data')

    if (result?.success === false) {
      throw {
        code: 'GAS_REJECTED',
        message:
          result?.message || 'GAS menolak pembaruan data di Google Sheets.'
      }
    }

    if (activityId) {
      finishActivity(activityId, {
        status: 'success',
        message: 'Data berhasil diperbarui di Sheet',
        retryFn: null
      })
    }

    return result
  } catch (err) {
    const info = manualCancelled
      ? { code: 'CANCELLED', message: 'Request dibatalkan oleh user.' }
      : normalizeError(err, {
          operation: 'POST update data',
          timeoutMs: timeout
        })
    const formattedMsg = `[${info.code}] ${info.message}`

    if (activityId && !manualCancelled) {
      finishActivity(activityId, {
        status: 'error',
        message: formattedMsg,
        retryFn: manualRetryFn
      })
    }

    const enrichedError = new Error(info.message)
    enrichedError.code = info.code
    throw enrichedError
  } finally {
    clearTimeout(timeoutId)
  }
}