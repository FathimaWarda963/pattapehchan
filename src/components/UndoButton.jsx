import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RotateCcw, Undo2 } from 'lucide-react'

export default function UndoButton({ label, disabled, onAction }) {
  const { t } = useTranslation()
  const [undo, setUndo] = useState(null)
  const canUndo = undo && disabled

  const click = () => {
    if (canUndo) {
      undo()
      setUndo(null)
      return
    }
    const restore = onAction()
    setUndo(() => restore)
  }

  const Icon = canUndo ? Undo2 : RotateCcw
  return (
    <button type="button" className="pp-button mt-6" onClick={click} disabled={disabled && !canUndo}>
      <Icon size={20} aria-hidden="true" />
      {canUndo ? t('undo') : label}
    </button>
  )
}