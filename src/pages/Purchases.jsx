import { Boxes, FileText, Truck, Wallet } from 'lucide-react'
import RecordsPage from './RecordsPage'
import { purchases, suppliers } from '../data/records'
import { sum } from '../utils/records'
import { useApp } from '../state/context'

export default function Purchases() {
  const { t, L, format } = useApp()

  return (
    <RecordsPage
      title={t('pur.title')}
      subtitle={t('pur.subtitle')}
      records={purchases}
      priceLabel={t('col.unitCost')}
      stats={(rows) => [
        { label: t('pur.total'), value: format.money(sum(rows, (r) => r.total)), icon: Wallet },
        { label: t('pur.count'), value: format.number(rows.length), icon: FileText },
        { label: t('pur.units'), value: format.number(sum(rows, (r) => r.quantity)), icon: Boxes, tone: 'success' },
        { label: t('pur.suppliers'), value: format.number(new Set(rows.map((r) => r.supplier)).size), icon: Truck, tone: 'neutral' },
      ]}
      filter={{
        field: 'supplier',
        label: t('col.supplier'),
        allLabel: t('pur.allSuppliers'),
        options: Object.entries(suppliers).map(([value, label]) => ({ value, label: L(label) })),
      }}
      extra={[{ key: 'supplier', header: t('col.supplier'), sortValue: (r) => L(suppliers[r.supplier]), render: (r) => L(suppliers[r.supplier]) }]}
    />
  )
}
