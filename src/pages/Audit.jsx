import { useState } from 'react'
import { ClipboardCheck, Info, PackageX, Scale, Wallet } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import SearchInput from '../components/ui/SearchInput'
import DataTable from '../components/ui/DataTable'
import Tabs from '../components/ui/Tabs'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import FormField from '../components/ui/FormField'
import { AuditBadge } from '../components/ui/StatusBadge'
import ProductCell from '../components/products/ProductCell'
import { auditRows, matchesProduct } from '../utils/inventory'
import { sum } from '../utils/records'
import { useQueryState } from '../utils/useQueryState'
import { useApp, useToast } from '../state/context'

const tabFilters = {
  all: () => true,
  diff: (r) => r.result === 'shortage' || r.result === 'surplus',
  missing: (r) => r.result === 'shortage',
  pending: (r) => r.result === 'pending',
}

function CountModal({ row, onClose }) {
  const { t, L, format, saveCount } = useApp()
  const notify = useToast()
  const [value, setValue] = useState(row.actual === null ? '' : String(row.actual))
  const [submitted, setSubmitted] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const valid = /^\d+$/.test(value)
  const error = submitted && !valid ? t(value === '' ? 'form.errRequired' : 'form.errInteger') : undefined
  const difference = valid ? Number(value) - row.recorded : null
  const result = difference === null ? 'pending' : difference === 0 ? 'match' : difference < 0 ? 'shortage' : 'surplus'
  const name = L(row.product.name)

  const commit = () => {
    saveCount(row.id, Number(value))
    notify(t('toast.counted', { name }), difference === 0 ? 'success' : 'warning')
    onClose()
  }

  const onSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (!valid) return
    if (difference === 0) commit()
    else setConfirming(true)
  }

  return (
    <>
      <Modal
        title={t('aud.modalTitle')}
        description={`${name} · ${row.id}`}
        size="sm"
        onClose={onClose}
        footer={
          <>
            <Button onClick={onClose}>{t('c.cancel')}</Button>
            <Button type="submit" form="count-form" variant="primary">
              {t('aud.saveCount')}
            </Button>
          </>
        }
      >
        <form id="count-form" onSubmit={onSubmit} noValidate>
          <div className="highlight">
            <span>{t('aud.recordedNow')}</span>
            <strong>{format.number(row.recorded)}</strong>
          </div>
          <FormField label={t('aud.actualLabel')} required error={error}>
            <input type="number" min="0" step="1" inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} data-autofocus />
          </FormField>
          <div className="result-line" aria-live="polite">
            <span>{t('aud.willBe')}</span>
            <AuditBadge result={result} />
            {Boolean(difference) && <b dir="ltr">{format.signed(difference)}</b>}
          </div>
          <p className="note">
            <Info size={14} aria-hidden="true" />
            {t('aud.note')}
          </p>
        </form>
      </Modal>
      {confirming && (
        <ConfirmDialog
          title={t('aud.confirmTitle')}
          message={t('aud.confirmText', { name, diff: `⁦${format.signed(difference)}⁩` })}
          confirmLabel={t('aud.saveCount')}
          onConfirm={commit}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  )
}

export default function Audit() {
  const { t, L, format, products, counts, canEdit } = useApp()
  const [get, set] = useQueryState()
  const [counting, setCounting] = useState(null)
  const tab = get('tab', 'all')
  const query = get('q')

  const all = auditRows(products, counts)
  const done = all.length - all.filter(tabFilters.pending).length
  const shortages = all.filter(tabFilters.missing)
  const surplus = sum(
    all.filter((r) => r.result === 'surplus'),
    (r) => r.difference,
  )
  const progress = all.length ? Math.round((done / all.length) * 100) : 0
  const rows = all.filter((r) => tabFilters[tab]?.(r) && matchesProduct(r.product, query))

  const columns = [
    { key: 'product', header: t('col.product'), primary: true, sortValue: (r) => L(r.product.name), render: (r) => <ProductCell productId={r.id} /> },
    { key: 'recorded', header: t('col.recorded'), numeric: true, sortValue: (r) => r.recorded, render: (r) => format.number(r.recorded) },
    { key: 'actual', header: t('col.actual'), numeric: true, sortValue: (r) => r.actual, render: (r) => (r.actual === null ? <span className="muted">—</span> : <strong>{format.number(r.actual)}</strong>) },
    {
      key: 'difference',
      header: t('col.difference'),
      numeric: true,
      sortValue: (r) => r.difference,
      render: (r) =>
        r.difference === null ? (
          <span className="muted">—</span>
        ) : (
          <b dir="ltr" className={r.difference < 0 ? 'text-danger' : r.difference > 0 ? 'text-warning' : undefined}>
            {format.signed(r.difference)}
          </b>
        ),
    },
    {
      key: 'value',
      header: t('col.valueImpact'),
      numeric: true,
      sortValue: (r) => r.value,
      render: (r) => (r.value ? <bdi className={r.value < 0 ? 'text-danger' : undefined}>{format.money(r.value)}</bdi> : <span className="muted">—</span>),
    },
    { key: 'date', header: t('col.countedAt'), sortValue: (r) => r.countedAt, render: (r) => (r.countedAt ? format.date(r.countedAt) : <span className="muted">—</span>) },
    { key: 'status', header: t('col.status'), render: (r) => <AuditBadge result={r.result} /> },
    {
      key: 'actions',
      header: t('col.actions'),
      render: (r) => (
        <Button size="sm" icon={ClipboardCheck} locked={!canEdit} onClick={() => setCounting(r.id)}>
          {t(r.result === 'pending' ? 'aud.record' : 'aud.recount')}
        </Button>
      ),
    },
  ]

  const countingRow = all.find((r) => r.id === counting)

  return (
    <>
      <PageHeader title={t('aud.title')} subtitle={t('aud.subtitle')} />

      <div className="stat-grid">
        <StatCard
          label={t('aud.counted')}
          value={`${format.number(progress)}%`}
          hint={
            <>
              <span className="progress" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </span>
              {t('aud.countedHint', { done: format.number(done), total: format.number(all.length) })}
            </>
          }
          icon={ClipboardCheck}
        />
        <StatCard
          label={t('aud.discrepancies')}
          value={format.number(all.filter(tabFilters.diff).length)}
          hint={t('aud.surplusHint', { n: format.number(surplus) })}
          icon={Scale}
          tone="warning"
        />
        <StatCard label={t('aud.missing')} value={format.number(-sum(shortages, (r) => r.difference))} icon={PackageX} tone="danger" />
        <StatCard label={t('aud.missingValue')} value={format.money(-sum(shortages, (r) => r.value))} icon={Wallet} tone="danger" />
      </div>

      <section className="card">
        <Tabs
          label={t('aud.title')}
          value={tab}
          onChange={(v) => set({ tab: v === 'all' ? null : v })}
          tabs={[
            { value: 'all', label: t('aud.tabAll'), count: all.length },
            { value: 'diff', label: t('aud.tabDiff'), count: all.filter(tabFilters.diff).length },
            { value: 'missing', label: t('aud.tabMissing'), count: shortages.length },
            { value: 'pending', label: t('aud.tabPending'), count: all.length - done },
          ]}
        />
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => set({ q: v })} placeholder={t('prod.searchPh')} />
        </div>
        <DataTable
          caption={t('aud.title')}
          columns={columns}
          rows={rows}
          initialSort={{ key: 'difference', direction: 'asc' }}
          resetKey={`${tab}|${query}`}
          rowClassName={(r) => (r.result === 'shortage' ? 'row-danger' : '')}
        />
      </section>

      {countingRow && <CountModal row={countingRow} onClose={() => setCounting(null)} />}
    </>
  )
}
