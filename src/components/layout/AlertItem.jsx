import { Link } from 'react-router-dom'
import { alertLink, alertMessage, alertTone, alertTypes } from './alertMeta'
import { useApp } from '../../state/context'

/** Compact alert row shared by the notification panel and the dashboard. */
export default function AlertItem({ alert, onNavigate }) {
  const { t, L, format, productMap, setRead } = useApp()
  const Icon = alertTypes[alert.type].icon
  const product = productMap.get(alert.productId)

  return (
    <li className={alert.read ? 'alert-item' : 'alert-item is-unread'}>
      <Link
        to={alertLink(alert)}
        onClick={() => {
          setRead([alert.id])
          onNavigate?.()
        }}
      >
        <span className={`icon-chip tone-${alertTone(alert)}`}>
          <Icon size={17} aria-hidden="true" />
        </span>
        <span className="list-main">
          <small className="alert-type">{t(`al.type.${alert.type}`)}</small>
          <strong>{L(product?.name)}</strong>
          <small>{alertMessage(alert, t, format)}</small>
        </span>
        {!alert.read && <span className="unread-dot" aria-label={t('al.new')} />}
      </Link>
    </li>
  )
}
