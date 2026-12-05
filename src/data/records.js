/** DEMONSTRATION DATA ONLY — deterministically generated sales, purchases and returns. */
import { DEMO_TODAY, initialProducts } from './products'
import { addDays } from '../utils/dates'

// Small seeded generator: the same records appear on every load.
let seed = 20261205
const random = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const int = (min, max) => min + Math.floor(random() * (max - min + 1))
const pick = (list) => list[int(0, list.length - 1)]
const time = () => `${String(int(8, 20)).padStart(2, '0')}:${String(int(0, 59)).padStart(2, '0')}`

export const suppliers = {
  s1: { ar: 'مؤسسة الواحة للتوريدات (تجريبي)', en: 'Al Waha Supplies (demo)' },
  s2: { ar: 'شركة النخبة للأغذية (تجريبي)', en: 'Elite Foods Co. (demo)' },
  s3: { ar: 'مستودعات الشرق (تجريبي)', en: 'East Warehouses (demo)' },
  s4: { ar: 'تقنية المستقبل التجارية (تجريبي)', en: 'Future Tech Trading (demo)' },
}

export const salesChannels = {
  counter: { ar: 'نقطة البيع', en: 'Store counter' },
  wholesale: { ar: 'طلب بالجملة', en: 'Wholesale order' },
}

export const returnReasons = {
  damaged: { ar: 'منتج تالف', en: 'Damaged item' },
  expired: { ar: 'قرب أو انتهاء الصلاحية', en: 'Expired or near expiry' },
  wrong: { ar: 'صنف غير مطابق', en: 'Wrong item' },
  changed: { ar: 'تغيير رأي العميل', en: 'Customer changed mind' },
}

const supplierFor = (category) => {
  if (category === 'electronics') return 's4'
  if (category === 'food' || category === 'dairy' || category === 'drinks') return 's2'
  return category === 'stationery' ? 's3' : 's1'
}

const SPAN_DAYS = 180

function buildSales() {
  const list = []
  for (let back = SPAN_DAYS - 1; back >= 0; back -= 1) {
    const date = addDays(DEMO_TODAY, -back)
    const count = int(1, 3) + (back < 45 ? 1 : 0)
    for (let i = 0; i < count; i += 1) {
      const product = pick(initialProducts)
      const wholesale = random() < 0.16
      const quantity = wholesale ? int(12, 30) : int(1, product.price > 50 ? 3 : 9)
      list.push({
        date,
        time: time(),
        productId: product.id,
        quantity,
        unitPrice: product.price,
        total: quantity * product.price,
        channel: wholesale ? 'wholesale' : 'counter',
      })
    }
  }
  return list
}

function buildPurchases() {
  const list = []
  for (let back = SPAN_DAYS - 2; back >= 0; back -= int(1, 3)) {
    const date = addDays(DEMO_TODAY, -back)
    const product = pick(initialProducts)
    const quantity = int(2, 8) * (product.cost > 30 ? 5 : 10)
    list.push({
      date,
      time: time(),
      productId: product.id,
      quantity,
      unitPrice: product.cost,
      total: quantity * product.cost,
      supplier: supplierFor(product.category),
    })
  }
  return list
}

function buildReturns(sales, purchases) {
  const list = []
  for (let back = SPAN_DAYS - 4; back >= 0; back -= int(3, 8)) {
    const date = addDays(DEMO_TODAY, -back)
    const fromCustomer = random() < 0.68
    const earlier = (fromCustomer ? sales : purchases).filter((r) => r.date <= date)
    if (earlier.length === 0) continue
    const source = pick(earlier.slice(-20))
    const quantity = Math.max(1, Math.min(source.quantity, int(1, 4)))
    list.push({
      date,
      time: time(),
      productId: source.productId,
      quantity,
      unitPrice: source.unitPrice,
      total: quantity * source.unitPrice,
      type: fromCustomer ? 'customer' : 'supplier',
      reason: pick(fromCustomer ? ['damaged', 'expired', 'wrong', 'changed'] : ['damaged', 'expired', 'wrong']),
    })
  }
  return list
}

/** Newest first, with sequential reference numbers. */
const number = (list, prefix, start) =>
  list
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .map((record, i) => ({ id: `${prefix}-${start + i}`, ...record }))
    .reverse()

const salesList = buildSales()
const purchaseList = buildPurchases()
const returnList = buildReturns(salesList, purchaseList)

export const sales = number(salesList, 'INV', 24001)
export const purchases = number(purchaseList, 'PO', 5101)
export const returns = number(returnList, 'RET', 301)

/** Stock movements are derived from the records above so every screen agrees. */
export const movements = [
  ...sales.map((r) => ({ ...r, direction: 'out', source: 'sale' })),
  ...purchases.map((r) => ({ ...r, direction: 'in', source: 'purchase' })),
  ...returns.map((r) => ({
    ...r,
    direction: r.type === 'customer' ? 'in' : 'out',
    source: r.type === 'customer' ? 'customerReturn' : 'supplierReturn',
  })),
].sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
