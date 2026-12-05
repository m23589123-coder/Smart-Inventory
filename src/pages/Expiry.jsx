import { CalendarCheck, CalendarClock, CalendarX2, TriangleAlert } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import SearchInput from '../components/ui/SearchInput'
import DataTable from '../components/ui/DataTable'
import Tabs from '../components/ui/Tabs'
import { ExpiryBadge } from '../components/ui/StatusBadge'
import ProductCell from '../components/products/ProductCell'
import { categories } from '../data/products'
import { daysToExpiry, expiryState, matchesProduct } from '../utils/inventory'
import { sum } from '../utils/records'
import { useQueryState } from '../utils/useQueryState'
import { useApp } from '../state/context'

const groups = [
  { state: 'expired', label: 'exp.expired', icon: CalendarX2, tone: 'danger' },
  { state: 'critical', label: 'expiry.within7', icon: TriangleAlert, tone: 'danger' },
  { state: 'soon', label: 'expiry.within30', icon: CalendarClock, tone: 'warning' },
  { state: 'ok', label: 'expiry.valid', icon: CalendarCheck, tone: 'success' },
]

export default function Expiry() {
  const { t, L, format, products } = useApp()
  const [get, set] = useQueryState()
  const tab = get('tab', 'all')
  const query = get('q')

  const tracked = products.filter((p) => p.expiry)
  const inGroup = (state) => tracked.filter((p) => expiryState(p) === state)
  const rows = tracked.filter((p) => (tab === 'all' || expiryState(p) === tab) && matchesProduct(p, query))
  const select = (state) => set({ tab: state === 'all' || state === tab ? null : state })

  const timeLeft = (p) => {
    const days = daysToExpiry(p)
    if (days === 0) return t('expiry.today')
    return t(days < 0 ? 'expiry.daysAgo' : 'expiry.daysLeft', { n: format.number(Math.abs(days)) })
  }

  const columns = [
    { key: 'product', header: t('col.product'), primary: true, sortValue: (p) => L(p.name), render: (p) => <ProductCell productId={p.id} /> },
    { key: 'category', header: t('col.category'), sortValue: (p) => L(categories[p.category]), render: (p) => L(categories[p.category]) },
    { key: 'quantity', header: t('col.available'), numeric: true, sortValue: (p) => p.quantity, render: (p) => format.number(p.quantity) },
    { key: 'expiry', header: t('col.expiry'), sortValue: (p) => p.expiry, render: (p) => format.date(p.expiry) },
    {
      key: 'days',
      header: t('col.daysLeft'),
      sortValue: daysToExpiry,
      render: (p) => <span className={{ expired: 'text-danger', critical: 'text-danger', soon: 'text-warning' }[expiryState(p)]}>{timeLeft(p)}</span>,
    },
    { key: 'value', header: t('col.valueAtRisk'), numeric: true, sortValue: (p) => p.quantity * p.cost, render: (p) => (expiryState(p) === 'ok' ? <span className="muted">—</span> : format.money(p.quantity * p.cost)) },
    { key: 'status', header: t('col.status'), render: (p) => <ExpiryBadge product={p} /> },
  ]

  return (
    <>
      <PageHeader title={t('expiry.title')} subtitle={t('expiry.subtitle')} />

      <div className="stat-grid">
        {groups.map((group) => {
          const list = inGroup(group.state)
          return (
            <StatCard
              key={group.state}
              label={t(group.label)}
              value={format.number(list.length)}
              hint={t('expiry.riskValue', { value: format.money(sum(list, (p) => p.quantity * p.cost)) })}
              icon={group.icon}
              tone={group.tone}
              onClick={() => select(group.state)}
              active={tab === group.state}
            />
          )
        })}
      </div>

      <section className="card">
        <Tabs
          label={t('col.status')}
          value={tab}
          onChange={(v) => set({ tab: v === 'all' ? null : v })}
          tabs={[
            { value: 'all', label: t('expiry.tracked'), count: tracked.length },
            ...groups.map((g) => ({ value: g.state, label: t(`exp.${g.state}`), count: inGroup(g.state).length })),
          ]}
        />
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => set({ q: v })} placeholder={t('prod.searchPh')} />
        </div>
        <DataTable
          caption={t('expiry.title')}
          columns={columns}
          rows={rows}
          initialSort={{ key: 'days', direction: 'asc' }}
          resetKey={`${tab}|${query}`}
          rowClassName={(p) => (expiryState(p) === 'expired' ? 'row-danger' : '')}
          emptyTitle={query ? undefined : t('expiry.empty')}
        />
      </section>
    </>
  )
}
