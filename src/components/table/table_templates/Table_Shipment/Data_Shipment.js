// File Name : ./components/table/table_templates/Table_Shipment/Data_Shipment.js


import { createDataSource } from '../../../../dataSource/dataFactory.js'

export const shipments_scheme =
{
  sheetName: '📑Shipment Data',
  tableId : 'Tb_Shipments',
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
          dropdownSource: 'ProjectID.ProjectID',
          foreignKey: '',
      },
      {
          fieldID: 'ShipmentNo',
          fieldTitle: 'Shipment No',
          fieldDescription: 'Nomor unik shipment.',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: true,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'Shipments.ShipmentNo',
          foreignKey: '',
      },
      {
          fieldID: 'MasterRef',
          fieldTitle: 'Master Ref',
          fieldDescription: 'Nomor referensi utama atau induk yang mengelompokkan beberapa pengiriman barang.',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'Shipments.MasterRef',
          foreignKey: '',
      },
      {
          fieldID: 'CombinedShipmentCode',
          fieldTitle: 'Combined Shipment Code',
          fieldDescription: 'Kode gabungan untuk mengelompokkan beberapa pengiriman kargo dalam satu pengangkutan.',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'Shipments.CombinedShipmentCode',
          foreignKey: '',
      },
      {
          fieldID: 'SIDate',
          fieldTitle: 'SI Date',
          fieldDescription: 'Tanggal pengajuan atau penerbitan Shipping Instruction (SI).',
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
      },
      {
          fieldID: 'ShipmentDescription',
          fieldTitle: 'Shipment Description',
          fieldDescription: 'Deskripsi atau uraian detailmengenai kargo atau barang yang dikirimkan.',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'Shipments.ShipmentDescription',
          foreignKey: '',
      },
      {
          fieldID: 'ShipmentType',
          fieldTitle: 'Shipment Type',
          fieldDescription: 'Jenis atau moda pengiriman cargo yang digunakan (misalnya FCL, LCL, Air Freight, atau Sea Freight).',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: true,
          inputDefaultWidth: '',
          dropdownSource: 'GlobalDropdowns.ShipmentType',
          foreignKey: '',
      },
      {
          fieldID: 'ShipmentArrangedBy',
          fieldTitle: 'Shipment Arranged By',
          fieldDescription: 'Pihak atau entitas yang mengatur dan mengurus proses pengiriman kargo.',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'GlobalDropdowns.ShipmentArrangedBy',
          foreignKey: '',
      },
      {
          fieldID: 'PONo',
          fieldTitle: 'PO No',
          fieldDescription: 'Nomor Purchase Order (PO) yang berhubungan dengan pengiriman cargo.',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'PO.PONo',
          foreignKey: 'PO.PONo',
      },
      {
          fieldID: 'POAddendum',
          fieldTitle: 'PO Addendum',
          fieldDescription: 'PO Addendum',
          fieldType: 'string',
          tableComponent: 'integer',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'PO.POAddendum',
          foreignKey: '',
      },
      {
          fieldID: 'ShipperName',
          fieldTitle: 'Shipper Name',
          fieldDescription: 'Nama pihak atau perusahaan pengirim barang (cargo).',
          fieldType: 'string',
          tableComponent: 'text',
          tableHidden: false,
          inputComponent: 'text',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'Companies.CompanyName',
          foreignKey: '',
      },
      {
          fieldID: 'ShipperAddress',
          fieldTitle: 'Shipper Address',
          fieldDescription: 'Alamat lengkap dari pihak pengirim cargo atau barang.',
          fieldType: 'string',
          tableComponent: 'multiline',
          tableHidden: false,
          inputComponent: 'textarea',
          inputHidden: false,
          inputReadOnly: true,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: 'Companies.CompanyAddress',
          foreignKey: '',
      },
      {
          fieldID: 'ConsigneeName',
          fieldTitle: 'Consignee Name',
          fieldDescription: 'Nama perusahaan atau pihak penerima barang yang tercantum dalam dokumen pengiriman.',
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
      },
      {
          fieldID: 'ConsigneeAddress',
          fieldTitle: 'Consignee Address',
          fieldDescription: 'Alamat lengkap penerima barang (consignee).',
          fieldType: 'string',
          tableComponent: 'multiline',
          tableHidden: false,
          inputComponent: 'textarea',
          inputHidden: false,
          inputReadOnly: true,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: '',
          foreignKey: '',
      },
      {
          fieldID: 'NotifyParty1Name',
          fieldTitle: 'Notify Party 1 Name',
          fieldDescription: 'Nama pihak pertama yang harus diberitahu saat kargo tiba di tujuan.',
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
      },
      {
          fieldID: 'NotifyParty1Address',
          fieldTitle: 'Notify Party 1 Address',
          fieldDescription: 'Alamat lengkap dari pihak pertama yang harus diberitahu ketika barang/kargo telah tiba di pelabuhan atau lokasi tujuan.',
          fieldType: 'string',
          tableComponent: 'multiline',
          tableHidden: false,
          inputComponent: 'textarea',
          inputHidden: false,
          inputReadOnly: true,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: '',
          foreignKey: '',
      },
      {
          fieldID: 'NotifyParty2Name',
          fieldTitle: 'Notify Party 2 Name',
          fieldDescription: 'Nama pihak kedua yang harus diberitahu saat kargo atau pengiriman tiba di tujuan.',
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
      },
      {
          fieldID: 'NotifyParty2Address',
          fieldTitle: 'Notify Party 2 Address',
          fieldDescription: 'Alamat dari pihak kedua yang diberitahu saat barang atau cargo tiba di tujuan.',
          fieldType: 'string',
          tableComponent: 'multiline',
          tableHidden: false,
          inputComponent: 'textarea',
          inputHidden: false,
          inputReadOnly: true,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: '',
          foreignKey: '',
      },
      {
          fieldID: 'ForwarderName',
          fieldTitle: 'Forwarder Name',
          fieldDescription: 'Nama perusahaan atau agen freight forwarder yang menangani pengiriman cargo.',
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
      },
      {
          fieldID: 'ForwarderAddress',
          fieldTitle: 'Forwarder Address',
          fieldDescription: 'Alamat lengkap perusahaan freight forwarder yang menangani pengiriman.',
          fieldType: 'string',
          tableComponent: 'multiline',
          tableHidden: false,
          inputComponent: 'textarea',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: '',
          foreignKey: '',
      },
      {
          fieldID: 'ForwardersAgentName',
          fieldTitle: 'Forwarder\'s Agent Name',
          fieldDescription: 'Nama agen atau perwakilan dari perusahaan freight forwarder.',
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
      },
      {
          fieldID: 'ForwardersAgentAddress',
          fieldTitle: 'Forwarder\'s Agent Address',
          fieldDescription: 'Alamat lengkap agen atau perwakilan dari agen pengiriman (forwarder).',
          fieldType: 'string',
          tableComponent: 'multiline',
          tableHidden: false,
          inputComponent: 'textarea',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: '',
          foreignKey: '',
      },
      {
          fieldID: 'ForwardersAgentEmail',
          fieldTitle: 'Forwarder\'s Agent E-mail',
          fieldDescription: 'Alamat email kontak person dari agen freight forwarder.',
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
      },
      {
          fieldID: 'ForwardersAgentPhone',
          fieldTitle: 'Forwarder\'s Agent Phone',
          fieldDescription: 'Nomor telepon agen atau perwakilan dari perusahaan forwarder.',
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
      },
      {
          fieldID: 'DeliveryTermCountryName',
          fieldTitle: 'Delivery Term Country Name',
          fieldDescription: 'Nama negara tempat ketentuan penyerahan barang (incoterms) berlaku.',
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
      },
      {
          fieldID: 'ShipmentMode',
          fieldTitle: 'Shipment Mode',
          fieldDescription: 'Metode atau jalur transportasi yang digunakan untuk pengiriman kargo (seperti Laut, Udara, atau Darat).',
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
      },
      {
          fieldID: 'PortofLoading',
          fieldTitle: 'Port of Loading',
          fieldDescription: 'Pelabuhan asal tempat kargo atau barang dimuat ke dalam moda transportasi.',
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
      },
      {
          fieldID: 'Files',
          fieldTitle: 'Files',
          fieldDescription: 'Kumpulan berkas atau dokumen pendukung terkait pengiriman cargo.',
          fieldType: 'string',
          tableComponent: 'link',
          tableHidden: false,
          inputComponent: 'upload',
          inputHidden: false,
          inputReadOnly: false,
          inputBold: false,
          formulated: false,
          inputDefaultWidth: '',
          dropdownSource: '',
          foreignKey: '',
      },
  ]
  }


const shipments = createDataSource({
  initialData: [],
  GsheetID: '1MoKeEV6vak2LeuXTIysK-0lQl6k5orB7e84H_s4vs8s',
  sheetName: shipments_scheme.sheetName,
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







































































