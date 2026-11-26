import lk from './lk/records.json'
import pk from './pk/records.json'

export const getRecords = (country) => ({ lk, pk }[country] ?? [])

export const getRecord = (country, id) =>
  getRecords(country).find((r) => r.id === id)

export const searchRecords = (country, query) => {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return getRecords(country).filter((r) =>
    [r.id, r.plotNumber, r.ownerName, r.deedNumber, r.place].some((v) =>
      v?.toLowerCase().includes(q),
    ),
  )
}

export const directions = ['north', 'east', 'south', 'west']
export const roadSides = (record) => directions.filter((side) => record.boundaries?.[side]?.type === 'road')
const transfers = new Set(['sale', 'gift', 'inheritance'])
const normalize = (name) => name?.trim().toLowerCase()

export function analyzeRecord(record) {
  const history = [...(record.history ?? [])].sort((a, b) => a.year - b.year)
  const ownership = history.filter((event) => transfers.has(event.type))
  const lastOwner = ownership.at(-1)?.to
  const lenders = new Set()
  for (const event of history) {
    if (event.type === 'mortgage') lenders.add(normalize(event.to))
    if (event.type === 'mortgageRelease' && normalize(event.from)) lenders.delete(normalize(event.from))
  }
  const issues = [
    [history.some((event) => event.type === 'dispute' && event.open), 'dispute', 'history'],
    [!record.deedNumber?.trim(), 'deed', 'deed'],
    [directions.some((side) => !record.boundaries?.[side]?.name), 'boundaries', 'boundaries'],
    [!roadSides(record).length, 'road', 'road'],
    [lenders.size > 0, 'mortgage', 'history'],
    [!lastOwner || normalize(lastOwner) !== normalize(record.ownerName) || ownership.some((event, index) =>
      !event.from || !event.to || (index > 0 && normalize(event.from) !== normalize(ownership[index - 1].to))), 'history', 'history'],
  ]
  return issues.filter(([flag]) => flag).map(([, term, item]) => ({ term, item }))
}
