// File Name : ./components/table/table_templates/Table_PL/Data_PL.js



import { createDataSource } from '../../../../dataSource/dataFactory.js'

import { PL_scheme } from '../table_schemes'

const PL = createDataSource({
  initialData: [],
  GsheetID: '1MoKeEV6vak2LeuXTIysK-0lQl6k5orB7e84H_s4vs8s',
  sheetName: PL_scheme.sheetName,
  useProjectID: true,
  validator: Array.isArray
})

export const PL_data = PL.data
export const PL_loading = PL.loading
export const PL_error = PL.error
export const PL_fetchData = PL.fetchData
export const PL_reset = PL.reset
export const PL_cancel = PL.cancel

export const PL_sheetConfig = {
  GsheetID: PL.GsheetID,
  sheetName: PL.sheetName,
  useProjectID: PL.useProjectID
}

export const PL_tableConfig = {
  title: 'Master PL',
  subtitle: 'Baris untuk sinkronisasi form & detail',
  itemValue: 'id',
  mainColumn: 'PackingListNo',
  density: 'compact',
  loadingText: 'Mengambil ' + PL.sheetName + '...',
  statusColumn: 'status',
  statusColors: {
    Delivered: 'success',
    'In Transit': 'info',
    Booked: 'warning',
    Pending: 'warning',
    Cancelled: 'error'
  }
}











































































