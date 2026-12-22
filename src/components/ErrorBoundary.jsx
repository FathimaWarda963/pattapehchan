import { Component } from 'react'
import { useTranslation } from 'react-i18next'
import { clearActivity } from '../data/activity'
import { clearPrefix } from '../storage'

function ErrorFallback() {
  const { t } = useTranslation()
  const clearSaved = () => {
    if (!window.confirm(t('product.errorClearConfirm'))) return
    clearActivity()
    clearPrefix('pp-settings')
    window.location.reload()
  }
  return (
    <main className="min-h-screen px-4 py-10">
      <section className="pp-panel mx-auto max-w-2xl">
        <h1 className="pp-title">{t('product.errorTitle')}</h1>
        <p className="mt-3">{t('product.errorBody')}</p>
        <div className="pp-actions">
          <button type="button" className="pp-button pp-primary" onClick={() => window.location.reload()}>
            {t('product.reload')}
          </button>
          <button type="button" className="pp-button" onClick={clearSaved}>
            {t('product.clearSaved')}
          </button>
          <a className="pp-button" href="/home">{t('product.goHome')}</a>
        </div>
      </section>
    </main>
  )
}

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    console.error('PattaPehchan error boundary', error, info)
  }

  render() {
    if (this.state.failed) return <ErrorFallback />
    return this.props.children
  }
}
