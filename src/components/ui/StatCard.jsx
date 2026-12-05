import { Link } from 'react-router-dom'

export default function StatCard({ label, value, hint, icon: Icon, tone = 'brand', to, onClick, active }) {
  const body = (
    <>
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`icon-chip tone-${tone}`}>
            <Icon size={18} aria-hidden="true" />
          </span>
        )}
      </div>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </>
  )
  const className = `card stat-card${to || onClick ? ' is-clickable' : ''}${active ? ' is-active' : ''}`

  if (to) {
    return (
      <Link to={to} className={className}>
        {body}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick} aria-pressed={active}>
        {body}
      </button>
    )
  }
  return <div className={className}>{body}</div>
}
