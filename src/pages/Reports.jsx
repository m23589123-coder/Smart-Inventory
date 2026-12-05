import { BarChart3, Boxes, CalendarDays, ListChecks, Package, Printer, Receipt, Scale, ShoppingCart, Truck, Undo2, Wallet, PackageX, CalendarX2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import DataTable from '../components/ui/DataTable'
import FilterDropdown from '../components/ui/FilterDropdown'
import Tabs from '../components/ui/Tabs'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge, { StockBadge } from '../components/ui/StatusBadge'
import ChartCard from '../components/charts/ChartCard'
import { RankChart, TrendChart } from '../components/charts/Charts'
import { chartColors } from '../components/charts/palette'
import ProductCell from '../components/products/ProductCell'
import { categories, DEMO_TODAY } from '../data/products'
import { purchases, returnReasons, returns, sales } from '../data/records'
import { auditRows, expiryState, needsReorder } from '../utils/inventory'
import { byProduct, inPeriod, periodOptions, sum, timeSeries } from '../utils/records'
import { useQueryState } from '../utils/useQueryState'
import { useApp } from '../state/context'

const productColumn = (t, L, productMap) => ({
  key: 'product',
  header: t('col.product'),
  primary: true,
  sortValue: (r) => L(productMap.get(r.id)?.name),
  render: (r) => <ProductCell productId={r.id} />,
})

const numberColumn = (key, header, pick, show) => ({ key, header, numeric: true, sortValue: pick, render: (r) => show(pick(r)) })

function Section({ stats, chartTitle, chart, tableTitle, table }) {
  return (
    <>
      <div className="stat-grid">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>
      <ChartCard title={chartTitle}>{chart}</ChartCard>
      <section className="card">
        <header className="card-header">
          <h2>{tableTitle}</h2>
        </header>
        {table}
      </section>
    </>
  )
}

/** Renders a chart only when there is something to plot. */
function ChartOrEmpty({ data, children }) {
  const { t } = useApp()
  return data.some((d) => d.value > 0) ? children : <EmptyState title={t('c.noResults')} />
}

function StockReport() {
  const { t, L, format, products, productMap } = useApp()
  const available = products.filter((p) => p.quantity > 0)
  const chart = Object.entries(categories)
    .map(([key, label]) => ({ label: L(label), value: sum(products.filter((p) => p.category === key), (p) => p.quantity) }))
    .sort((a, b) => b.value - a.value)

  return (
    <Section
      stats={[
        { label: t('rep.availableProducts'), value: format.number(available.length), icon: Package },
        { label: t('rep.availableUnits'), value: format.number(sum(available, (p) => p.quantity)), icon: Boxes, tone: 'success' },
        { label: t('rep.stockValue'), value: format.money(sum(available, (p) => p.quantity * p.cost)), icon: Wallet, tone: 'neutral' },
      ]}
      chartTitle={t('rep.qtyByCategory')}
      chart={<RankChart data={chart} name={t('col.quantity')} />}
      tableTitle={t('rep.stock')}
      table={
        <DataTable
          columns={[
            productColumn(t, L, productMap),
            { key: 'category', header: t('col.category'), sortValue: (p) => L(categories[p.category]), render: (p) => L(categories[p.category]) },
            numberColumn('quantity', t('col.available'), (p) => p.quantity, format.number),
            numberColumn('value', t('rep.stockValue'), (p) => p.quantity * p.cost, format.money),
            { key: 'status', header: t('col.status'), render: (p) => <StockBadge product={p} /> },
          ]}
          rows={available}
          initialSort={{ key: 'quantity', direction: 'desc' }}
        />
      }
    />
  )
}

function ReorderReport() {
  const { t, L, format, products, productMap } = useApp()
  const rows = products.filter(needsReorder)
  const shortfall = (p) => p.minStock - p.quantity
  const chart = [...rows]
    .sort((a, b) => shortfall(b) - shortfall(a))
    .slice(0, 8)
    .map((p) => ({ label: L(p.name), value: shortfall(p) }))

  return (
    <Section
      stats={[
        { label: t('rep.reorderCount'), value: format.number(rows.length), icon: ListChecks, tone: 'warning' },
        { label: t('rep.outCount'), value: format.number(rows.filter((p) => p.quantity === 0).length), icon: PackageX, tone: 'danger' },
        { label: t('rep.shortfallUnits'), value: format.number(sum(rows, shortfall)), icon: Boxes, tone: 'neutral' },
      ]}
      chartTitle={t('rep.shortfallChart')}
      chart={
        <ChartOrEmpty data={chart}>
          <RankChart data={chart} name={t('col.shortfall')} color={chartColors.warning} />
        </ChartOrEmpty>
      }
      tableTitle={t('status.reorder')}
      table={
        <DataTable
          columns={[
            productColumn(t, L, productMap),
            numberColumn('quantity', t('col.available'), (p) => p.quantity, format.number),
            numberColumn('min', t('col.minStock'), (p) => p.minStock, format.number),
            numberColumn('shortfall', t('col.shortfall'), shortfall, format.number),
            { key: 'status', header: t('col.status'), render: (p) => <StockBadge product={p} /> },
          ]}
          rows={rows}
          initialSort={{ key: 'shortfall', direction: 'desc' }}
        />
      }
    />
  )
}

/** Sales and purchases share one shape: totals, a trend and a per-product table. */
function MoneyReport({ type, records, period }) {
  const { t, L, format, productMap } = useApp()
  const rows = inPeriod(records, period)
  const prefix = type === 'sales' ? 'sales' : 'pur'

  return (
    <Section
      stats={[
        { label: t(`${prefix}.total`), value: format.money(sum(rows, (r) => r.total)), icon: Wallet, tone: 'success' },
        { label: t(`${prefix}.count`), value: format.number(rows.length), icon: Receipt },
        { label: t(`${prefix}.units`), value: format.number(sum(rows, (r) => r.quantity)), icon: Boxes, tone: 'neutral' },
      ]}
      chartTitle={t(type === 'sales' ? 'rep.salesChart' : 'rep.purchasesChart')}
      chart={<TrendChart data={timeSeries(rows, period, { value: (r) => r.total }, format.day)} name={t(`${prefix}.total`)} formatValue={format.money} />}
      tableTitle={t('rep.byProduct')}
      table={
        <DataTable
          columns={[
            productColumn(t, L, productMap),
            numberColumn('records', t('rep.records'), (r) => r.records, format.number),
            numberColumn('quantity', t('col.quantity'), (r) => r.quantity, format.number),
            numberColumn('total', t('col.total'), (r) => r.total, format.money),
          ]}
          rows={byProduct(rows)}
          initialSort={{ key: 'total', direction: 'desc' }}
          resetKey={period}
        />
      }
    />
  )
}

function ReturnsReport({ period }) {
  const { t, L, format, productMap } = useApp()
  const rows = inPeriod(returns, period)
  const chart = Object.entries(returnReasons)
    .map(([key, label]) => ({ label: L(label), value: sum(rows.filter((r) => r.reason === key), (r) => r.quantity) }))
    .sort((a, b) => b.value - a.value)

  return (
    <Section
      stats={[
        { label: t('ret.total'), value: format.money(sum(rows, (r) => r.total)), icon: Wallet, tone: 'warning' },
        { label: t('rep.records'), value: format.number(rows.length), icon: Receipt },
        { label: t('ret.units'), value: format.number(sum(rows, (r) => r.quantity)), icon: Boxes, tone: 'neutral' },
      ]}
      chartTitle={t('rep.returnsChart')}
      chart={
        <ChartOrEmpty data={chart}>
          <RankChart data={chart} name={t('ret.units')} />
        </ChartOrEmpty>
      }
      tableTitle={t('rep.byProduct')}
      table={
        <DataTable
          columns={[
            productColumn(t, L, productMap),
            numberColumn('records', t('rep.records'), (r) => r.records, format.number),
            numberColumn('quantity', t('col.quantity'), (r) => r.quantity, format.number),
            numberColumn('total', t('col.total'), (r) => r.total, format.money),
          ]}
          rows={byProduct(rows)}
          initialSort={{ key: 'total', direction: 'desc' }}
          resetKey={period}
        />
      }
    />
  )
}

function LossReport() {
  const { t, L, format, products, counts, productMap } = useApp()
  const audit = auditRows(products, counts)
  const differences = audit.filter((r) => r.result === 'shortage' || r.result === 'surplus')
  const shortages = differences
    .filter((r) => r.result === 'shortage')
    .map((r) => ({ key: `s-${r.id}`, id: r.id, cause: 'shortage', quantity: r.difference, loss: -r.value }))
  const surpluses = differences
    .filter((r) => r.result === 'surplus')
    .map((r) => ({ key: `p-${r.id}`, id: r.id, cause: 'surplus', quantity: r.difference, loss: 0 }))
  const expired = products
    .filter((p) => p.quantity > 0 && expiryState(p) === 'expired')
    .map((p) => ({ key: `e-${p.id}`, id: p.id, cause: 'expired', quantity: p.quantity, loss: p.quantity * p.cost }))

  const shortageValue = sum(shortages, (r) => r.loss)
  const expiredValue = sum(expired, (r) => r.loss)
  const chart = [...shortages, ...expired]
    .sort((a, b) => b.loss - a.loss)
    .map((r) => ({ label: L(productMap.get(r.id).name), value: r.loss }))

  const causes = {
    shortage: { tone: 'danger', label: t('audit.shortage') },
    expired: { tone: 'danger', label: t('exp.expired') },
    surplus: { tone: 'warning', label: t('audit.surplus') },
  }

  return (
    <Section
      stats={[
        { label: t('rep.discCount'), value: format.number(differences.length), icon: Scale, tone: 'warning' },
        { label: t('rep.shortageValue'), value: format.money(shortageValue), icon: PackageX, tone: 'danger' },
        { label: t('rep.expiredValue'), value: format.money(expiredValue), icon: CalendarX2, tone: 'danger' },
        { label: t('rep.totalLoss'), value: format.money(shortageValue + expiredValue), icon: Wallet, tone: 'danger' },
      ]}
      chartTitle={t('rep.lossChart')}
      chart={
        <ChartOrEmpty data={chart}>
          <RankChart data={chart} name={t('rep.totalLoss')} formatValue={format.money} color={chartColors.critical} />
        </ChartOrEmpty>
      }
      tableTitle={t('rep.lossTable')}
      table={
        <DataTable
          rowKey={(r) => r.key}
          columns={[
            productColumn(t, L, productMap),
            { key: 'cause', header: t('rep.cause'), sortValue: (r) => causes[r.cause].label, render: (r) => <StatusBadge tone={causes[r.cause].tone}>{causes[r.cause].label}</StatusBadge> },
            numberColumn('quantity', t('col.quantity'), (r) => r.quantity, (n) => <bdi dir="ltr">{format.number(n)}</bdi>),
            numberColumn('loss', t('col.valueAtRisk'), (r) => r.loss, format.money),
          ]}
          rows={[...shortages, ...expired, ...surpluses]}
          initialSort={{ key: 'loss', direction: 'desc' }}
        />
      }
    />
  )
}

const reports = [
  { value: 'stock', label: 'rep.stock', icon: Boxes },
  { value: 'reorder', label: 'rep.reorder', icon: ListChecks },
  { value: 'sales', label: 'rep.sales', icon: ShoppingCart, dated: true },
  { value: 'purchases', label: 'rep.purchases', icon: Truck, dated: true },
  { value: 'returns', label: 'rep.returns', icon: Undo2, dated: true },
  { value: 'losses', label: 'rep.losses', icon: BarChart3 },
]

export default function Reports() {
  const { t, format } = useApp()
  const [get, set] = useQueryState()
  const current = reports.find((r) => r.value === get('tab')) ?? reports[0]
  const period = get('period', '30')

  const body = {
    stock: <StockReport />,
    reorder: <ReorderReport />,
    sales: <MoneyReport key="sales" type="sales" records={sales} period={period} />,
    purchases: <MoneyReport key="purchases" type="purchases" records={purchases} period={period} />,
    returns: <ReturnsReport period={period} />,
    losses: <LossReport />,
  }[current.value]

  return (
    <>
      <PageHeader
        title={t('rep.title')}
        subtitle={t('rep.subtitle')}
        actions={
          <>
            {current.dated && (
              <FilterDropdown label={t('c.period')} icon={CalendarDays} value={period} onChange={(v) => set({ period: v })} options={periodOptions(t)} />
            )}
            <Button icon={Printer} onClick={() => window.print()}>
              {t('c.print')}
            </Button>
          </>
        }
      />

      <Tabs
        variant="pills"
        label={t('rep.title')}
        value={current.value}
        onChange={(v) => set({ tab: v })}
        tabs={reports.map((r) => ({ value: r.value, label: t(r.label), icon: r.icon }))}
      />

      <div className="report" role="tabpanel" aria-label={t(current.label)}>
        <p className="report-stamp">
          <strong>{t(current.label)}</strong>
          {current.dated && ` · ${t(`c.last${period}`)}`} — {t('rep.generated', { date: format.date(DEMO_TODAY) })}
        </p>
        {body}
      </div>
    </>
  )
}
