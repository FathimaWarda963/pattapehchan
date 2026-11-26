import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Stepper from '../components/Stepper'
import { ReadAloud } from '../components/Guidance'
import { getSaved } from '../storage'

const paths = [['find', '/search'], ['check', '/check'], ['inherit', '/calculator'], ['track', '/track']]

export default function Guide() {
  const { t } = useTranslation()
  const [task, setTask] = useState(null)
  if (!getSaved('pp-country')) return <Navigate to="/" replace />
  const selected = paths.find(([key]) => key === task)
  return <div className="pp-guided">
    <Stepper step={selected ? 2 : 1} labels={[t('product.chooseTask'), t('product.nextStep')]} />
    <h1 className="pp-title mt-5">{t('product.guide')}</h1>
    <p className="pp-intro">{t('product.guideIntro')}</p>
    <ReadAloud key={task || 'intro'} text={selected
      ? [t('home.' + task + '.title'), t('home.' + task + '.desc')]
      : [t('product.guideIntro'), ...paths.map(([key]) => t('home.' + key + '.title'))]} />
    {selected ? <section className="pp-panel pp-accent">
      <h2>{t('home.' + task + '.title')}</h2>
      <p className="mt-2">{t('home.' + task + '.desc')}</p>
      <div className="pp-actions">
        <Link className="pp-button pp-primary" to={selected[1] + (task === 'check' ? '?guided=1' : '')}>{t('product.openTask')}</Link>
        <button className="pp-button" onClick={() => setTask(null)}>{t('back')}</button>
      </div>
    </section> : <div className="mt-5 grid gap-3">
      {paths.map(([key]) => <button key={key} className="pp-button" onClick={() => setTask(key)}>
        {t('home.' + key + '.title')}
      </button>)}
    </div>}
  </div>
}
