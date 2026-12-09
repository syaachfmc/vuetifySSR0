// File: src/composables/useTableSelection.js


export function useTableSelection({
    getId = row => row?.id,
    onSelect
  }) {
    function handleRowClick(_, { item }) {
      const row = item?.raw ?? item
  
      if (!row) return
  
      const id = getId(row)
  
      if (
        id === null ||
        id === undefined ||
        id === ''
      ) {
        console.error('Row ID tidak ditemukan:', row)
        return
      }
  
      onSelect?.(id, row)
    }
  
    return {
      handleRowClick
    }
  }
  