import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ChevronRight, MapPin } from 'lucide-react'
import { getSaved } from '../storage'
import { loadSettings } from '../settings'
import AudioMenu from '../components/AudioMenu'
import Icon, { Fields } from '../components/Icons'
import { checkItems, getProgress } from '../data/activity'
import { getRecords } from '../data/records'

const tasks = [
  { to: '/search', key: 'home.find', icon: 'search' },
  { to: '/check', key: 'home.check', icon: 'check' },
  { to: '/calculator', key: 'home.inherit', icon: 'calc' },
  { to: '/track', key: 'home.track', icon: 'track' },
]

export default function Home() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [audioOn] = useState(() => loadSettings().audio)
  const [active, setActive] = useState(-1)
  const country = getSaved('pp-country')

  if (!country) return <Navigate to="/" replace />

  const dir = i18n.language === 'ur' ? 'rtl' : 'ltr'
  const unfinished = getRecords(country).find((record) => {
    const done = getProgress(country, record.id).length
    return done > 0 && done < checkItems.length
  })
  const generalDone = getProgress(country).length
  const resumePath = unfinished ? '/check?record=' + unfinished.id
    : generalDone > 0 && generalDone < checkItems.length ? '/check' : null
  const options = tasks.map(({ to, key }) => ({
    id: to,
    text: t(key + '.title'),
    onChoose: () => navigate(to),
  }))

  return (
    <div dir="ltr">
      <div dir={dir}>
        <Link
          to="/country"
          state={{ fromHome: true }}
          className="inline-flex items-center gap-2 min-h-[44px] rounded-full border border-line bg-paper px-4 text-forest font-semibold focus-visible:outline-4 focus-visible:outline-forest"
        >
          <MapPin size={18} aria-hidden="true" />
          <span>{t('country.' + country)}</span>
          <span className="text-ink/70 underline">{t('change')}</span>
        </Link>

        <div className="mt-4"><Fields /></div>
        <h1 className="font-display mt-5 text-3xl font-bold text-forest">{t('home.welcome')}</h1>
        <p className="mt-2 text-lg text-ink/80">{t('home.subtitle')}</p>
        <div className="pp-actions">
          <Link className="pp-button pp-primary" to="/guide">{t('product.guide')}</Link>
          <Link className="pp-button" to="/saved">{t('product.saved')}</Link>
        </div>
        <section className="pp-panel pp-accent">
          <h2>{t('product.nextStep')}</h2>
          <p className="mt-2">{t(resumePath ? 'product.nudgeResume' : 'product.nudgeStart', { country: t('country.' + country) })}</p>
          <Link className="pp-link inline-block py-3" to={resumePath || '/search'}>{t(resumePath ? 'product.resume' : 'home.find.title')}</Link>
        </section>

        <ul className="mt-6 grid gap-3">
          {tasks.map(({ to, key, icon }, i) => (
            <li key={to}>
              <Link to={to} className={'pp-task' + (active === i ? ' ring-4 ring-forest/40' : '')}>
                <Icon name={icon} size={68} />
                <span className="flex-1">
                  <span className="block text-xl font-bold text-forest">{t(key + '.title')}</span>
                  <span className="mt-1 block text-base text-ink/80">{t(key + '.desc')}</span>
                </span>
                <ChevronRight className="shrink-0 text-forest rtl:rotate-180" size={22} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {audioOn && (
        <AudioMenu options={options} onActive={setActive} announce={t('spoken.announce.home')} />
      )}
    </div>
  )
}