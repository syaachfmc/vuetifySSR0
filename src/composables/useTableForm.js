//src\composables\useTableForm.js


import { ref, watch, unref } from 'vue'

export function useTableForm(getSelectedRow) {
  const formData = ref({})

  watch(
    () => unref(getSelectedRow()),
    row => {
      formData.value = row ? { ...row } : {}
    },
    {
      immediate: true
    }
  )

  function resetForm() {
    formData.value = {}
  }

  function updateForm(data) {
    formData.value = { ...data }
  }

  return {
    formData,
    resetForm,
    updateForm
  }
}
