import { TriangleAlert } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'
import { useApp } from '../../state/context'

export default function ConfirmDialog({ title, message, confirmLabel, cancelLabel, tone = 'primary', onConfirm, onCancel }) {
  const { t } = useApp()
  return (
    <Modal
      title={title}
      size="sm"
      onClose={onCancel}
      footer={
        <>
          <Button onClick={onCancel}>{cancelLabel ?? t('c.cancel')}</Button>
          <Button variant={tone} onClick={onConfirm} data-autofocus>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="confirm-body">
        <span className={`icon-chip tone-${tone === 'danger' ? 'danger' : 'warning'}`}>
          <TriangleAlert size={20} aria-hidden="true" />
        </span>
        <p>{message}</p>
      </div>
    </Modal>
  )
}
