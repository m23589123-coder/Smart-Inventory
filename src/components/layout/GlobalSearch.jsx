import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import ProductCell from '../products/ProductCell'
import { StockBadge } from '../ui/StatusBadge'
import { matchesProduct } from '../../utils/inventory'
import { useApp } from '../../state/context'

/** Quick product lookup by name or ID, with arrow-key navigation. */
export default function GlobalSearch() {
  const { t, products, format } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const matches = query.trim() ? products.filter((p) => matchesProduct(p, query)) : []
  const results = matches.slice(0, 5)
  const expanded = open && query.trim() !== ''

  const go = (path) => {
    setQuery('')
    setOpen(false)
    document.activeElement?.blur()
    navigate(path)
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      go(`/products?view=${results[active].id}`)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="global-search" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        role="combobox"
        aria-expanded={expanded}
        aria-controls="global-results"
        aria-activedescendant={expanded && results[active] ? `result-${results[active].id}` : undefined}
        aria-label={t('top.search')}
        placeholder={t('top.search')}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {expanded && (
        <div className="popover search-results" id="global-results" role="listbox">
          {results.length === 0 && <p className="search-empty">{t('top.noResults')}</p>}
          {results.map((product, i) => (
            <button
              key={product.id}
              id={`result-${product.id}`}
              type="button"
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(`/products?view=${product.id}`)}
            >
              <ProductCell productId={product.id} />
              <StockBadge product={product} />
            </button>
          ))}
          {matches.length > 0 && (
            <button type="button" className="popover-footer" onClick={() => go(`/products?q=${encodeURIComponent(query.trim())}`)}>
              {t('top.allResults', { n: format.number(matches.length) })}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
