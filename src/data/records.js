import lk from './lk/records.json'
import pk from './pk/records.json'

export const directions = ['north', 'east', 'south', 'west']

export const getRecords = (country) => ({ lk, pk }[country] ?? [])

export const getRecord = (country, id) =>
  getRecords(country).find((r) => r.id === id)

const searchableValues = (record) => [
  record.id,
  record.plotNumber,
  record.ownerName,
  record.deedNumber,
  record.place,
  ...directions.map((side) => record.boundaries?.[side]?.name),
  ...(record.history ?? []).flatMap((event) => [event.from, event.to]),
].filter(Boolean)

export const searchRecords = (country, query) => {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return getRecords(country).filter((r) =>
    searchableValues(r).some((v) => String(v).toLowerCase().includes(q)),
  )
}
export const roadSides = (record) => directions.filter((side) => record.boundaries?.[side]?.type === 'road')

export const roadAccessEntries = (record) => roadSides(record).map((side) => ({
  side,
  name: record.boundaries?.[side]?.name || null,
}))

export const areaUnitKey = (country) => (country === 'pk' ? 'marla' : 'perches')

const transfers = new Set(['sale', 'gift', 'inheritance'])
const normalize = (name) => name?.trim().toLowerCase()

export function analyzeRecord(record) {
  const history = [...(record.history ?? [])].sort((a, b) => a.year - b.year)
  const ownership = history.filter((event) => transfers.has(event.type))
  const lastOwner = ownership.at(-1)?.to
  const openDisputes = history.filter((event) => event.type === 'dispute' && event.open)
  const missingBoundaries = directions.filter((side) => !record.boundaries?.[side]?.name)

  const mortgages = new Map()
  for (const event of history) {
    if (event.type === 'mortgage') {
      const lenderKey = normalize(event.to) || '__unknown__'
      const list = mortgages.get(lenderKey) ?? []
      list.push({ lender: event.to || null, year: event.year ?? null })
      mortgages.set(lenderKey, list)
    }
    if (event.type === 'mortgageRelease') {
      const lenderKey = normalize(event.from)
      const list = lenderKey ? mortgages.get(lenderKey) : null
      if (list?.length) list.shift()
    }
  }
  const openMortgages = [...mortgages.values()].flat()

  const historyEvidence = []
  if (ownership.length === 0) {
    historyEvidence.push({ key: 'historyNoTransfers' })
  } else {
    ownership.forEach((event) => {
      if (!event.from || !event.to) {
        historyEvidence.push({ key: 'historyMissingParty', year: event.year ?? null })
      }
    })
    if (lastOwner && normalize(lastOwner) !== normalize(record.ownerName)) {
      historyEvidence.push({
        key: 'historyOwnerMismatch',
        recorded: lastOwner || null,
        current: record.ownerName || null,
      })
    }
    for (let index = 1; index < ownership.length; index += 1) {
      const previous = ownership[index - 1]
      const current = ownership[index]
      if (normalize(current.from) !== normalize(previous.to)) {
        historyEvidence.push({
          key: 'historyGap',
          previous: previous.to || null,
          next: current.from || null,
          year: current.year ?? null,
        })
      }
    }
  }

  const issues = [
    [openDisputes.length > 0, 'dispute', 'history', openDisputes.map((event) => ({
      key: 'disputeOpen',
      year: event.year ?? null,
    }))],
    [!record.deedNumber?.trim(), 'deed', 'deed', [{ key: 'deedMissing' }]],
    [missingBoundaries.length > 0, 'boundaries', 'boundaries', [{
      key: 'boundariesMissing',
      sides: missingBoundaries,
    }]],
    [!roadSides(record).length, 'road', 'road', [{ key: 'roadMissing' }]],
    [openMortgages.length > 0, 'mortgage', 'history', openMortgages.map(({ lender, year }) => ({
      key: 'mortgageOpen',
      lender,
      year,
    }))],
    [historyEvidence.length > 0, 'history', 'history', historyEvidence],
  ]
  return issues.filter(([flag]) => flag).map(([, term, item, evidence]) => ({ term, item, evidence }))
}
