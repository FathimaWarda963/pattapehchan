import { getSaved, save, clearPrefix } from '../storage'

export const checkItems = ['seller', 'deed', 'boundaries', 'road', 'history', 'verify', 'forgery', 'legal', 'lawyer']
const key = (kind, country, id) => ['pp', kind, country, id].filter(Boolean).join('-')

export function readList(storageKey) {
  try {
    const value = JSON.parse(getSaved(storageKey) || '[]')
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export const bookmarks = (country) => readList(key('bookmarks', country))
export function toggleBookmark(country, id) {
  const list = bookmarks(country)
  const next = list.includes(id) ? list.filter((value) => value !== id) : [...list, id]
  save(key('bookmarks', country), JSON.stringify(next))
  return next
}

export const recentSearches = (country) => readList(key('searches', country))
export function rememberSearch(country, query) {
  const next = [query, ...recentSearches(country).filter((value) => value.toLowerCase() !== query.toLowerCase())].slice(0, 5)
  save(key('searches', country), JSON.stringify(next))
  return next
}
export function clearSearches(country) {
  save(key('searches', country), '[]')
}

export const recentRecords = (country) => readList(key('recent', country))
export function rememberRecord(country, id) {
  const next = [id, ...recentRecords(country).filter((value) => value !== id)].slice(0, 5)
  save(key('recent', country), JSON.stringify(next))
  return next
}

export function getProgress(country, id) {
  const done = readList(key('check', country, id))
  return checkItems.filter((item) => done.includes(item))
}
export function saveProgress(country, id, done) {
  save(key('check', country, id), JSON.stringify(done))
}

export function clearActivity() {
  clearPrefix('pp-bookmarks-')
  clearPrefix('pp-check-')
  clearPrefix('pp-searches-')
  clearPrefix('pp-recent-')
}
