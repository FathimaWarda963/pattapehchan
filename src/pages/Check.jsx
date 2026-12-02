import { useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronDown, CheckCircle2, RotateCcw } from 'lucide-react'
import { getSaved } from '../storage'
import { checkItems as ids, getProgress, saveProgress } from '../data/activity'
import { getRecord } from '../data/records'
import { ReadAloud } from '../components/Guidance'

export default function Check() {
  const country = getSaved('pp-country')
  const [params, setParams] = useSearchParams()
  if (!country) return <Navigate to="/" replace />
  const record = getRecord(country, params.get('record'))
  const guided = params.get('guided') === '1'
  const setGuided = () => {
    const next = new URLSearchParams(params)
    if (guided) next.delete('guided')
    else next.set('guided', '1')
    setParams(next, { replace: true })
  }
  return <Checklist key={country + (record?.id || '')} country={country} record={record} missing={params.has('record') && !record}
    guided={guided} setGuided={setGuided} preferred={params.get('item')} />
}

function Checklist({ country, record, missing, guided, setGuided, preferred }) {
  const { t } = useTranslation()
  const [done, setDone] = useState(() => getProgress(country, record?.id))
  const [current, setCurrent] = useState(null)
  const next = ids.find((id) => !done.includes(id)) || ids.at(-1)
  const index = ids.indexOf(current || (ids.includes(preferred) ? preferred : next))
  const visible = guided ? [ids[index]] : ids

  const toggle = (id) => {
    if (guided) setCurrent(id)
    const next = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    setDone(next)
    saveProgress(country, record?.id, next)
  }

  const reset = () => {
    if (!window.confirm(t('check.resetConfirm'))) return
    setCurrent(null)
    setDone([])
    saveProgress(country, record?.id, [])
  }

  const percent = Math.round((done.length / ids.length) * 100)

  return (
    <div className={guided ? 'pp-guided' : undefined}>
      <h1 className="font-display text-3xl font-bold text-forest">{t('home.check.title')}</h1>

      {missing && <p role="status" className="pp-panel">{t('record.notFound')}</p>}
      {record && <Link className="pp-link block mt-3" to={'/record/' + record.id}><bdi>{record.plotNumber} · {record.ownerName}</bdi></Link>}
        <>
          <p className="pp-intro">{t(country === 'lk' ? 'check.intro' : 'product.generalChecklist')}</p>
          <div className="pp-actions">
            <button className="pp-button" type="button" aria-pressed={guided} onClick={setGuided}>{t('product.oneAtTime')}</button>
            <Link className="pp-button" to={'/summary' + (record ? '?record=' + record.id : '')}>{t('summary.open')}</Link>
            <ReadAloud key={guided ? index : 'all'} text={[t('product.generalChecklist'), ...visible.map((id) =>
              t('check.items.' + id + '.title'))]} />
          </div>

          <div className="mt-5">
            <p className="font-semibold text-forest" aria-live="polite">
              {t('check.progress', { done: done.length, total: ids.length })}
            </p>
            <div
              role="progressbar"
              aria-label={t('home.check.title')}
              aria-valuemin={0}
              aria-valuemax={ids.length}
              aria-valuenow={done.length}
              className="mt-2 h-3 w-full overflow-hidden rounded-full bg-line"
            >
              <div
                className="h-full rounded-full bg-forest transition-all"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          <ol className="mt-6 grid gap-3">
            {visible.map((id) => {
              const i = ids.indexOf(id)
              const checked = done.includes(id)
              return (
                <li
                  key={id}
                  id={id}
                  className={
                    'rounded-2xl border bg-paper p-4 shadow-md ' +
                    (checked ? 'border-forest' : 'border-line')
                  }
                >
                  <label className={'flex cursor-pointer items-start gap-4 ' + (guided ? 'min-h-16' : 'min-h-11')}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(id)}
                      className="mt-1 h-7 w-7 shrink-0 accent-[#1f4d3a]"
                    />
                    <span className="flex-1 text-lg font-bold text-forest">
                      {i + 1}. {t(`check.items.${id}.title`)}
                    </span>
                  </label>

                  <details className="group mt-2 ms-11">
                    <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 font-semibold text-ink/80 focus-visible:outline-4 focus-visible:outline-forest">
                      <ChevronDown
                        size={20}
                        aria-hidden="true"
                        className="transition group-open:rotate-180"
                      />
                      {t('check.details')}
                    </summary>
                    <p className="pb-2 text-ink/90">{t(country === 'pk' ? 'product.checkAdvice.' + id : `check.items.${id}.detail`)}</p>
                  </details>
                </li>
              )
            })}
          </ol>
          {guided && <div className="pp-actions">
            <button className="pp-button" type="button" disabled={index === 0} onClick={() => setCurrent(ids[index - 1])}>{t('back')}</button>
            <button className="pp-button pp-primary" type="button" disabled={index === ids.length - 1}
              onClick={() => setCurrent(ids[index + 1])}>{t('product.nextStep')}</button>
            <p role="status">{t('product.tourStep', { step: index + 1, total: ids.length })}</p>
          </div>}

          {done.length === ids.length && (
            <p className="mt-6 flex gap-3 rounded-2xl border border-forest bg-paper p-4 font-semibold text-forest">
              <CheckCircle2 className="shrink-0" size={24} aria-hidden="true" />
              <span>{t('check.allDone')}</span>
            </p>
          )}

          <button
            type="button"
            onClick={reset}
            disabled={done.length === 0}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-line bg-paper px-4 font-semibold text-forest disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-4 focus-visible:outline-forest"
          >
            <RotateCcw size={20} aria-hidden="true" />
            {t('check.reset')}
          </button>

          <p className="mt-6 rounded-2xl border border-line bg-paper p-4 text-sm text-ink/80">
            {t('check.disclaimer')}
          </p>
        </>
    </div>
  )
}
