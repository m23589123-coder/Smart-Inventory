import { useRef } from 'react'
import { useApp } from '../../state/context'

export default function Tabs({ tabs, value, onChange, label, variant = 'line' }) {
  const { isRtl, format } = useApp()
  const ref = useRef(null)

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const index = tabs.findIndex((tab) => tab.value === value)
    const next = (index + (isRtl ? -step : step) + tabs.length) % tabs.length
    onChange(tabs[next].value)
    ref.current.querySelectorAll('[role="tab"]')[next].focus()
  }

  return (
    <div className={`tabs tabs-${variant}`} role="tablist" aria-label={label} ref={ref} onKeyDown={onKeyDown}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={tab.value === value}
          tabIndex={tab.value === value ? 0 : -1}
          onClick={() => onChange(tab.value)}
        >
          {tab.icon && <tab.icon size={16} aria-hidden="true" />}
          {tab.label}
          {tab.count !== undefined && <span className="tab-count">{format.number(tab.count)}</span>}
        </button>
      ))}
    </div>
  )
}
