export default function ChartCard({ title, subtitle, actions, legend, children, className = '' }) {
  return (
    <section className={`card chart-card ${className}`}>
      <header className="card-header">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actions}
      </header>
      {legend && (
        <ul className="legend">
          {legend.map((item) => (
            <li key={item.label}>
              <span className="legend-dot" style={{ background: item.color }} />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      <div className="card-body">{children}</div>
    </section>
  )
}
