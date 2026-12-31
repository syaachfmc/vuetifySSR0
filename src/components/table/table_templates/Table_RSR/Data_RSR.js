// File Name : ./components/table/table_templates/Table_RSR/Data_RSR.js



import { createDataSource } from '../../../../dataSource/dataFactory.js'

import { RSR_scheme } from '../table_schemes'

const RSR = createDataSource({
  initialData: [],
  GsheetID: '1MoKeEV6vak2LeuXTIysK-0lQl6k5orB7e84H_s4vs8s',
  sheetName: RSR_scheme.sheetName,
  useProjectID: true,
  validator: Array.isArray
})

export const RSR_data = RSR.data
export const RSR_loading = RSR.loading
export const RSR_error = RSR.error
export const RSR_fetchData = RSR.fetchData
export const RSR_reset = RSR.reset
export const RSR_cancel = RSR.cancel

export const RSR_sheetConfig = {
  GsheetID: RSR.GsheetID,
  sheetName: RSR.sheetName,
  useProjectID: RSR.useProjectID
}

export const RSR_tableConfig = {
  title: 'Master RSR',
  subtitle: 'Baris untuk sinkronisasi form & detail',
  itemValue: 'id',
  mainColumn: 'RSRNo',
  density: 'compact',
  loadingText: 'Mengambil ' + RSR.sheetName + '...',
  statusColumn: 'status',
  statusColors: {
    Delivered: 'success',
    'In Transit': 'info',
    Booked: 'warning',
    Pending: 'warning',
    Cancelled: 'error'
  }
}











































































