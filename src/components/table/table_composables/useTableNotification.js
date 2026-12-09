// File Name : ./components/table/table_composables/useTableNotification.js


import { ref } from 'vue'

export function useTableNotification() {
  const snackbar = ref(false)
  const snackbarMessage = ref('')
  const snackbarColor = ref('success')

  function showNotification(message, color = 'success') {
    snackbarMessage.value = message
    snackbarColor.value = color
    snackbar.value = true
  }

  function closeNotification() {
    snackbar.value = false
  }

  return {
    snackbar,
    snackbarMessage,
    snackbarColor,
    showNotification,
    closeNotification
  }
}
