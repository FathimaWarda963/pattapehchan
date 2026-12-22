import { useTranslation } from 'react-i18next'
import { evidenceText } from '../data/evidence'

export default function EvidenceList({ evidence }) {
  const { t } = useTranslation()
  if (!evidence?.length) return null
  return (
    <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-ink/80">
      {evidence.map((entry, index) => (
        <li key={entry.key + '-' + index}>
          {evidenceText(t, entry)}
        </li>
      ))}
    </ul>
  )
}
