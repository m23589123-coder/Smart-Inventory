import { ChevronDown } from 'lucide-react'

/** A native select, so it stays fully keyboard and touch accessible. */
export default function FilterDropdown({ label, value, onChange, options, icon: Icon }) {
  return (
    <label className="filter-dropdown">
      {Icon && <Icon size={16} aria-hidden="true" />}
      <span className="filter-label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="filter-chevron" aria-hidden="true" />
    </label>
  )
}
