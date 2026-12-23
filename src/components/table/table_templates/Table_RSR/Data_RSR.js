// File Name : ./components/table/table_templates/Table_RSR/Data_RSR.js



import { createDataSource } from '../../../../dataSource/dataFactory.js'

export const RSR_scheme = 

{
    sheetName: '📑RSR Data',
    tableId : 'Tb_RSR',
    fields:
      [
        {
            fieldID: 'id',
            fieldTitle: 'id',
            fieldDescription: 'id',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: true,
            inputComponent: 'text',
            inputHidden: true,
            inputReadOnly: true,
            inputBold: true,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'read',
                forwarder: 'read',
                vendor: 'block',
            },
        },
        {
            fieldID: 'ProjectID',
            fieldTitle: 'ProjectID',
            fieldDescription: 'ProjectID',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: true,
            inputComponent: 'text',
            inputHidden: true,
            inputReadOnly: true,
            inputBold: true,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'read',
                forwarder: 'read',
                vendor: 'block',
            },
        },
        {
            fieldID: 'ShipmentID',
            fieldTitle: 'ShipmentID',
            fieldDescription: 'ShipmentID',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: true,
            inputComponent: 'text',
            inputHidden: true,
            inputReadOnly: true,
            inputBold: true,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: 'Tb_Shipments.id',
            permission: {
                admin: 'write',
                internal: 'read',
                forwarder: 'read',
                vendor: 'block',
            },
        },
        {
            fieldID: 'RSRNo',
            fieldTitle: 'RSR No',
            fieldDescription: 'Nomor referensi pengajuan Requisition for Shipping (RSR) untuk pengiriman cargo.',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'combobox',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: true,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: 'Tb_RSR.RSRNo',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'read',
                forwarder: 'read',
                vendor: 'block',
            },
        },
        {
            fieldID: 'RSRDate',
            fieldTitle: 'RSR Date',
            fieldDescription: 'Tanggal pengajuan atau penerbitan Routing Status Report (RSR) untuk pengiriman cargo.',
            fieldType: 'timestamp',
            tableComponent: 'date',
            tableHidden: false,
            inputComponent: 'datepicker',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'block',
            },
        },
        {
            fieldID: 'RSRDescription',
            fieldTitle: 'RSR Description',
            fieldDescription: 'Deskripsi atau uraian detail mengenai kargo atau barang yang dikirimkan.',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'RSRApprovedDate',
            fieldTitle: 'RSR Approved Date',
            fieldDescription: 'Tanggal disetujuinya pengajuan RSR (Requisition for Shipping).',
            fieldType: 'timestamp',
            tableComponent: 'date',
            tableHidden: false,
            inputComponent: 'datepicker',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'DeliveryTerm',
            fieldTitle: 'Delivery Term',
            fieldDescription: 'Syarat atau ketentuan penyerahan barang yang disepakati (misalnya Incoterms seperti FOB, CIF, atau EXW).',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'select',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'DeliveryTermLocationName',
            fieldTitle: 'Delivery Term Location Name',
            fieldDescription: 'Nama lokasi atau tempat penyerahan barang sesuai dengan syarat penyerahan (Incoterms) yang disepakati.',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'autocomplete',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'Insured',
            fieldTitle: 'Insured',
            fieldDescription: 'Status apakah kargo atau pengiriman ini dilindungi oleh asuransi.',
            fieldType: 'boolean',
            tableComponent: 'checkbox',
            tableHidden: false,
            inputComponent: 'checkbox',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'CargoReadyDate',
            fieldTitle: 'Cargo Ready Date',
            fieldDescription: 'Tanggal saat kargo atau barang siap untuk dijemput atau dikirim oleh forwarder.',
            fieldType: 'timestamp',
            tableComponent: 'date',
            tableHidden: false,
            inputComponent: 'datepicker',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'EstimatedPickupDate',
            fieldTitle: 'Estimated Pickup Date',
            fieldDescription: 'Perkiraan tanggal penjemputan kargo oleh forwarder.',
            fieldType: 'timestamp',
            tableComponent: 'date',
            tableHidden: false,
            inputComponent: 'datepicker',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PickupPIC',
            fieldTitle: 'PickupPIC',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PickupPICPhone',
            fieldTitle: 'PickupPICPhone',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PickupPICEmail',
            fieldTitle: 'PickupPICEmail',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PickupLocation',
            fieldTitle: 'PickupLocation',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PickupAddress',
            fieldTitle: 'PickupAddress',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PackingListNo',
            fieldTitle: 'Packing List No',
            fieldDescription: 'Nomor dokumen daftar kemasan (packing list) yang berisi rincian barang dalam pengiriman.',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PackingListDate',
            fieldTitle: 'PackingListDate',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'GrossWeight',
            fieldTitle: 'GrossWeight',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'Volume',
            fieldTitle: 'Volume',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PONo',
            fieldTitle: 'PONo',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'CommercialInvoiceNo',
            fieldTitle: 'CommercialInvoiceNo',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'CommercialInvoiceDate',
            fieldTitle: 'CommercialInvoiceDate',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'CommercialInvoiceValue',
            fieldTitle: 'CommercialInvoiceValue',
            fieldDescription: '',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
        {
            fieldID: 'PhotosAtOrigin',
            fieldTitle: 'Photos at Origin',
            fieldDescription: 'Dokumentasi foto kondisi atau pemuatan kargo di tempat asal pengiriman.',
            fieldType: 'string',
            tableComponent: 'text',
            tableHidden: false,
            inputComponent: 'text',
            inputHidden: false,
            inputReadOnly: false,
            inputBold: false,
            formulated: false,
            inputDefaultWidth: '',
            dropdownSource: '',
            foreignKey: '',
            permission: {
                admin: 'write',
                internal: 'write',
                forwarder: 'read',
                vendor: 'read',
            },
        },
      ]
    }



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











































































