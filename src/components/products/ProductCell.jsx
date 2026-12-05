import { Package } from 'lucide-react'
import { useApp } from '../../state/context'

/** Product name with its ID, used consistently in every table and list. */
export default function ProductCell({ productId }) {
  const { productMap, L } = useApp()
  const product = productMap.get(productId)
  return (
    <span className="product-cell">
      <span className="product-icon" aria-hidden="true">
        <Package size={16} />
      </span>
      <span>
        <strong>{product ? L(product.name) : productId}</strong>
        <small>
          <bdi dir="ltr">{productId}</bdi>
        </small>
      </span>
    </span>
  )
}
