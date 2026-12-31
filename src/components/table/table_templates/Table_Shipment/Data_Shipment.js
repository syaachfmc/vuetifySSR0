// File Name : ./components/table/table_templates/Table_Shipment/data_shipment.js


import { createDataSource } from '../../../../dataSource/dataFactory.js'

import { Shipments_scheme } from '../table_schemes'


const shipments = createDataSource({
  initialData: [],
  GsheetID: '1MoKeEV6vak2LeuXTIysK-0lQl6k5orB7e84H_s4vs8s',
  sheetName: Shipments_scheme.sheetName,
  useProjectID: true,
  validator: Array.isArray
})

export const shipments_data = shipments.data
export const shipments_loading = shipments.loading
export const shipments_error = shipments.error
export const shipments_fetchData = shipments.fetchData
export const shipments_reset = shipments.reset
export const shipments_cancel = shipments.cancel

export const shipments_sheetConfig = {
  GsheetID: shipments.GsheetID,
  sheetName: shipments.sheetName,
  useProjectID: shipments.useProjectID
}

export const shipments_tableConfig = {
  title: 'Master Shipments',
  subtitle: 'Baris untuk sinkronisasi form & detail',
  itemValue: 'id',
  mainColumn: 'ShipmentNo',
  density: 'compact',
  loadingText: 'Mengambil ' + shipments.sheetName + '...',
  statusColumn: 'status',
  statusColors: {
    Delivered: 'success',
    'In Transit': 'info',
    Booked: 'warning',
    Pending: 'warning',
    Cancelled: 'error'
  }
}
