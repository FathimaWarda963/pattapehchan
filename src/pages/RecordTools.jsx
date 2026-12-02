import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { analyzeRecord, areaUnitKey, getRecords, roadAccessEntries } from '../data/records'
import { bookmarks, getProgress, toggleBookmark } from '../data/activity'
import { HelpLink, ReadAloud } from '../components/Guidance'
import EvidenceList from '../components/Evidence'
import { evidenceText } from '../data/evidence'
import { getSaved } from '../storage'

export function RecordAssistant({ record, country }) {
  const { t } = useTranslation()
  const issues = analyzeRecord(record)
  const progress = getProgress(country, record.id)
  const next = issues.find(({ item }) => !progress.includes(item))
  const path = '/check?record=' + encodeURIComponent(record.id) + (next ? '&item=' + next.item + '#' + next.item : '')
  const issueText = (term) => t('product.issues.' + term)
  const audioText = issues.length
    ? issues.flatMap(({ term, evidence }) => [
        issueText(term),
        ...(evidence ?? []).map((entry) => evidenceText(t, entry)),
      ])
    : [t('product.noFlags')]
  return <section className="pp-panel">
    <h2>{t('product.assistant')}</h2>
    <p className="mt-2">{t('product.assistantIntro')}</p>
    {issues.length ? <ul className="mt-4 grid gap-2">
      {issues.map(({ term, item, evidence }) => <li key={term} className="rounded-xl border-s-4 border-gold bg-cream p-3">
        <strong>{t('product.terms.' + term + '.title')}</strong>
        <p>{issueText(term)}</p>
        <EvidenceList evidence={evidence} />
        {progress.includes(item) && <p className="font-semibold text-forest">{t('product.checkedByYou')}</p>}
        <HelpLink term={term}>{t('product.learnTerm')}</HelpLink>
      </li>)}
    </ul> : <p className="mt-3 font-semibold">{t('product.noFlags')}</p>}
    <div className="pp-actions">
      <Link to={path} className="pp-button pp-primary">{progress.length ? t('product.resume') : t('home.check.title')}</Link>
      <ReadAloud text={audioText} />
    </div>
  </section>
}

export default function RecordTools({ compare = false }) {
  const { t } = useTranslation()
  const country = getSaved('pp-country')
  const [params, setParams] = useSearchParams()
  const [saved, setSaved] = useState(() => bookmarks(country))
  if (!country) return <Navigate to="/" replace />
  const records = getRecords(country)
  if (!compare) {
    const visible = records.filter((record) => saved.includes(record.id) || getProgress(country, record.id).length)
    return <>
      <h1 className="pp-title">{t('product.saved')}</h1>
      <p className="pp-intro">{t('product.localOnly')}</p>
      {visible.length === 0 && <p className="pp-panel">{t('product.savedEmpty')}</p>}
      {visible.map((record) => <section className="pp-panel" key={record.id}>
        <h2><Link className="pp-link" to={'/record/' + record.id}><bdi>{record.plotNumber} · {record.ownerName}</bdi></Link></h2>
        <div className="pp-actions">
          {getProgress(country, record.id).length > 0 && <Link className="pp-button" to={'/check?record=' + record.id}>{t('product.resume')}</Link>}
          <Link className="pp-button" to={'/summary?record=' + record.id}>{t('summary.open')}</Link>
          {saved.includes(record.id) && <button className="pp-button" onClick={() => setSaved(toggleBookmark(country, record.id))}>{t('product.removeBookmark')}</button>}
        </div>
      </section>)}
      <Link className="pp-button mt-5" to="/search">{t('record.back')}</Link>
    </>
  }
  const a = records.find(({ id }) => id === params.get('a'))
  const b = records.find(({ id }) => id === params.get('b'))
  const missing = t('product.missingValue')
  const values = [
    ['owner', (record) => record.ownerName],
    ['deed', (record) => record.deedNumber || missing],
    ['place', (record) => record.place],
    ['extent', (record) => record.perches + ' ' + t('record.' + areaUnitKey(country))],
    ['roadAccess', (record) => {
      const entries = roadAccessEntries(record)
      return entries.length
        ? entries.map(({ side, name }) => t('record.' + side) + ' · ' + (name || missing)).join(', ')
        : t('record.noRoad')
    }],
    ['attention', (record) => analyzeRecord(record).map(({ term }) => t('product.terms.' + term + '.title')).join(', ') || t('product.noFlags')],
  ]
  return <>
    <h1 className="pp-title">{t('product.compare')}</h1>
    <p className="pp-intro">{t('product.compareIntro')}</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {[['a', a], ['b', b]].map(([slot, record], index) => <label key={slot}>
        {t('product.recordNumber', { number: index + 1 })}
        <select className="pp-input" value={record?.id ?? ''} onChange={(event) => {
          const next = new URLSearchParams(params)
          if (event.target.value) next.set(slot, event.target.value)
          else next.delete(slot)
          setParams(next)
        }}>
          <option value="">{t('product.select')}</option>
          {records.map(({ id, plotNumber, ownerName }) => <option key={id} value={id}>{plotNumber} · {ownerName}</option>)}
        </select>
      </label>)}
    </div>
    <p className="mt-3" role="status">{a && b ? (a.id === b.id ? t('product.distinct') : t('product.comparisonReady')) : t('product.pickTwo')}</p>
    {a && b && a.id !== b.id && <dl className="grid gap-3 mt-4">
      {values.map(([field, getValue]) => {
        const left = getValue(a)
        const right = getValue(b)
        const changed = left !== right
        return <div key={field} className={'rounded-xl border p-4 ' + (changed ? 'pp-accent' : 'border-line')}>
          <dt className="font-bold text-forest">{t('record.' + field)} {changed && <span className="text-sm">· {t('product.different')}</span>}</dt>
          <dd className="mt-2 grid gap-3 sm:grid-cols-2">
            {[left, right].map((value, index) => <div key={index} className="wrap-anywhere">
              <p><strong>{t('product.recordNumber', { number: index + 1 })}</strong> <bdi>{value}</bdi></p>
              {field === 'extent' && <div className="mt-2 h-2 rounded bg-line" aria-hidden="true">
                <div className="h-full rounded bg-forest" style={{ width: (index === 0 ? a.perches : b.perches) /
                  Math.max(a.perches, b.perches) * 100 + '%' }} />
              </div>}
            </div>)}
          </dd>
          {changed && <dd className="mt-2">{t('product.compareWhy.' + field)}</dd>}
        </div>
      })}
    </dl>}
  </>
}
