import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Home, Search, Calculator, ClipboardList, HelpCircle, Settings, Globe } from 'lucide-react'
import { languages } from '../languages'
import { save } from '../storage'
import Logo from './Logo'
import HoverTip from './HoverTip'
import Icon3 from './Icons'
import { stopAll } from '../audio'

const navItems = [
  { to: '/home', key: 'nav.home', Icon: Home, end: true },
  { to: '/search', key: 'nav.search', Icon: Search },
  { to: '/calculator', key: 'nav.calculator', Icon: Calculator },
  { to: '/track', key: 'nav.track', Icon: ClipboardList },
]

const pageIcons = {
  '/search': 'search', '/check': 'check', '/calculator': 'calc', '/track': 'track',
  '/help': 'help', '/settings': 'settings', '/guide': 'guide', '/saved': 'saved', '/compare': 'compare',
}

export default function Layout() {
  const { t, i18n } = useTranslation()
  const { pathname, hash, key: historyKey } = useLocation()
  const navigate = useNavigate()
  const main = useRef(null)
  useEffect(() => stopAll, [pathname])
  useEffect(() => {
    main.current?.focus({ preventScroll: true })
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  // If the page was opened directly, there's no history, so go Home
  const goBack = () => (historyKey === 'default' ? navigate('/home') : navigate(-1))

  const changeLanguage = (e) => {
    i18n.changeLanguage(e.target.value)
    save('pp-lang', e.target.value)
  }

  const iconLink =
    'flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-sm font-semibold text-forest hover:bg-cream focus-visible:outline-4 focus-visible:outline-forest'

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:mx-4 focus:my-2 focus:p-3 focus:font-semibold">{t('product.skipMain')}</a>
      <header className="sticky top-0 z-10 bg-paper border-b border-line">
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-2">
          <Link to="/home" aria-label="PattaPehchan" className="rounded-xl focus-visible:outline-4 focus-visible:outline-forest">
            <Logo compact />
          </Link>

          <div className="flex items-center gap-1">
            <HoverTip Icon={Globe} title={t('header.language')} body={t('tip.language')}>
              {(id) => (
                <select
                  aria-label={t('header.language')}
                  aria-describedby={id}
                  value={i18n.language}
                  onChange={changeLanguage}
                  className="min-h-[56px] rounded-2xl border border-line bg-paper px-2 text-base font-semibold text-forest focus-visible:outline-4 focus-visible:outline-forest"
                >
                  {languages.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name}
                    </option>
                  ))}
                </select>
              )}
            </HoverTip>

            <HoverTip Icon={HelpCircle} title={t('header.help')} body={t('tip.help')}>
              {(id) => (
                <Link to="/help" aria-describedby={id} className={iconLink}>
                  <HelpCircle size={26} aria-hidden="true" />
                  <span>{t('header.help')}</span>
                </Link>
              )}
            </HoverTip>

            <HoverTip Icon={Settings} title={t('header.settings')} body={t('tip.settings')}>
              {(id) => (
                <Link to="/settings" aria-describedby={id} className={iconLink}>
                  <Settings size={26} aria-hidden="true" />
                  <span>{t('header.settings')}</span>
                </Link>
              )}
            </HoverTip>
          </div>
        </div>
      </header>

      <main ref={main} id="main-content" tabIndex={-1} className="pp-main flex-1 w-full mx-auto px-4 pt-6 pb-32">
        {pathname !== '/home' && !pathname.startsWith('/record/') && (
          <div className="mb-4 flex items-center justify-between">
            <button type="button" className="pp-button pp-back" onClick={goBack}>
              <ArrowLeft className="rtl:rotate-180" size={20} aria-hidden="true" />
              {t('back')}
            </button>
            {pageIcons[pathname] && <Icon3 name={pageIcons[pathname]} />}
          </div>
        )}
        <Outlet />
      </main>

      <nav className="pp-bottom fixed bottom-0 inset-x-0 z-10 bg-paper border-t border-line">
        <ul className="max-w-2xl mx-auto grid grid-cols-4">
          {navItems.map(({ to, key, Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  'flex flex-col items-center justify-center gap-1 min-h-[64px] px-1 text-center wrap-anywhere text-sm font-semibold focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-forest ' +
                  (isActive || (to === '/search' && ['/record/', '/saved', '/compare', '/summary'].some((path) => pathname.startsWith(path)))
                    ? 'text-forest border-t-4 border-forest -mt-px' : 'text-ink/70')
                }
              >
                <Icon size={24} aria-hidden="true" />
                <span>{t(key)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}