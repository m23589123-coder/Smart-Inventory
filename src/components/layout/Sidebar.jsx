import { NavLink } from 'react-router-dom'
import { Boxes, PanelLeftClose, PanelLeftOpen, ShieldCheck, Eye, X } from 'lucide-react'
import { navigation } from './navigation'
import { useApp } from '../../state/context'

export default function Sidebar({ open, onClose }) {
  const { t, prefs, setPref, alerts, canEdit, format, isRtl } = useApp()
  const unread = alerts.filter((a) => !a.read).length
  // The icon is mirrored in RTL so its arrow still points the right way.
  const CollapseIcon = prefs.collapsed ? PanelLeftOpen : PanelLeftClose
  const RoleIcon = canEdit ? ShieldCheck : Eye

  return (
    <aside className={`sidebar${open ? ' is-open' : ''}`} id="sidebar">
      <div className="brand">
        <span className="brand-mark">
          <Boxes size={21} aria-hidden="true" />
        </span>
        <span className="brand-text">
          <strong>{t('app.name')}</strong>
          <small>{t('app.tagline')}</small>
        </span>
        <button type="button" className="sidebar-close" onClick={onClose} aria-label={t('nav.close')}>
          <X size={20} />
        </button>
      </div>

      <nav aria-label={t('nav.label')}>
        {navigation.map((group) => (
          <div className="nav-group" key={group.label}>
            <span className="nav-group-label">{t(group.label)}</span>
            {group.items.map(({ to, key, icon: Icon, badge }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={onClose} title={prefs.collapsed ? t(key) : undefined}>
                <Icon size={18} aria-hidden="true" />
                <span className="nav-text">{t(key)}</span>
                {badge && unread > 0 && <span className="nav-badge">{format.number(unread)}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/settings" className="role-card" onClick={onClose} title={t('role.change')}>
          <RoleIcon size={18} aria-hidden="true" />
          <span className="nav-text">
            <strong>{t(`role.${prefs.role}`)}</strong>
            <small>{t('app.demo')}</small>
          </span>
        </NavLink>
        <button
          type="button"
          className="collapse-btn"
          onClick={() => setPref('collapsed', !prefs.collapsed)}
          aria-label={t(prefs.collapsed ? 'nav.expand' : 'nav.collapse')}
        >
          <CollapseIcon size={18} style={isRtl ? { transform: 'scaleX(-1)' } : undefined} />
          <span className="nav-text">{t('nav.collapse')}</span>
        </button>
      </div>
    </aside>
  )
}
