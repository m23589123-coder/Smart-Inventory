import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import AlertItem from './AlertItem'
import EmptyState from '../ui/EmptyState'
import { useApp, useToast } from '../../state/context'

export default function NotificationPanel() {
  const { t, alerts, prefs, setRead, format } = useApp()
  const notify = useToast()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const visible = alerts.filter((a) => prefs.notify[a.type])
  const unread = visible.filter((a) => !a.read)

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="notifications" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`${t('top.notifications')} (${format.number(unread.length)})`}
      >
        <Bell size={19} />
        {unread.length > 0 && <span className="bell-badge">{format.number(unread.length)}</span>}
      </button>

      {open && (
        <div className="popover notification-panel">
          <header>
            <h2>{t('top.notifications')}</h2>
            <button
              type="button"
              className="link-btn"
              disabled={unread.length === 0}
              onClick={() => {
                setRead(unread.map((a) => a.id))
                notify(t('toast.allRead'))
              }}
            >
              <CheckCheck size={15} aria-hidden="true" />
              {t('al.markAll')}
            </button>
          </header>
          {visible.length === 0 ? (
            <EmptyState title={t('al.empty')} text={t('al.emptyText')} />
          ) : (
            <ul>
              {[...unread, ...visible.filter((a) => a.read)].slice(0, 6).map((alert) => (
                <AlertItem key={alert.id} alert={alert} onNavigate={() => setOpen(false)} />
              ))}
            </ul>
          )}
          <Link to="/alerts" className="popover-footer" onClick={() => setOpen(false)}>
            {t('c.viewAll')}
          </Link>
        </div>
      )}
    </div>
  )
}
