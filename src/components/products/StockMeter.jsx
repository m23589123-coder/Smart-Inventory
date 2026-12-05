import { useApp } from '../../state/context'
import { stockStatus } from '../../utils/inventory'

/** Quantity with a bar; the tick marks the minimum stock level. */
export default function StockMeter({ product }) {
  const { format } = useApp()
  const max = Math.max(product.quantity, product.minStock * 2, 1)
  return (
    <span className={`stock-meter is-${stockStatus(product)}`}>
      <strong>{format.number(product.quantity)}</strong>
      <span className="meter" aria-hidden="true">
        <span style={{ width: `${(product.quantity / max) * 100}%` }} />
        <i style={{ insetInlineStart: `${(product.minStock / max) * 100}%` }} />
      </span>
    </span>
  )
}
