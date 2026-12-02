import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from 'lucide-react'
import { getSaved } from '../storage'
import { areaUnitKey, directions, getRecord, roadSides } from '../data/records'
import { bookmarks, rememberRecord, toggleBookmark } from '../data/activity'
import { HelpLink } from '../components/Guidance'
import { RecordAssistant } from './RecordTools'

const SQFT_PER_PERCH = 272.25

function Card({ title, children }) {
  return (
    <section className="mt-5 rounded-2xl border border-line bg-paper p-5 shadow-md">
      <h2 className="text-xl font-bold text-forest">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

export default function RecordResult() {
  const { id } = useParams()
  const { state } = useLocation()
  const { t } = useTranslation()
  const country = getSaved('pp-country')
  const [saved, setSaved] = useState(() => bookmarks(country))

  useEffect(() => {
    if (country && id && getRecord(country, id)) rememberRecord(country, id)
  }, [country, id])

  if (!country) return <Navigate to="/" replace />
  const record = getRecord(country, id)

  const back = (
    <Link
      to={state?.search ? '/search?' + state.search : '/search'}
      className="inline-flex items-center gap-2 min-h-[44px] rounded-lg px-1 font-semibold text-forest focus-visible:outline-4 focus-visible:outline-forest"
    >
      <ArrowLeft className="rtl:rotate-180" size={22} aria-hidden="true" />
      {t('record.back')}
    </Link>
  )

  if (!record) {
    return (
      <div>
        {back}
        <p className="mt-4">{t('record.notFound')}</p>
      </div>
    )
  }

  const sqft = Math.round(record.perches * SQFT_PER_PERCH).toLocaleString('en-US')
  const unit = t('record.' + areaUnitKey(country))
  const roads = roadSides(record).map((d) => t('record.' + d))

  return (
    <div>
      {back}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold text-forest">{record.ownerName}</h1>
        <span className="rounded-full border border-rose-line bg-rose-soft px-3 py-1 text-sm font-semibold text-rose-deep">
          {t('record.sample')}
        </span>
      </div>

      <div className="pp-actions">
        <button type="button" className="pp-button" aria-pressed={saved.includes(id)}
          onClick={() => setSaved(toggleBookmark(country, id))}>{t(saved.includes(id) ? 'product.removeBookmark' : 'product.bookmark')}</button>
        <Link className="pp-button" to={'/compare?a=' + id}>{t('product.compare')}</Link>
        <Link className="pp-button" to={'/summary?record=' + id}>{t('summary.open')}</Link>
      </div>
      <RecordAssistant record={record} country={country} />

      <Card title={t('record.deed')}>
        <dl className="grid gap-3">
          <div>
            <dt className="text-sm text-ink/70">{t('record.plot')}</dt>
            <dd className="text-lg font-semibold">{record.plotNumber}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/70"><HelpLink term="deed">{t('record.deed')}</HelpLink></dt>
            <dd className="text-lg font-semibold">{record.deedNumber || t('product.missingValue')}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/70">{t('record.place')}</dt>
            <dd className="text-lg font-semibold">{record.place}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink/70">{t('record.extent')}</dt>
            <dd className="text-lg font-semibold">
              {record.perches} {unit} ({sqft} {t('record.sqft')})
            </dd>
          </div>
        </dl>
      </Card>

      <Card title={t('record.boundaries')}>
        <p className="mb-3">{t('product.boundaryDiagram')}</p>
        <ul className="pp-boundaries" dir="ltr">
          {directions.map((d) => (
            <li key={d} data-side={d} dir="auto" className="rounded-lg border border-line bg-cream p-2 wrap-anywhere">
              <strong className="block text-forest">{t('record.' + d)}</strong>
              <span>
                {record.boundaries[d]?.name
                  ? t('record.' + record.boundaries[d].type) + ' · ' + record.boundaries[d].name
                  : t('product.missingValue')}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-cream p-3 font-semibold">
          <span className="text-forest">{t('record.roadAccess')}: </span>
          {roads.length > 0
            ? t('record.roadOn', { sides: roads.join(', ') })
            : t('record.noRoad')}
        </p>
      </Card>

      <Card title={t('record.history')}>
        <p className="mb-3">{t('product.ownershipNote')}</p>
        <ol className="ms-2 border-s-2 border-line">
          {record.history.map((h, i) => (
            <li key={i} className="relative ps-6 pb-6 last:pb-0">
              <span
                className={
                  'absolute -start-[9px] top-1 h-4 w-4 rounded-full border-2 border-paper ' +
                  (h.type === 'dispute' ? 'bg-red-700' : 'bg-forest')
                }
                aria-hidden="true"
              />
              <p className="text-lg font-bold text-forest">
                {h.year} · {t('record.' + h.type)}
              </p>
              {h.from && (
                <p className="text-ink/90">
                  {t('record.from')}: {h.from}
                </p>
              )}
              {h.to && (
                <p className="text-ink/90">
                  {t('record.to')}: {h.to}
                </p>
              )}
              {h.open && (
                <span className="mt-1 inline-block rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-900">
                  {t('record.open')}
                </span>
              )}
            </li>
          ))}
        </ol>
      </Card>

      <p className="mt-6 rounded-2xl border border-line bg-paper p-4 text-sm text-ink/80">
        {t('record.disclaimer')}
      </p>
    </div>
  )
}
