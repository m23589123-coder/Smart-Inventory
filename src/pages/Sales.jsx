import { Boxes, Receipt, Scale, Wallet } from 'lucide-react'
import RecordsPage from './RecordsPage'
import { sales, salesChannels } from '../data/records'
import { sum } from '../utils/records'
import { useApp } from '../state/context'

export default function Sales() {
  const { t, L, format } = useApp()

  return (
    <RecordsPage
      title={t('sales.title')}
      subtitle={t('sales.subtitle')}
      records={sales}
      priceLabel={t('col.unitPrice')}
      stats={(rows) => {
        const total = sum(rows, (r) => r.total)
        return [
          { label: t('sales.total'), value: format.money(total), icon: Wallet, tone: 'success' },
          { label: t('sales.count'), value: format.number(rows.length), icon: Receipt },
          { label: t('sales.units'), value: format.number(sum(rows, (r) => r.quantity)), icon: Boxes },
          { label: t('sales.avg'), value: format.money(rows.length ? Math.round(total / rows.length) : 0), icon: Scale, tone: 'neutral' },
        ]
      }}
      filter={{
        field: 'channel',
        label: t('col.channel'),
        allLabel: t('ret.allChannels'),
        options: Object.entries(salesChannels).map(([value, label]) => ({ value, label: L(label) })),
      }}
      extra={[{ key: 'channel', header: t('col.channel'), sortValue: (r) => L(salesChannels[r.channel]), render: (r) => L(salesChannels[r.channel]) }]}
    />
  )
}
