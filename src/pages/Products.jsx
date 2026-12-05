import { useState } from 'react'
import { ArrowDownAZ, Eye, Filter, Layers, Pencil, Plus } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import SearchInput from '../components/ui/SearchInput'
import FilterDropdown from '../components/ui/FilterDropdown'
import DataTable from '../components/ui/DataTable'
import { StockBadge } from '../components/ui/StatusBadge'
import StockMeter from '../components/products/StockMeter'
import ProductDrawer from '../components/products/ProductDrawer'
import { categories } from '../data/products'
import { isNearExpiry, matchesProduct, needsReorder, expiryState, stockStatus } from '../utils/inventory'
import { useQueryState } from '../utils/useQueryState'
import { useApp } from '../state/context'

export default function Products() {
  const { t, L, format, products, productMap, canEdit } = useApp()
  const [get, set] = useQueryState()
  const [sort, setSort] = useState({ key: 'id', direction: 'asc' })

  const query = get('q')
  const category = get('category', 'all')
  const status = get('status', 'all')
  const selected = productMap.get(get('view'))

  const rows = products.filter(
    (p) =>
      matchesProduct(p, query) &&
      (category === 'all' || p.category === category) &&
      (status === 'all' || (status === 'reorder' ? needsReorder(p) : stockStatus(p) === status)),
  )
  const filtered = query || category !== 'all' || status !== 'all'
  const clear = () => set({ q: null, category: null, status: null })

  const columns = [
    {
      key: 'id',
      header: t('col.id'),
      sortValue: (p) => p.id,
      render: (p) => (
        <bdi dir="ltr" className="mono">
          {p.id}
        </bdi>
      ),
    },
    {
      key: 'name',
      header: t('col.name'),
      primary: true,
      sortValue: (p) => L(p.name),
      render: (p) => (
        <button type="button" className="name-btn" onClick={() => set({ view: p.id })}>
          {L(p.name)}
        </button>
      ),
    },
    { key: 'category', header: t('col.category'), sortValue: (p) => L(categories[p.category]), render: (p) => L(categories[p.category]) },
    { key: 'quantity', header: t('col.quantity'), sortValue: (p) => p.quantity, render: (p) => <StockMeter product={p} /> },
    { key: 'min', header: t('col.minStock'), numeric: true, sortValue: (p) => p.minStock, render: (p) => format.number(p.minStock) },
    {
      key: 'expiry',
      header: t('col.expiry'),
      sortValue: (p) => p.expiry,
      render: (p) =>
        p.expiry ? (
          <span className={expiryState(p) === 'expired' ? 'text-danger' : isNearExpiry(p) ? 'text-warning' : undefined}>
            {format.date(p.expiry)}
          </span>
        ) : (
          <span className="muted">—</span>
        ),
    },
    { key: 'status', header: t('col.status'), render: (p) => <StockBadge product={p} /> },
    {
      key: 'actions',
      header: t('col.actions'),
      render: (p) => (
        <span className="row-actions">
          <button type="button" className="icon-btn" onClick={() => set({ view: p.id })} aria-label={`${t('c.view')} — ${L(p.name)}`} title={t('c.view')}>
            <Eye size={17} />
          </button>
          {canEdit ? (
            <Button variant="ghost" size="sm" icon={Pencil} to={`/products/${p.id}/edit`} aria-label={`${t('c.edit')} — ${L(p.name)}`}>
              {t('c.edit')}
            </Button>
          ) : (
            <Button variant="ghost" size="sm" locked>
              {t('c.edit')}
            </Button>
          )}
        </span>
      ),
    },
  ]

  const sortOptions = columns
    .filter((c) => c.sortValue)
    .flatMap((c) => [
      { value: `${c.key}:asc`, label: `${c.header} — ${t('c.ascending')}` },
      { value: `${c.key}:desc`, label: `${c.header} — ${t('c.descending')}` },
    ])

  return (
    <>
      <PageHeader
        title={t('prod.title')}
        subtitle={t('prod.subtitle', { n: format.number(products.length) })}
        actions={
          <Button variant="primary" icon={Plus} to="/products/new" locked={!canEdit}>
            {t('prod.add')}
          </Button>
        }
      />

      <section className="card">
        <div className="toolbar">
          <SearchInput value={query} onChange={(q) => set({ q })} placeholder={t('prod.searchPh')} />
          <FilterDropdown
            label={t('col.category')}
            icon={Layers}
            value={category}
            onChange={(v) => set({ category: v === 'all' ? null : v })}
            options={[
              { value: 'all', label: t('c.allCategories') },
              ...Object.entries(categories).map(([value, label]) => ({ value, label: L(label) })),
            ]}
          />
          <FilterDropdown
            label={t('col.status')}
            icon={Filter}
            value={status}
            onChange={(v) => set({ status: v === 'all' ? null : v })}
            options={[
              { value: 'all', label: t('c.allStatuses') },
              { value: 'in', label: t('status.in') },
              { value: 'low', label: t('status.low') },
              { value: 'out', label: t('status.out') },
              { value: 'reorder', label: t('status.reorder') },
            ]}
          />
          <FilterDropdown
            label={t('c.sortBy')}
            icon={ArrowDownAZ}
            value={`${sort.key}:${sort.direction}`}
            onChange={(v) => {
              const [key, direction] = v.split(':')
              setSort({ key, direction })
            }}
            options={sortOptions}
          />
          {filtered && (
            <button type="button" className="link-btn" onClick={clear}>
              {t('c.clearFilters')}
            </button>
          )}
        </div>

        <DataTable
          caption={t('prod.title')}
          columns={columns}
          rows={rows}
          sort={sort}
          onSortChange={setSort}
          resetKey={`${query}|${category}|${status}`}
          onRowClick={(p) => set({ view: p.id })}
          emptyAction={filtered && <Button onClick={clear}>{t('c.clearFilters')}</Button>}
        />
      </section>

      {selected && <ProductDrawer product={selected} onClose={() => set({ view: null })} />}
    </>
  )
}
