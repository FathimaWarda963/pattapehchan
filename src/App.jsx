import { lazy, Suspense } from 'react'
import { Link, Routes, Route } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Layout from './components/Layout'
import LanguageGate from './pages/LanguageGate'
import Welcome from './pages/Welcome'
import CountryStep from './pages/CountryStep'
import Home from './pages/Home'
import Search from './pages/Search'
import RecordResult from './pages/RecordResult'
import Check from './pages/Check'
import Settings from './pages/Settings'
import Help from './components/Guidance'
import Guide from './pages/Guide'
import RecordTools from './pages/RecordTools'
import Summary from './pages/Summary'

const Calculator = lazy(() => import('./pages/Calculator'))
const Track = lazy(() => import('./pages/Track'))

function LoadingPage() {
  const { t } = useTranslation()
  return <p className="pp-panel" role="status">{t('product.loading')}</p>
}

function MissingPage() {
  const { t } = useTranslation()
  return <section>
    <h1 className="pp-title">{t('product.missingPage')}</h1>
    <Link className="pp-button mt-4" to="/home">{t('nav.home')}</Link>
  </section>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LanguageGate />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/country" element={<CountryStep />} />
      <Route element={<Layout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/record/:id" element={<RecordResult />} />
        <Route path="/summary" element={<Summary />} />
        <Route path="/check" element={<Check />} />
        <Route path="/calculator" element={<Suspense fallback={<LoadingPage />}><Calculator /></Suspense>} />
        <Route path="/track" element={<Suspense fallback={<LoadingPage />}><Track /></Suspense>} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<Help />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/saved" element={<RecordTools key="saved" />} />
        <Route path="/compare" element={<RecordTools key="compare" compare />} />
        <Route path="*" element={<MissingPage />} />
      </Route>
    </Routes>
  )
}

export default App
