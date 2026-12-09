// File Name : ./dataSource/dataFactory.js


import { ref } from 'vue'

const API_URL = 'https://script.google.com/macros/s/AKfycbyXAZ5RnaCpF12RU46sZrkG-YLmPOymg4qHnmKYUcQxqJxNLfw9UAfLbInkNkYtqbZIZg/exec'
const DEFAULT_TIMEOUT = 15000

export function createDataSource({
  url = API_URL,
  timeout = DEFAULT_TIMEOUT,
  method = 'GET',
  headers = {},
  body = null,
  initialData = [],
  validator = Array.isArray,
  GsheetID = '',
  sheetName = ''
}) {
  const data = ref(initialData)
  const loading = ref(false)
  const error = ref(null)

  let controller = null

  async function fetchData(options = {}) {
    loading.value = true
    error.value = null

    controller?.abort()

    const currentController = new AbortController()
    controller = currentController

    const timeoutId = setTimeout(() => {
      currentController.abort()
    }, options.timeout ?? timeout)

    try {
      // URL dan parameter
      const requestUrl = new URL(options.url ?? url)

      const spreadsheetID = options.GsheetID ?? GsheetID
      const targetSheet = options.sheetName ?? sheetName

      if (spreadsheetID) {
        requestUrl.searchParams.set('GsheetID', spreadsheetID)
      }

      if (targetSheet) {
        requestUrl.searchParams.set('sheetName', targetSheet)
      }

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

      data.value = result

      return result

    } catch (err) {
      if (err.name === 'AbortError') {
        error.value = 'Request timeout atau dibatalkan'
      } else {
        error.value = err.message || 'Gagal mengambil data'
      }

      console.error('fetchData:', err)

      throw err

    } finally {
      clearTimeout(timeoutId)

      if (controller === currentController) {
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

  return {
    data,
    loading,
    error,
    fetchData,
    reset,
    cancel
  }
}
