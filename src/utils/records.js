import { DEMO_TODAY } from '../data/products'
import { addDays, daysBetween } from './dates'

export const PERIODS = ['7', '30', '90', '180']

export const periodOptions = (t) => PERIODS.map((p) => ({ value: p, label: t(`c.last${p}`) }))

export const inPeriod = (records, days) => {
  const from = addDays(DEMO_TODAY, -(Number(days) - 1))
  return records.filter((r) => r.date >= from)
}

export const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0)

/**
 * Groups records into equal time buckets ending on the demo date:
 * daily up to 30 days, weekly up to 90, then 30-day blocks.
 * `measures` maps an output key to a function of one record.
 */
export function timeSeries(records, days, measures, formatDay) {
  const span = Number(days)
  const size = span <= 30 ? 1 : span <= 90 ? 7 : 30
  const count = Math.ceil(span / size)
  const buckets = Array.from({ length: count }, (_, i) => {
    const age = count - 1 - i
    const start = addDays(DEMO_TODAY, -Math.min(span - 1, (age + 1) * size - 1))
    const bucket = { label: formatDay(start) }
    Object.keys(measures).forEach((key) => (bucket[key] = 0))
    return bucket
  })
  for (const record of records) {
    const age = Math.floor(daysBetween(record.date, DEMO_TODAY) / size)
    const bucket = buckets[count - 1 - age]
    if (!bucket || daysBetween(record.date, DEMO_TODAY) >= span) continue
    for (const [key, measure] of Object.entries(measures)) bucket[key] += measure(record)
  }
  return buckets
}

/** Totals per product, largest value first. */
export function byProduct(records) {
  const map = new Map()
  for (const r of records) {
    const row = map.get(r.productId) ?? { id: r.productId, records: 0, quantity: 0, total: 0 }
    row.records += 1
    row.quantity += r.quantity
    row.total += r.total
    map.set(r.productId, row)
  }
  return [...map.values()].sort((a, b) => b.total - a.total)
}
