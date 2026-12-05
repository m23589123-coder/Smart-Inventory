import { ArrowDownLeft, ArrowUpRight, CircleCheck, CircleAlert, TriangleAlert, Info } from 'lucide-react'
import { useApp } from '../../state/context'
import { expiryState, stockStatus } from '../../utils/inventory'

const toneIcons = {
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  neutral: Info,
  in: ArrowDownLeft,
  out: ArrowUpRight,
}

/** Status is always icon + text, never colour alone. */
export default function StatusBadge({ tone = 'neutral', icon, children }) {
  const Icon = icon ?? toneIcons[tone]
  return (
    <span className={`badge badge-${tone}`}>
      <Icon size={13} aria-hidden="true" />
      {children}
    </span>
  )
}

const stockTones = { in: 'success', low: 'warning', out: 'danger' }
const expiryTones = { expired: 'danger', critical: 'danger', soon: 'warning', ok: 'success', none: 'neutral' }
const auditTones = { match: 'success', shortage: 'danger', surplus: 'warning', pending: 'neutral' }

export function StockBadge({ product }) {
  const { t } = useApp()
  const status = stockStatus(product)
  return <StatusBadge tone={stockTones[status]}>{t(`status.${status}`)}</StatusBadge>
}

export function ExpiryBadge({ product }) {
  const { t } = useApp()
  const state = expiryState(product)
  return <StatusBadge tone={expiryTones[state]}>{t(`exp.${state}`)}</StatusBadge>
}

export function AuditBadge({ result }) {
  const { t } = useApp()
  return <StatusBadge tone={auditTones[result]}>{t(`audit.${result}`)}</StatusBadge>
}

export function DirectionBadge({ direction }) {
  const { t } = useApp()
  return <StatusBadge tone={direction}>{t(`dir.${direction}`)}</StatusBadge>
}
