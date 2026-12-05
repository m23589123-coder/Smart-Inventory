import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Boxes, CalendarClock, ClipboardCheck, Package, PackagePlus, PackageX, Scale, ListChecks } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Button from '../components/ui/Button'
import Tabs from '../components/ui/Tabs'
import EmptyState from '../components/ui/EmptyState'
import { DirectionBadge } from '../components/ui/StatusBadge'
import ChartCard from '../components/charts/ChartCard'
import { DonutChart, TrendChart } from '../components/charts/Charts'
import { chartColors } from '../components/charts/palette'
import AlertItem from '../components/layout/AlertItem'
import ProductCell from '../components/products/ProductCell'
import { movements, sales } from '../data/records'
import { auditRows, expiryState, isNearExpiry, stockStatus } from '../utils/inventory'
import { inPeriod, sum, timeSeries } from '../utils/records'
import { useApp } from '../state/context'

export default function Dashboard() {
  const { t, format, products, counts, alerts, canEdit } = useApp()
  const [period, setPeriod] = useState('30')

  const totalQuantity = sum(products, (p) => p.quantity)
  const stockValue = sum(products, (p) => p.quantity * p.cost)
  const byStatus = { in: 0, low: 0, out: 0 }
  products.forEach((p) => (byStatus[stockStatus(p)] += 1))
  const near = products.filter((p) => p.quantity > 0 && isNearExpiry(p)).length
  const expired = products.filter((p) => p.quantity > 0 && expiryState(p) === 'expired').length
  const audit = auditRows(products, counts)
  const discrepancies = audit.filter((r) => r.result === 'shortage' || r.result === 'surplus')
  const shortageValue = -sum(
    audit.filter((r) => r.result === 'shortage'),
    (r) => r.value,
  )

  const periodSales = inPeriod(sales, period)
  const salesSeries = timeSeries(periodSales, period, { value: (r) => r.total }, format.day)

  const donut = [
    { key: 'in', label: t('status.in'), value: byStatus.in, color: chartColors.good },
    { key: 'low', label: t('status.low'), value: byStatus.low, color: chartColors.warning },
    { key: 'out', label: t('status.out'), value: byStatus.out, color: chartColors.critical },
  ]

  const quickActions = [
    { label: t('dash.qaAdd'), icon: PackagePlus, to: '/products/new', locked: !canEdit },
    { label: t('dash.qaAudit'), icon: ClipboardCheck, to: '/audit?tab=pending', locked: !canEdit },
    { label: t('dash.qaReorder'), icon: ListChecks, to: '/reports?tab=reorder' },
    { label: t('dash.qaExpiry'), icon: CalendarClock, to: '/expiry' },
  ]

  return (
    <>
      <PageHeader
        title={t('dash.title')}
        subtitle={t('dash.subtitle')}
        actions={
          <Button icon={BarChart3} to="/reports">
            {t('nav.reports')}
          </Button>
        }
      />

      <div className="stat-grid five">
        <StatCard
          label={t('dash.totalProducts')}
          value={format.number(products.length)}
          hint={t('dash.totalProductsHint', { n: format.number(new Set(products.map((p) => p.category)).size) })}
          icon={Package}
          to="/products"
        />
        <StatCard
          label={t('dash.totalQty')}
          value={format.number(totalQuantity)}
          hint={t('dash.totalQtyHint', { value: format.money(stockValue) })}
          icon={Boxes}
          to="/reports?tab=stock"
        />
        <StatCard
          label={t('dash.low')}
          value={format.number(byStatus.low + byStatus.out)}
          hint={t('dash.lowHint', { n: format.number(byStatus.out) })}
          icon={PackageX}
          tone="warning"
          to="/products?status=reorder"
        />
        <StatCard
          label={t('dash.near')}
          value={format.number(near)}
          hint={t('dash.nearHint', { n: format.number(expired) })}
          icon={CalendarClock}
          tone="warning"
          to="/expiry"
        />
        <StatCard
          label={t('dash.disc')}
          value={format.number(discrepancies.length)}
          hint={t('dash.discHint', { value: format.money(shortageValue) })}
          icon={Scale}
          tone="danger"
          to="/audit?tab=diff"
        />
      </div>

      <nav className="quick-actions" aria-label={t('dash.quick')}>
        <span>{t('dash.quick')}</span>
        {quickActions.map((action) => (
          <Button key={action.label} icon={action.icon} to={action.to} locked={action.locked}>
            {action.label}
          </Button>
        ))}
      </nav>

      <div className="grid-main">
        <ChartCard
          title={t('dash.salesOverview')}
          subtitle={
            <>
              {t('dash.salesTotal')}: <strong>{format.money(sum(periodSales, (r) => r.total))}</strong>
            </>
          }
          actions={
            <Tabs
              variant="segmented"
              label={t('c.period')}
              value={period}
              onChange={setPeriod}
              tabs={['7', '30', '180'].map((p) => ({ value: p, label: t(`c.last${p}`) }))}
            />
          }
        >
          <TrendChart data={salesSeries} name={t('sales.total')} formatValue={format.money} />
        </ChartCard>

        <ChartCard title={t('dash.statusChart')} subtitle={t('dash.statusChartHint')}>
          <DonutChart data={donut} total={products.length} totalLabel={t('dash.products')} label={t('dash.statusChart')} />
          <ul className="donut-legend">
            {donut.map((slice) => (
              <li key={slice.key}>
                <Link to={`/products?status=${slice.key}`}>
                  <span className="legend-dot" style={{ background: slice.color }} />
                  <span>{slice.label}</span>
                  <b>{format.number(slice.value)}</b>
                </Link>
              </li>
            ))}
          </ul>
        </ChartCard>

        <section className="card">
          <header className="card-header">
            <h2>{t('dash.recentMovements')}</h2>
            <Link to="/movements" className="link-btn">
              {t('c.viewAll')}
            </Link>
          </header>
          <ul className="list movement-list">
            {movements.slice(0, 6).map((m) => (
              <li key={m.id}>
                <ProductCell productId={m.productId} />
                <span className="list-meta">
                  <span>{t(`src.${m.source}`)}</span>
                  <small>{format.day(m.date)}</small>
                </span>
                <DirectionBadge direction={m.direction} />
                <b dir="ltr">{format.signed(m.direction === 'in' ? m.quantity : -m.quantity)}</b>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <header className="card-header">
            <h2>{t('dash.recentAlerts')}</h2>
            <Link to="/alerts" className="link-btn">
              {t('c.viewAll')}
            </Link>
          </header>
          {alerts.length === 0 ? (
            <EmptyState title={t('al.empty')} text={t('al.emptyText')} />
          ) : (
            <ul className="alert-list">
              {alerts.slice(0, 5).map((alert) => (
                <AlertItem key={alert.id} alert={alert} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
