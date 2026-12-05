import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { useApp } from '../../state/context'

const icons = { success: CircleCheck, info: Info, warning: TriangleAlert }

export default function Toast({ message, tone = 'success', onClose }) {
  const { t } = useApp()
  const Icon = icons[tone]
  return (
    <div className={`toast toast-${tone}`}>
      <Icon size={18} aria-hidden="true" />
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label={t('c.close')}>
        <X size={15} />
      </button>
    </div>
  )
}
