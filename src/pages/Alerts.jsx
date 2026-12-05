import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BellOff, CheckCheck, Mail, MailOpen } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import Button from '../components/ui/Button'
import Tabs from '../components/ui/Tabs'
import EmptyState from '../components/ui/EmptyState'
import StatusBadge from '../components/ui/StatusBadge'
import SearchInput from '../components/ui/SearchInput'
import { alertLink, alertMessage, alertTone, alertTypes } from '../components/layout/alertMeta'
import { needsReorder, matchesProduct } from '../utils/inventory'
import { useQueryState } from '../utils/useQueryState'
import { useApp, useToast } from '../state/context'

export default function Alerts() {
  const { t, L, format, alerts, productMap, setRead, isRtl } = useApp()
  const notify = useToast()
  const [get, set] = useQueryState()
  const tab = get('tab', 'all')
  const query = get('q')
  const unreadOnly = get('unread') === '1'
  const Arrow = isRtl ? ArrowLeft : ArrowRight

  const unread = alerts.filter((a) => !a.read)
  const visible = alerts.filter(
    (a) => (tab === 'all' || a.type === tab) && (!unreadOnly || !a.read) && matchesProduct(productMap.get(a.productId), query),
  )
  const countOf = (type) => alerts.filter((a) => a.type === type).length

  return (
    <>
      <PageHeader
        title={t('al.title')}
        subtitle={t('al.subtitle', { n: format.number(alerts.length), unread: format.number(unread.length) })}
        actions={
          <Button
            icon={CheckCheck}
            disabled={unread.length === 0}
            onClick={() => {
              setRead(unread.map((a) => a.id))
              notify(t('toast.allRead'))
            }}
          >
            {t('al.markAll')}
          </Button>
        }
      />

      <div className="stat-grid">
        {Object.entries(alertTypes).map(([type, meta]) => (
          <StatCard
            key={type}
            label={t(`al.type.${type}`)}
            value={format.number(countOf(type))}
            icon={meta.icon}
            tone={type === 'lowStock' || type === 'expiry' ? 'warning' : 'danger'}
            onClick={() => set({ tab: tab === type ? null : type })}
            active={tab === type}
          />
        ))}
      </div>

      <section className="card">
        <Tabs
          label={t('col.type')}
          value={tab}
          onChange={(v) => set({ tab: v === 'all' ? null : v })}
          tabs={[
            { value: 'all', label: t('c.all'), count: alerts.length },
            ...Object.keys(alertTypes).map((type) => ({ value: type, label: t(`al.type.${type}`), count: countOf(type) })),
          ]}
        />
        <div className="toolbar">
          <SearchInput value={query} onChange={(v) => set({ q: v })} placeholder={t('prod.searchPh')} />
          <label className="checkbox">
            <input type="checkbox" checked={unreadOnly} onChange={(e) => set({ unread: e.target.checked ? '1' : null })} />
            {t('al.unreadOnly')}
          </label>
        </div>

        {visible.length === 0 ? (
          <EmptyState icon={BellOff} title={t('al.empty')} text={t('al.emptyText')} />
        ) : (
          <ul className="alert-feed">
            {visible.map((alert) => {
              const product = productMap.get(alert.productId)
              const Icon = alertTypes[alert.type].icon
              return (
                <li key={alert.id} className={alert.read ? undefined : 'is-unread'}>
                  <span className={`icon-chip tone-${alertTone(alert)}`}>
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div className="alert-body">
                    <div className="badge-row">
                      <StatusBadge tone={alertTone(alert)}>{t(`al.${alert.severity}`)}</StatusBadge>
                      <span className="tag">{t(`al.type.${alert.type}`)}</span>
                      {alert.type === 'lowStock' && needsReorder(product) && <span className="tag tag-reorder">{t('status.reorder')}</span>}
                      {!alert.read && <span className="tag tag-new">{t('al.new')}</span>}
                    </div>
                    <h3>{L(product.name)}</h3>
                    <p>{alertMessage(alert, t, format)}</p>
                    <small className="muted">
                      <bdi dir="ltr">{alert.productId}</bdi> · {format.date(alert.date)}
                    </small>
                  </div>
                  <div className="alert-actions">
                    <button
                      type="button"
                      className="icon-btn bordered"
                      onClick={() => setRead([alert.id], !alert.read)}
                      aria-label={t(alert.read ? 'al.markUnread' : 'al.markRead')}
                      title={t(alert.read ? 'al.markUnread' : 'al.markRead')}
                    >
                      {alert.read ? <Mail size={16} /> : <MailOpen size={16} />}
                    </button>
                    <Link className="btn btn-secondary btn-sm" to={alertLink(alert)} onClick={() => setRead([alert.id])}>
                      {t('al.review')}
                      <Arrow size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}
