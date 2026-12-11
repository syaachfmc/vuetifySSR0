// File Name : ./dataSource/dataFactory.js

// File Name : ./dataSource/dataFactory.js

import { ref } from 'vue'
import { activeProjectID } from '../config/projectConfig.js'

const API_URL = 'https://script.google.com/macros/s/AKfycbyXAZ5RnaCpF12RU46sZrkG-YLmPOymg4qHnmKYUcQxqJxNLfw9UAfLbInkNkYtqbZIZg/exec'

const DEFAULT_TIMEOUT = 15000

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

    const timeoutId = setTimeout(() => {
      currentController.abort()
    }, options.timeout ?? timeout)

    try {

      const requestUrl = new URL(options.url ?? url)

      // Spreadsheet configuration remains local
      const spreadsheetID = options.GsheetID ?? GsheetID
      const targetSheet = options.sheetName ?? sheetName

      // ProjectID follows global configuration
      const projectID = options.ProjectID ?? activeProjectID.value

      if (spreadsheetID) {
        requestUrl.searchParams.set('GsheetID', spreadsheetID)
      }

      if (targetSheet) {
        requestUrl.searchParams.set('sheetName', targetSheet)
      }

      if (useProjectID && projectID) {
        requestUrl.searchParams.set('ProjectID', projectID)
      }
console.log ("spreadsheetID:", spreadsheetID)
console.log ("targetSheet:", targetSheet)
console.log ("projectID:", projectID) 


      console.log('fetchData: Requesting', requestUrl.toString())

      const response = await fetch(requestUrl.toString(), {
        method: options.method ?? method,
        headers: options.headers ?? headers,
        body: options.body ?? body,
        signal: currentController.signal,
        redirect: 'follow'
      })

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`)
      }

      const result = await response.json()

      if (!validator(result)) {
        throw new Error(
          result?.message || 'Format response tidak valid'
        )
      }

      // Prevent outdated requests from overwriting new data
      if (currentRequestID === requestID) {
        data.value = result
      }

      return result

    } catch (err) {

      if (currentRequestID === requestID) {

        if (err.name === 'AbortError') {
          error.value = 'Request timeout atau dibatalkan'
        } else {
          error.value = err.message || 'Gagal mengambil data'
        }

        console.error('fetchData:', err)
      }

      throw err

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
