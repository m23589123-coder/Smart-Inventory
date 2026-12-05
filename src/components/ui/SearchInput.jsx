import { Search, X } from 'lucide-react'
import { useApp } from '../../state/context'

export default function SearchInput({ value, onChange, placeholder, label }) {
  const { t } = useApp()
  return (
    <div className="search-input">
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label ?? placeholder ?? t('c.search')}
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label={t('c.clear')}>
          <X size={15} />
        </button>
      )}
    </div>
  )
}
