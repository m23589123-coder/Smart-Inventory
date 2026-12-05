import { useEffect, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { Lock } from 'lucide-react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { DEMO_TODAY } from '../../data/products'
import { useApp } from '../../state/context'

export default function AppLayout() {
  const { t, prefs, canEdit, format } = useApp()
  const { pathname } = useLocation()
  // Remember which page the drawer was opened on, so navigating closes it.
  const [menuPath, setMenuPath] = useState(null)
  const menuOpen = menuPath === pathname
  const closeMenu = () => setMenuPath(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => e.key === 'Escape' && setMenuPath(null)
    document.addEventListener('keydown', onKey)
    document.body.classList.add('menu-open')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('menu-open')
    }
  }, [menuOpen])

  return (
    <div className={`app${prefs.collapsed ? ' is-collapsed' : ''} density-${prefs.density}`}>
      <a className="skip-link" href="#content">
        {t('nav.skip')}
      </a>
      <Sidebar open={menuOpen} onClose={closeMenu} />
      {menuOpen && <div className="scrim" onClick={closeMenu} />}
      <div className="app-main">
        <Topbar menuOpen={menuOpen} onMenu={() => setMenuPath(pathname)} />
        {!canEdit && (
          <div className="permission-banner">
            <Lock size={15} aria-hidden="true" />
            <span>{t('role.readOnly')}</span>
            <Link to="/settings">{t('role.change')}</Link>
          </div>
        )}
        <main id="content" tabIndex={-1} key={pathname}>
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>{t('app.fullName')}</span>
          <span>{t('app.demoNote', { date: format.date(DEMO_TODAY) })}</span>
        </footer>
      </div>
      <ScrollRestoration />
    </div>
  )
}
