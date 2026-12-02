import { save } from '../storage'

const APP = 'pattapehchan'
const VERSION = 1
const FIXED_KEYS = new Set(['pp-settings'])
const ACTIVITY_PREFIXES = ['pp-bookmarks-', 'pp-check-', 'pp-searches-', 'pp-recent-']

const isAllowedKey = (key) => FIXED_KEYS.has(key) || ACTIVITY_PREFIXES.some((prefix) => key.startsWith(prefix))

export function exportBackup() {
  const data = {}
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (key && isAllowedKey(key)) {
        const value = localStorage.getItem(key)
        if (value !== null) data[key] = value
      }
    }
  } catch {
    /* storage unavailable: return an empty backup */
  }
  return { app: APP, version: VERSION, exportedAt: new Date().toISOString(), data }
}

export function serializeBackup() {
  return JSON.stringify(exportBackup(), null, 2)
}

export function importBackup(text) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Invalid backup file')
  }
  if (!parsed || parsed.app !== APP || parsed.version !== VERSION ||
    typeof parsed.data !== 'object' || Array.isArray(parsed.data) || parsed.data === null) {
    throw new Error('Invalid backup file')
  }
  const entries = Object.entries(parsed.data)
  if (entries.length === 0) throw new Error('Backup is empty')
  for (const [key, value] of entries) {
    if (!isAllowedKey(key) || typeof value !== 'string') throw new Error('Invalid backup data')
  }
  for (const [key, value] of entries) save(key, value)
  return entries.length
}
