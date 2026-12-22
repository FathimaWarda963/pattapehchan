import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CheckCircle2, Circle, Printer } from 'lucide-react'
import { getSaved } from '../storage'
import { analyzeRecord, areaUnitKey, getRecord, roadSides } from '../data/records'
import { checkItems, getProgress } from '../data/activity'
import EvidenceList from '../components/Evidence'

const card = 'mt-5 rounded-2xl border border-line bg-paper p-5 shadow-md'

export default function Summary() {
  const { t, i18n } = useTranslation()
  const country = getSaved('pp-country')
  const [params] = useSearchParams()
  const id = params.get('record')

  if (!country) return <Navigate to="/" replace />

  const record = id ? getRecord(country, id) : null
  const missing = Boolean(id) && !record
  const progress = getProgress(country, record?.id)
  const flags = record ? analyzeRecord(record) : []
  const backTo = record ? '/record/' + record.id : '/check'
  const backText = t(record ? 'summary.backRecord' : 'summary.backChecklist')
  const roads = record ? roadSides(record).map((side) => t('record.' + side)) : []
  const unit = t('record.' + areaUnitKey(country))
  const preparedOn = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(new Date())

  return (
    <div>
      <Link
        to={backTo}
        className="inline-flex items-center gap-2 min-h-[44px] rounded-lg px-1 font-semibold text-forest focus-visible:outline-4 focus-visible:outline-forest"
      >
        <ArrowLeft className="rtl:rotate-180" size={22} aria-hidden="true" />
        {backText}
      </Link>

      <h1 className="pp-title mt-3">{t(record ? 'summary.title' : 'summary.checklistTitle')}</h1>
      <p className="pp-intro">{t('summary.intro')}</p>

      {missing && <p role="status" className="pp-panel">{t('summary.notFound')}</p>}

      {record && (
        <section className={card}>
          <h2 className="text-xl font-bold text-forest">{t('summary.recordTitle')}</h2>
          <dl className="mt-3 grid gap-2">
            {[
              ['owner', record.ownerName],
              ['plot', record.plotNumber],
              ['deed', record.deedNumber || t('product.missingValue')],
              ['place', record.place],
              ['extent', record.perches + ' ' + unit],
              ['roadAccess', roads.length ? t('record.roadOn', { sides: roads.join(', ') }) : t('record.noRoad')],
            ].map(([field, value]) => (
              <div key={field} className="flex flex-wrap justify-between gap-2 border-b border-line py-2 last:border-0">
                <dt className="text-ink/70">{t('record.' + field)}</dt>
                <dd className="font-semibold wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-ink/70">
            {t('summary.flagsCount', { count: flags.length })} · {t('summary.historyCount', { count: record.history?.length ?? 0 })}
          </p>
        </section>
      )}

      {record && (
        <section className={card}>
          <h2 className="text-xl font-bold text-forest">{t('summary.flagsTitle')}</h2>
          {flags.length === 0 ? (
            <p className="mt-2">{t('summary.noFlags')}</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {flags.map(({ term, evidence }) => (
                <li key={term} className="rounded-xl border-s-4 border-gold bg-cream p-3">
                  <strong>{t('product.terms.' + term + '.title')}</strong>
                  <p className="mt-1">{t('product.issues.' + term)}</p>
                  <EvidenceList evidence={evidence} />
                  <p className="mt-2 font-semibold text-forest">{t('summary.questions.' + term)}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 font-semibold">{t('summary.questionsIntro')}</p>
          <p className="mt-1">{t('summary.generalQuestion')}</p>
        </section>
      )}

      {record && (
        <section className={card}>
          <h2 className="text-xl font-bold text-forest">{t('summary.timelineTitle')}</h2>
          {(record.history?.length ?? 0) === 0 ? (
            <p className="mt-2">{t('summary.timelineEmpty')}</p>
          ) : (
            <ol className="mt-3 ms-2 border-s-2 border-line">
              {(record.history ?? []).map((event, index) => (
                <li key={index} className="relative ps-5 pb-4 last:pb-0">
                  <span className="absolute -start-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-paper bg-forest" aria-hidden="true" />
                  <p className="font-semibold text-forest">{event.year} · {t('record.' + event.type)}</p>
                  {event.from && <p className="text-sm">{t('record.from')}: {event.from}</p>}
                  {event.to && <p className="text-sm">{t('record.to')}: {event.to}</p>}
                  {event.open && <p className="text-sm font-semibold text-red-900">{t('record.open')}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <section className={card}>
        <h2 className="text-xl font-bold text-forest">{t('summary.checklistSection')}</h2>
        <p className="mt-2" role="status">
          {t('check.progress', { done: progress.length, total: checkItems.length })}
        </p>
        <ul className="mt-3 grid gap-2">
          {checkItems.map((item) => {
            const checked = progress.includes(item)
            const Icon = checked ? CheckCircle2 : Circle
            return (
              <li key={item} className="flex items-start gap-3 border-b border-line py-2 last:border-0">
                <Icon
                  size={22}
                  aria-hidden="true"
                  className={checked ? 'shrink-0 text-forest' : 'shrink-0 text-ink/50'}
                />
                <span className="flex-1">{t('check.items.' + item + '.title')}</span>
                <span className={'text-sm font-semibold ' + (checked ? 'text-forest' : 'text-ink/70')}>
                  {t(checked ? 'summary.done' : 'summary.todo')}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="pp-actions">
          <Link className="pp-button" to={record ? '/check?record=' + record.id : '/check'}>
            {t(record ? 'product.resume' : 'home.check.title')}
          </Link>
          <Link className="pp-button" to={backTo}>{backText}</Link>
        </div>
      </section>

      <div className="pp-actions">
        <button type="button" className="pp-button pp-primary" onClick={() => window.print()}>
          <Printer size={20} aria-hidden="true" />
          {t('summary.print')}
        </button>
        <Link className="pp-button" to={backTo}>{backText}</Link>
      </div>

      <p className="mt-4 text-sm text-ink/70">{t('summary.preparedOn', { date: preparedOn })}</p>
      <p className="mt-6 rounded-2xl border border-line bg-paper p-4 text-sm text-ink/80">
        {t('summary.disclaimer')}
      </p>
    </div>
  )
}
