// File Name : ./utils/idGenerator.js


export function generateUniqueId({
    prefix = 'ID',
    existingIds = [],
    length = 8,
    maxAttempts = 10
  } = {}) {
    const safePrefix = String(prefix ?? 'ID').trim() || 'ID'
    const safeLength = Math.max(4, Math.min(32, Number(length) || 8))
    const safeMaxAttempts = Math.max(1, Number(maxAttempts) || 10)
  
    const usedIds = new Set(
      (Array.isArray(existingIds) ? existingIds : [])
        .map(val => String(val ?? '').trim())
        .filter(Boolean)
    )
  
    let candidate = ''
    let attempts = 0
  
    do {
      const rawHex =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '')
          : `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`
  
      const shortId = rawHex.slice(0, safeLength)
      candidate = `${safePrefix}-${shortId}`
      attempts += 1
    } while (usedIds.has(candidate) && attempts < safeMaxAttempts)
  
    return candidate
  }