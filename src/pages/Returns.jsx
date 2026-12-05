import { ArrowDownLeft, ArrowUpRight, Boxes, Wallet } from 'lucide-react'
import RecordsPage from './RecordsPage'
import StatusBadge from '../components/ui/StatusBadge'
import { returnReasons, returns } from '../data/records'
import { sum } from '../utils/records'
import { useApp } from '../state/context'

export default function Returns() {
  const { t, L, format } = useApp()
  const units = (rows) => format.number(sum(rows, (r) => r.quantity))

  return (
    <RecordsPage
      title={t('ret.title')}
      subtitle={t('ret.subtitle')}
      records={returns}
      priceLabel={t('col.unitPrice')}
      stats={(rows) => [
        { label: t('ret.total'), value: format.money(sum(rows, (r) => r.total)), icon: Wallet, tone: 'warning' },
        { label: t('ret.units'), value: units(rows), icon: Boxes },
        { label: t('ret.fromCustomers'), value: units(rows.filter((r) => r.type === 'customer')), icon: ArrowDownLeft, tone: 'success' },
        { label: t('ret.toSuppliers'), value: units(rows.filter((r) => r.type === 'supplier')), icon: ArrowUpRight, tone: 'neutral' },
      ]}
      filter={{
        field: 'reason',
        label: t('col.reason'),
        allLabel: t('ret.allReasons'),
        options: Object.entries(returnReasons).map(([value, label]) => ({ value, label: L(label) })),
      }}
      extra={[
        {
          key: 'type',
          header: t('col.type'),
          sortValue: (r) => t(`ret.${r.type}`),
          render: (r) => <StatusBadge tone={r.type === 'customer' ? 'in' : 'out'}>{t(`ret.${r.type}`)}</StatusBadge>,
        },
        { key: 'reason', header: t('col.reason'), sortValue: (r) => L(returnReasons[r.reason]), render: (r) => L(returnReasons[r.reason]) },
      ]}
    />
  )
}
