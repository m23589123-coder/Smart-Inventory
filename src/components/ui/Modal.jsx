import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { useApp } from '../../state/context'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

// Only the top-most open dialog reacts to the keyboard.
const stack = []

/** `variant="drawer"` slides in from the end side of the screen. */
export default function Modal({ title, description, onClose, footer, children, variant = 'dialog', size = 'md' }) {
  const { t } = useApp()
  const panel = useRef(null)
  const titleId = useId()
  const close = useRef(onClose)

  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const token = {}
    stack.push(token)
    const previous = document.activeElement
    const node = panel.current
    ;(node.querySelector('[data-autofocus]') ?? node).focus()
    document.body.classList.add('no-scroll')

    const onKeyDown = (e) => {
      if (stack.at(-1) !== token) return
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab') return
      const items = [...node.querySelectorAll(FOCUSABLE)]
      if (items.length === 0) return
      const first = items[0]
      const last = items.at(-1)
      if (e.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      stack.splice(stack.indexOf(token), 1)
      if (stack.length === 0) document.body.classList.remove('no-scroll')
      previous?.focus?.()
    }
  }, [])

  return createPortal(
    <div className={`overlay overlay-${variant}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className={`${variant} modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        ref={panel}
      >
        <header className="modal-header">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t('c.close')}>
            <X size={18} />
          </button>
        </header>
        {children && <div className="modal-body">{children}</div>}
        {footer && <footer className="modal-footer">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}
