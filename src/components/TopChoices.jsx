import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Globe } from 'lucide-react'

export default function TopChoices({ onBack }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <div className="flex w-full flex-wrap justify-between gap-2">
      <button type="button" className="pp-button pp-primary" onClick={onBack}>
        <ArrowLeft className="rtl:rotate-180" size={22} aria-hidden="true" />
        {t('back')}
      </button>
      <button type="button" className="pp-button pp-language" onClick={() => navigate('/')}>
        <Globe size={22} aria-hidden="true" />
        <span>Language - زبان- மொழி - භාෂාව</span>
      </button>
    </div>
  )
}