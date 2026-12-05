import { DEMO_TODAY } from '../data/products'
import { daysBetween } from './dates'

export const NEAR_EXPIRY_DAYS = 30
/** Shortages worth at least this much are also raised as potential-loss alerts. */
export const LOSS_ALERT_VALUE = 100

export const stockStatus = (p) => {
  if (p.quantity === 0) return 'out'
  return p.quantity <= p.minStock ? 'low' : 'in'
}

export const needsReorder = (p) => p.quantity <= p.minStock

export const daysToExpiry = (p) => (p.expiry ? daysBetween(DEMO_TODAY, p.expiry) : null)

export const expiryState = (p) => {
  const days = daysToExpiry(p)
  if (days === null) return 'none'
  if (days < 0) return 'expired'
  if (days <= 7) return 'critical'
  if (days <= NEAR_EXPIRY_DAYS) return 'soon'
  return 'ok'
}

export const isNearExpiry = (p) => ['critical', 'soon'].includes(expiryState(p))

/** One row per product comparing recorded and counted quantities. */
export const auditRows = (products, counts) =>
  products.map((product) => {
    const count = counts[product.id]
    const actual = count ? count.actual : null
    const difference = count ? count.actual - product.quantity : null
    let result = 'pending'
    if (count) result = difference === 0 ? 'match' : difference < 0 ? 'shortage' : 'surplus'
    return {
      id: product.id,
      product,
      recorded: product.quantity,
      actual,
      difference,
      value: count ? difference * product.cost : 0,
      countedAt: count?.countedAt ?? null,
      result,
    }
  })

export function buildAlerts(products, counts) {
  const alerts = []
  const add = (type, severity, productId, extra, key = type) =>
    alerts.push({ id: `${key}:${productId}`, type, severity, productId, date: DEMO_TODAY, ...extra })

  for (const p of products) {
    if (needsReorder(p)) {
      add('lowStock', p.quantity === 0 ? 'critical' : 'warning', p.id, { quantity: p.quantity, minStock: p.minStock })
    }
    if (p.quantity === 0) continue
    const state = expiryState(p)
    if (state === 'expired') {
      add('loss', 'critical', p.id, { cause: 'expired', quantity: p.quantity, value: p.quantity * p.cost })
    } else if (state === 'critical' || state === 'soon') {
      add('expiry', state === 'critical' ? 'critical' : 'warning', p.id, {
        days: daysToExpiry(p),
        quantity: p.quantity,
      })
    }
  }

  for (const row of auditRows(products, counts)) {
    if (row.result === 'pending' || row.result === 'match') continue
    const shortage = row.result === 'shortage'
    add('discrepancy', shortage ? 'critical' : 'warning', row.id, { difference: row.difference, date: row.countedAt })
    if (shortage && -row.value >= LOSS_ALERT_VALUE) {
      add(
        'loss',
        'critical',
        row.id,
        { cause: 'shortage', quantity: -row.difference, value: -row.value, date: row.countedAt },
        'shortageLoss',
      )
    }
  }

  const rank = { critical: 0, warning: 1 }
  return alerts.sort((a, b) => rank[a.severity] - rank[b.severity] || b.date.localeCompare(a.date))
}

export const matchesProduct = (product, query) => {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [product.id, product.name.ar, product.name.en].some((v) => v.toLowerCase().includes(q))
}
