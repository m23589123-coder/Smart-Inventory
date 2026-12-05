import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Filter, ListChecks, CalendarDays } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import SearchInput from '../components/ui/SearchInput'
import FilterDropdown from '../components/ui/FilterDropdown'
import DataTable from '../components/ui/DataTable'
import Tabs from '../components/ui/Tabs'
import { DirectionBadge } from '../components/ui/StatusBadge'
import ChartCard from '../components/charts/ChartCard'
import { ColumnChart } from '../components/charts/Charts'
import { chartColors } from '../components/charts/palette'
import ProductCell from '../components/products/ProductCell'
import { movements } from '../data/records'
import { inPeriod, periodOptions, sum, timeSeries } from '../utils/records'
import { matchesProduct } from '../utils/inventory'
import { useQueryState } from '../utils/useQueryState'
import { useApp } from '../state/context'

export default function StockMovements() {
  const { t, L, format, productMap } = useApp()
  const [get, set] = useQueryState()
  const period = get('period', '30')
  const direction = get('tab', 'all')
  const source = get('source', 'all')
  const query = get('q')

  const periodRows = inPeriod(movements, period)
  const quantityIn = (m) => (m.direction === 'in' ? m.quantity : 0)
  const quantityOut = (m) => (m.direction === 'out' ? m.quantity : 0)
  const incoming = sum(periodRows, quantityIn)
  const outgoing = sum(periodRows, quantityOut)

  const q = query.trim().toLowerCase()
  const rows = periodRows.filter(
    (m) =>
      (direction === 'all' || m.direction === direction) &&
      (source === 'all' || m.source === source) &&
      (!q || m.id.toLowerCase().includes(q) || matchesProduct(productMap.get(m.productId), query)),
  )

  const series = timeSeries(periodRows, period, { in: quantityIn, out: quantityOut }, format.day)
  const legend = [
    { label: t('dir.in'), color: chartColors.in },
    { label: t('dir.out'), color: chartColors.out },
  ]

  const columns = [
    { key: 'date', header: t('col.date'), sortValue: (m) => `${m.date}${m.time}`, render: (m) => <span className="stacked">{format.date(m.date)}<small dir="ltr">{m.time}</small></span> },
    { key: 'id', header: t('col.ref'), sortValue: (m) => m.id, render: (m) => <bdi dir="ltr" className="mono">{m.id}</bdi> },
    { key: 'product', header: t('col.product'), primary: true, sortValue: (m) => L(productMap.get(m.productId)?.name), render: (m) => <ProductCell productId={m.productId} /> },
    { key: 'source', header: t('col.source'), sortValue: (m) => t(`src.${m.source}`), render: (m) => t(`src.${m.source}`) },
    { key: 'direction', header: t('col.direction'), render: (m) => <DirectionBadge direction={m.direction} /> },
    {
      key: 'quantity',
      header: t('col.quantity'),
      numeric: true,
      sortValue: (m) => m.quantity,
      render: (m) => (
        <b dir="ltr" className={m.direction === 'in' ? 'text-success' : undefined}>
          {format.signed(m.direction === 'in' ? m.quantity : -m.quantity)}
        </b>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t('mov.title')}
        subtitle={t('mov.subtitle')}
        actions={
          <FilterDropdown label={t('c.period')} icon={CalendarDays} value={period} onChange={(v) => set({ period: v })} options={periodOptions(t)} />
        }
      />

      <div className="stat-grid">
        <StatCard label={t('mov.incoming')} value={format.number(incoming)} icon={ArrowDownLeft} tone="success" />
        <StatCard label={t('mov.outgoing')} value={format.number(outgoing)} icon={ArrowUpRight} />
        <StatCard label={t('mov.net')} value={<bdi dir="ltr">{format.signed(incoming - outgoing)}</bdi>} icon={ArrowLeftRight} tone="neutral" />
        <StatCard label={t('mov.count')} value={format.number(periodRows.length)} icon={ListChecks} tone="neutral" />
      </div>

      <ChartCard title={t('mov.chart')} subtitle={t('mov.chartHint')} legend={legend}>
        <ColumnChart
          label={t('mov.chart')}
          data={series}
          series={[
            { key: 'in', name: t('dir.in'), color: chartColors.in },
            { key: 'out', name: t('dir.out'), color: chartColors.out },
          ]}
        />
      </ChartCard>

      <section className="card">
        <Tabs
          label={t('col.direction')}
          value={direction}
          onChange={(v) => set({ tab: v === 'all' ? null : v })}
          tabs={[
            { value: 'all', label: t('c.all'), count: periodRows.length },
            { value: 'in', label: t('dir.in'), count: periodRows.filter((m) => m.direction === 'in').length },
            { value: 'out', label: t('dir.out'), count: periodRows.filter((m) => m.direction === 'out').length },
          ]}
        />
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => set({ q: v })} placeholder={t('mov.searchPh')} />
          <FilterDropdown
            label={t('col.source')}
            icon={Filter}
            value={source}
            onChange={(v) => set({ source: v === 'all' ? null : v })}
            options={[
              { value: 'all', label: t('c.all') },
              ...['sale', 'purchase', 'customerReturn', 'supplierReturn'].map((s) => ({ value: s, label: t(`src.${s}`) })),
            ]}
          />
        </div>
        <DataTable caption={t('mov.title')} columns={columns} rows={rows} initialSort={{ key: 'date', direction: 'desc' }} resetKey={`${period}|${direction}|${source}|${query}`} />
      </section>
    </>
  )
}
