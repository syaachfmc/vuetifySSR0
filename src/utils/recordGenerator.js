// File Name : ./utils/recordGenerator.js


const FIELD_TYPE_DEFAULTS = {
    string: '',
    text: '',
    timestamp: '',
    date: '',
    integer: null,
    number: null,
    float: null,
    decimal: null,
    boolean: false,
    bool: false,
    array: () => [],
    object: () => ({})
  }
  
  /**
   * Generate record berdasarkan scheme.
   *
   * Default value otomatis mengikuti fieldType.
   *
   * @param {Array} scheme
   * @param {Object} initialValues
   * @param {Object} options
   * @returns {Object}
   */
  export function createRecordFromScheme(
    scheme,
    initialValues = {},
    options = {}
  ) {
    const {
      defaultValue
    } = options
  
    const record = {}
  
    for (const field of scheme) {
      const fieldID = field?.fieldID
  
      if (!fieldID) continue
  
      const fieldType = String(
        field.fieldType ?? 'string'
      ).toLowerCase()
  
      const typeDefault = FIELD_TYPE_DEFAULTS[fieldType]
  
      let value
  
      if (typeDefault !== undefined) {
        value = typeof typeDefault === 'function'
          ? typeDefault()
          : typeDefault
      } else {
        value = defaultValue !== undefined
          ? defaultValue
          : ''
      }
  
      record[fieldID] = value
    }
  
    return {
      ...record,
      ...initialValues
    }
  }
  