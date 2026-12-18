// File Name : ./dataSource/dataFactory.js

import { ref } from 'vue'
import { useGasActivity } from '../stores/gasActivityStore.js'
import { activeProjectID } from '../config/projectConfig.js'

const API_URL = 'https://script.google.com/macros/s/AKfycbyXAZ5RnaCpF12RU46sZrkG-YLmPOymg4qHnmKYUcQxqJxNLfw9UAfLbInkNkYtqbZIZg/exec'

const DEFAULT_TIMEOUT = 15000

// =====================================================
// ERROR CLASSIFIER (GAS & NETWORK DIAGNOSTICS)
// =====================================================

function classifyGasError(err, { operation = 'REQUEST', timeoutMs = DEFAULT_TIMEOUT, rawText = '' } = {}) {
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false

  if (err?.name === 'AbortError') {
    return {
      code: 'TIMEOUT',
      message: isOffline
        ? `Koneksi terputus (offline) saat ${operation}.`
        : `Timeout (${Math.round(timeoutMs / 1000)}s): server GAS tidak merespons saat ${operation}.`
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
      message: 'Gagal terhubung ke jaringan/GAS (DNS gagal, CORS/redirect blokir, atau koneksi terputus).'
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

    controller?.abort()

    const currentController = new AbortController()
    controller = currentController

    loading.value = true
    error.value = null

    const spreadsheetID = options.GsheetID ?? GsheetID
    const targetSheet = options.sheetName ?? sheetName
    const projectID = options.ProjectID ?? activeProjectID.value
    const effectiveTimeout = options.timeout ?? timeout

    const { startActivity, finishActivity } = useGasActivity()
    const activityId = options.silent
      ? null
      : startActivity({
          label: options.activityLabel || `Mengambil data: ${targetSheet || 'Sheet'}`,
          detail: useProjectID && projectID ? `ProjectID: ${projectID}` : 'Memuat data dari GAS',
          method: 'GET'
        })

    const timeoutId = setTimeout(() => {
      currentController.abort()
    }, effectiveTimeout)

    try {
      const requestUrl = new URL(options.url ?? url)

      if (spreadsheetID) {
        requestUrl.searchParams.set('GsheetID', spreadsheetID)
      }

      if (targetSheet) {
        requestUrl.searchParams.set('sheetName', targetSheet)
      }

      if (useProjectID && projectID) {
        requestUrl.searchParams.set('ProjectID', projectID)
      }

      console.log('fetchData: Requesting', requestUrl.toString())

      const response = await fetch(requestUrl.toString(), {
        method: options.method ?? method,
        headers: options.headers ?? headers,
        body: options.body ?? body,
        signal: currentController.signal,
        redirect: 'follow'
      })

      const result = await parseGasResponse(response, effectiveTimeout, 'GET data')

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
        finishActivity(activityId, {
          status: 'success',
          message: `Berhasil memuat ${Array.isArray(result) ? result.length : 1} data`
        })
      }

      return result
    } catch (err) {
      const info = normalizeError(err, {
        operation: 'GET data',
        timeoutMs: effectiveTimeout
      })
      const formattedMsg = `[${info.code}] ${info.message}`

      if (currentRequestID === requestID) {
        error.value = formattedMsg
        console.error('fetchData:', info.code, err)
      }

      if (activityId) {
        finishActivity(activityId, {
          status: 'error',
          message: formattedMsg
        })
      }

      const enrichedError = new Error(info.message)
      enrichedError.code = info.code
      throw enrichedError
    } finally {
      clearTimeout(timeoutId)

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
    controller?.abort()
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

  // Automatically register this Data Source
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
  silent = false
} = {}) {
  if (!GsheetID || !sheetName) {
    throw new Error('GsheetID dan sheetName wajib disediakan untuk postData')
  }

  const { startActivity, finishActivity } = useGasActivity()
  const activityId = silent
    ? null
    : startActivity({
        label: activityLabel || `Menyimpan data: ${sheetName}`,
        detail: ProjectID ? `ProjectID: ${ProjectID}` : 'Mengirim data ke GAS',
        method: 'POST'
      })

  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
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
        message: 'Data berhasil disimpan ke Sheet'
      })
    }

    return result
  } catch (err) {
    const info = normalizeError(err, {
      operation: 'POST tambah data',
      timeoutMs: timeout
    })
    const formattedMsg = `[${info.code}] ${info.message}`

    if (activityId) {
      finishActivity(activityId, {
        status: 'error',
        message: formattedMsg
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
  silent = false
} = {}) {
  const cleanId = String(id ?? '').trim()

  if (!GsheetID || !sheetName || !cleanId) {
    throw new Error('GsheetID, sheetName, dan id wajib disediakan untuk deleteData')
  }

  const { startActivity, finishActivity } = useGasActivity()
  const activityId = silent
    ? null
    : startActivity({
        label: activityLabel || `Menghapus data: ${sheetName}`,
        detail: ProjectID ? `ProjectID: ${ProjectID} • ID: ${cleanId}` : `ID: ${cleanId}`,
        method: 'POST'
      })

  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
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
        message: result?.message || 'GAS menolak penghapusan data dari Google Sheets.'
      }
    }

    if (activityId) {
      finishActivity(activityId, {
        status: 'success',
        message: 'Data berhasil dihapus dari Sheet'
      })
    }

    return result
  } catch (err) {
    const info = normalizeError(err, {
      operation: 'POST hapus data',
      timeoutMs: timeout
    })
    const formattedMsg = `[${info.code}] ${info.message}`

    if (activityId) {
      finishActivity(activityId, {
        status: 'error',
        message: formattedMsg
      })
    }

    const enrichedError = new Error(info.message)
    enrichedError.code = info.code
    throw enrichedError
  } finally {
    clearTimeout(timeoutId)
  }
}