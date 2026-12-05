import { useState } from 'react'
import { CalendarDays, Eye, Filter } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import SearchInput from '../components/ui/SearchInput'
import FilterDropdown from '../components/ui/FilterDropdown'
import DataTable from '../components/ui/DataTable'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import ProductCell from '../components/products/ProductCell'
import { inPeriod, periodOptions } from '../utils/records'
import { matchesProduct } from '../utils/inventory'
import { useQueryState } from '../utils/useQueryState'
import { useApp } from '../state/context'

/**
 * Shared layout for the Sales, Purchases and Returns screens.
 * `extra` holds the columns specific to a record type; `filter` is its dropdown.
 */
export default function RecordsPage({ title, subtitle, records, stats, filter, extra, priceLabel }) {
  const { t, L, format, productMap } = useApp()
  const [get, set] = useQueryState()
  const [selected, setSelected] = useState(null)
  const period = get('period', '30')
  const query = get('q')
  const choice = get('filter', 'all')

  const periodRows = inPeriod(records, period)
  const q = query.trim().toLowerCase()
  const rows = periodRows.filter(
    (r) =>
      (choice === 'all' || r[filter.field] === choice) &&
      (!q || r.id.toLowerCase().includes(q) || matchesProduct(productMap.get(r.productId), query)),
  )

  const columns = [
    {
      key: 'id',
      header: t('col.ref'),
      sortValue: (r) => r.id,
      render: (r) => (
        <bdi dir="ltr" className="mono">
          {r.id}
        </bdi>
      ),
    },
    { key: 'date', header: t('col.date'), sortValue: (r) => `${r.date}${r.time}`, render: (r) => format.date(r.date) },
    { key: 'product', header: t('col.product'), primary: true, sortValue: (r) => L(productMap.get(r.productId)?.name), render: (r) => <ProductCell productId={r.productId} /> },
    ...extra,
    { key: 'quantity', header: t('col.quantity'), numeric: true, sortValue: (r) => r.quantity, render: (r) => format.number(r.quantity) },
    { key: 'total', header: t('col.total'), numeric: true, sortValue: (r) => r.total, render: (r) => <strong>{format.money(r.total)}</strong> },
    {
      key: 'actions',
      header: t('col.actions'),
      render: (r) => (
        <button type="button" className="icon-btn" onClick={() => setSelected(r)} aria-label={`${t('c.view')} — ${r.id}`} title={t('c.view')}>
          <Eye size={17} />
        </button>
      ),
    },
  ]

  const details = selected && [
    [t('col.date'), `${format.date(selected.date)} · ${selected.time}`],
    ...extra.map((c) => [c.header, c.render(selected)]),
    [t('col.quantity'), format.number(selected.quantity)],
    [priceLabel, format.money(selected.unitPrice)],
    [t('col.total'), format.money(selected.total)],
  ]

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <FilterDropdown label={t('c.period')} icon={CalendarDays} value={period} onChange={(v) => set({ period: v })} options={periodOptions(t)} />
        }
      />

      <div className="stat-grid">
        {stats(periodRows).map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <section className="card">
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => set({ q: v })} placeholder={t('mov.searchPh')} />
          <FilterDropdown
            label={filter.label}
            icon={Filter}
            value={choice}
            onChange={(v) => set({ filter: v === 'all' ? null : v })}
            options={[{ value: 'all', label: filter.allLabel }, ...filter.options]}
          />
        </div>
        <DataTable
          caption={title}
          columns={columns}
          rows={rows}
          initialSort={{ key: 'date', direction: 'desc' }}
          resetKey={`${period}|${choice}|${query}`}
          onRowClick={setSelected}
        />
      </section>

      {selected && (
        <Modal
          variant="drawer"
          title={t('rec.details')}
          description={<bdi dir="ltr">{selected.id}</bdi>}
          onClose={() => setSelected(null)}
          footer={
            <>
              <Button onClick={() => setSelected(null)}>{t('c.close')}</Button>
              <Button variant="primary" to={`/products?view=${selected.productId}`}>
                {t('rec.openProduct')}
              </Button>
            </>
          }
        >
          <div className="highlight">
            <ProductCell productId={selected.productId} />
          </div>
          <dl className="facts single">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </>
  )
}
