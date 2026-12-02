import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'
import { getSaved } from '../storage'
import { areaUnitKey, getRecord, getRecords, roadSides, searchRecords } from '../data/records'
import { clearSearches, recentRecords, recentSearches, rememberSearch } from '../data/activity'

export default function Search() {
  const { t } = useTranslation()
  const country = getSaved('pp-country')
  const [params, setParams] = useSearchParams()
  const submitted = params.get('q')
  const roadOnly = params.get('road') === '1'
  const [draft, setDraft] = useState(null)
  const [recent, setRecent] = useState(() => recentSearches(country))
  const [viewed] = useState(() => recentRecords(country))
  const query = draft ?? submitted ?? ''
  const examples = getRecords(country).map((record) => record.plotNumber)

  if (!country) return <Navigate to="/" replace />

  const run = (value) => {
    const term = value.trim()
    setDraft(null)
    setParams(roadOnly ? { q: term, road: '1' } : { q: term })
    setRecent(rememberSearch(country, term))
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (query.trim()) run(query)
  }

  const matches = submitted === null ? [] : searchRecords(country, submitted)
  const results = roadOnly ? matches.filter((record) => roadSides(record).length) : matches

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-forest">{t('search.title')}</h1>

      <p className="pp-intro">{t('search.sampleNote')}</p>
      <div className="pp-actions">
        <Link className="pp-button" to="/saved">{t('product.saved')}</Link>
        <Link className="pp-button" to="/compare">{t('product.compare')}</Link>
      </div>

      <form onSubmit={onSubmit} className="mt-6">
        <label htmlFor="q" className="block text-lg font-semibold text-forest">
          {t('search.label')}
        </label>
        <input
          id="q"
          type="text"
          value={query}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={examples[0]}
          autoComplete="off"
          className="mt-2 w-full min-h-[56px] rounded-2xl border-2 border-line bg-paper px-4 text-lg focus:border-forest focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-forest"
        />
        <button
          type="submit"
          disabled={!query.trim()}
          className="mt-4 w-full min-h-[56px] rounded-2xl bg-forest px-4 text-lg font-semibold text-white shadow-md transition active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-ink/30 disabled:shadow-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          {t('search.button')}
        </button>
      </form>

      <div className="mt-5">
        <p className="text-ink/80">{t('search.tryThese')}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => run(ex)}
              className="min-h-[44px] rounded-full border border-line bg-paper px-4 font-semibold text-forest hover:border-forest focus-visible:outline-4 focus-visible:outline-forest"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {recent.length > 0 && <section className="pp-panel">
        <h2>{t('product.recent')}</h2>
        <div className="pp-actions">
          {recent.map((term) => <button key={term} type="button" className="pp-button wrap-anywhere" onClick={() => run(term)}>{term}</button>)}
          <button type="button" className="pp-button" onClick={() => { clearSearches(country); setRecent([]) }}>{t('product.clear')}</button>
        </div>
      </section>}

      {viewed.length > 0 && <section className="pp-panel">
        <h2>{t('product.recentRecords')}</h2>
        <div className="pp-actions">
          {viewed.map((recordId) => {
            const record = getRecord(country, recordId)
            return record && (
              <Link key={recordId} className="pp-button" to={'/record/' + recordId}>
                <bdi>{record.plotNumber} · {record.ownerName}</bdi>
              </Link>
            )
          })}
        </div>
      </section>}

      {submitted !== null && (
        <section className="mt-6">
          <label className="flex min-h-12 items-center gap-2">
            <input className="size-5" type="checkbox" checked={roadOnly} onChange={(e) =>
              setParams(e.target.checked ? { q: submitted, road: '1' } : { q: submitted })} />
            {t('product.roadFilter')}
          </label>
          <p className="mb-3" role="status">{t('product.matches', { count: results.length })}</p>
          {results.length === 0 ? (
            <p className="rounded-2xl border border-line bg-paper p-4">{t('search.noResults')}</p>
          ) : (
            <ul className="grid gap-3">
              {results.map((r) => (
                <li key={r.id}>
                  <Link
                    to={`/record/${r.id}`}
                    state={{ search: params.toString() }}
                    className="flex items-center gap-3 min-h-[76px] rounded-2xl border border-line bg-paper p-4 shadow-md transition hover:border-forest hover:shadow-lg focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    <span className="flex-1">
                      <span className="block text-lg font-bold text-forest">{r.ownerName}</span>
                      <span className="block text-ink/80">
                        {r.plotNumber} · {r.perches} {t('record.' + areaUnitKey(country))} · {r.place}
                      </span>
                    </span>
                    <ChevronRight className="shrink-0 text-forest rtl:rotate-180" size={24} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <p className="mt-8 text-sm text-ink/70">{t('search.sampleNote')}</p>
    </div>
  )
}
