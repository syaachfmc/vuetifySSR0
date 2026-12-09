// src/composables/useTableData.js
import { unref } from 'vue'

export function useTableData({
  fetcher,
  loading,
  hasFetched = false,
  onFetched,
  getId = row => row?.id,
  getSelectedId,
  onSelect,
  onNotification
}) {
  async function fetchData({ force = false, notify = false } = {}) {
    // Hindari request bersamaan
    if (unref(loading)) return false

    // Lewati fetch jika sudah pernah dimuat dan tidak dipaksa refresh
    if (!force && unref(hasFetched)) {
      return true
    }

    try {
      const rows = await fetcher()

      if (!Array.isArray(rows)) {
        throw new Error('Data tabel tidak valid')
      }

      onFetched?.(rows)

      // Tidak ada data
      if (rows.length === 0) {
        onSelect?.(null)

        if (notify) {
          onNotification?.(
            'Data berhasil diperbarui. Tidak ada data.',
            'success'
          )
        }

        return true
      }

      // Validasi seluruh ID
      const invalidRow = rows.find(row => {
        const id = getId(row)
        return id === undefined || id === null || id === ''
      })

      if (invalidRow) {
        throw new Error('ID tidak ditemukan pada salah satu row')
      }

      // Pertahankan selection sebelumnya jika masih ada
      const selectedId = getSelectedId?.()
      const selectedExists = rows.some(
        row => String(getId(row)) === String(selectedId)
      )

      if (!selectedExists) {
        onSelect?.(getId(rows[0]))
      }

      if (notify) {
        onNotification?.(
          'Data berhasil diperbarui.',
          'success'
        )
      }

      return true
    } catch (error) {
      console.error('Table fetch error:', error)

      if (notify) {
        onNotification?.(
          'Gagal memperbarui data. Menampilkan data terakhir yang tersedia.',
          'error'
        )
      }

      return false
    }
  }

  function refreshData() {
    return fetchData({ force: true, notify: true })
  }

  function retryFetch() {
    return fetchData({ force: true, notify: true })
  }

  return {
    fetchData,
    refreshData,
    retryFetch
  }
}