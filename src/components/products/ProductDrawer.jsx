import { Pencil } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { ExpiryBadge, StockBadge, DirectionBadge } from '../ui/StatusBadge'
import StockMeter from './StockMeter'
import { categories, units } from '../../data/products'
import { movements } from '../../data/records'
import { useApp } from '../../state/context'

export default function ProductDrawer({ product, onClose }) {
  const { t, L, format, canEdit } = useApp()
  const recent = movements.filter((m) => m.productId === product.id).slice(0, 5)

  const facts = [
    [t('col.category'), L(categories[product.category])],
    [t('prod.unit'), L(units[product.unit])],
    [t('col.minStock'), format.number(product.minStock)],
    [t('prod.cost'), format.money(product.cost)],
    [t('prod.price'), format.money(product.price)],
    [t('col.expiry'), product.expiry ? format.date(product.expiry) : t('exp.none')],
  ]

  return (
    <Modal
      variant="drawer"
      title={L(product.name)}
      description={<bdi dir="ltr">{product.id}</bdi>}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>{t('c.close')}</Button>
          <Button variant="primary" icon={Pencil} to={`/products/${product.id}/edit`} locked={!canEdit}>
            {t('form.editTitle')}
          </Button>
        </>
      }
    >
      <div className="badge-row">
        <StockBadge product={product} />
        {product.expiry && <ExpiryBadge product={product} />}
      </div>

      <div className="highlight">
        <span>{t('col.available')}</span>
        <StockMeter product={product} />
      </div>

      <dl className="facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="section-title">{t('prod.recent')}</h3>
      {recent.length === 0 ? (
        <p className="muted">{t('prod.noMovements')}</p>
      ) : (
        <ul className="list">
          {recent.map((m) => (
            <li key={m.id}>
              <DirectionBadge direction={m.direction} />
              <span className="list-main">
                <strong>{t(`src.${m.source}`)}</strong>
                <small>
                  <bdi dir="ltr">{m.id}</bdi> · {format.date(m.date)}
                </small>
              </span>
              <b dir="ltr">{format.signed(m.direction === 'in' ? m.quantity : -m.quantity)}</b>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
