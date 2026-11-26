import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Volume2, Square } from 'lucide-react'
import { listen } from '../audio'

export function ReadAloud({ text }) {
  const { t, i18n } = useTranslation()
  const [status, setStatus] = useState('idle')
  const cancel = useRef(null)
  useEffect(() => () => cancel.current?.(), [i18n.language])
  function play() {
    if (status === 'playing') {
      cancel.current?.()
      return
    }
    setStatus('playing')
    cancel.current = listen({ pieces: text, lang: i18n.language,
      onEnd: () => setStatus('idle'), onStop: () => setStatus('idle'), onProblem: () => setStatus('error') })
  }
  const Icon = status === 'playing' ? Square : Volume2
  return <div data-no-read>
    <button type="button" className="pp-button" onClick={play}>
      <Icon size={19} aria-hidden="true" /> {t(status === 'playing' ? 'product.stop' : 'spoken.listen')}
    </button>
    {status === 'error' && <p role="status">{t('product.voiceError')}</p>}
  </div>
}

export function HelpLink({ term, children }) {
  return <Link className="pp-link" to={'/help#' + term}>{children}</Link>
}

const terms = ['deed', 'boundaries', 'road', 'history', 'mortgage', 'dispute', 'share']

export default function Help() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()
  const q = params.get('q') || ''
  const active = hash.slice(1)
  const visible = terms.filter((term) => [term, t('product.terms.' + term + '.title'), t('product.terms.' + term + '.body')]
    .some((value) => value.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase())))
  return <>
    <h1 className="pp-title">{t('header.help')}</h1>
    <p className="pp-intro">{t('product.helpIntro')}</p>
    <div className="pp-actions">
      <Link className="pp-button" to="/guide">{t('product.guide')}</Link>
      <Link className="pp-button" to="/welcome">{t('product.walkthrough')}</Link>
    </div>
    <section className="pp-panel">
      <h2>{t('product.glossary')}</h2>
      <label className="block mt-4" htmlFor="glossary-search">{t('product.findTerm')}</label>
      <input className="pp-input" id="glossary-search" type="search" value={q}
        onChange={(event) => setParams(event.target.value ? { q: event.target.value } : {}, { replace: true })} />
      <p role="status" className="mt-2">{t('product.termCount', { count: visible.length })}</p>
      {visible.map((term) => <details key={term} id={term} open={active === term || undefined} className="pp-disclosure">
        <summary>{t('product.terms.' + term + '.title')}</summary>
        <p>{t('product.terms.' + term + '.body')}</p>
        <ReadAloud text={[t('product.terms.' + term + '.body')]} />
      </details>)}
    </section>
  </>
}
