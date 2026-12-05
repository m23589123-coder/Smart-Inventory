import { CalendarClock, PackageX, Scale, TrendingDown } from 'lucide-react'

export const alertTypes = {
  lowStock: { icon: PackageX },
  expiry: { icon: CalendarClock },
  discrepancy: { icon: Scale },
  loss: { icon: TrendingDown },
}

export const alertTone = (alert) => (alert.severity === 'critical' ? 'danger' : 'warning')

/** Where an alert should take the user for review. */
export const alertLink = (alert) => {
  const id = alert.productId
  if (alert.type === 'lowStock') return `/products?view=${id}`
  if (alert.type === 'expiry' || alert.cause === 'expired') return `/expiry?q=${id}`
  return `/audit?q=${id}`
}

export function alertMessage(alert, t, format) {
  switch (alert.type) {
    case 'lowStock':
      return alert.quantity === 0
        ? t('al.msg.out')
        : t('al.msg.low', { quantity: format.number(alert.quantity), min: format.number(alert.minStock) })
    case 'expiry':
      return t('al.msg.expiry', { quantity: format.number(alert.quantity), days: format.number(alert.days) })
    case 'discrepancy':
      return t(alert.difference < 0 ? 'al.msg.shortage' : 'al.msg.surplus', { n: format.number(Math.abs(alert.difference)) })
    default:
      return t(alert.cause === 'expired' ? 'al.msg.lossExpired' : 'al.msg.lossShortage', {
        quantity: format.number(alert.quantity),
        value: format.money(alert.value),
      })
  }
}
