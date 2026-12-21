// File Name : ./utils/schemeHelpers.js


export function getFormulatedFieldIds(scheme = []) {
    if (!Array.isArray(scheme)) return []
  
    return scheme
      .filter(field => field?.formulated === true && field?.fieldID)
      .map(field => String(field.fieldID).trim())
  }
  
  export function stripFormulatedFields(payload = {}, scheme = []) {
    const skipSet = new Set(getFormulatedFieldIds(scheme))
    const cleaned = {}
  
    for (const [key, value] of Object.entries(payload || {})) {
      if (!skipSet.has(key)) {
        cleaned[key] = value
      }
    }
  
    return cleaned
  }