import { Globe, Menu } from 'lucide-react'
import GlobalSearch from './GlobalSearch'
import NotificationPanel from './NotificationPanel'
import { DEMO_TODAY } from '../../data/products'
import { useApp } from '../../state/context'

export default function Topbar({ menuOpen, onMenu }) {
  const { t, lang, setPref, format } = useApp()
  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label={t('nav.open')} aria-expanded={menuOpen} aria-controls="sidebar">
        <Menu size={21} />
      </button>
      <GlobalSearch />
      <div className="topbar-actions">
        <span className="demo-chip" title={t('app.demoNote', { date: format.date(DEMO_TODAY) })}>
          {t('app.demo')} · {format.date(DEMO_TODAY)}
        </span>
        <button
          type="button"
          className="lang-btn"
          onClick={() => setPref('lang', lang === 'ar' ? 'en' : 'ar')}
          aria-label={t('top.langLabel')}
        >
          <Globe size={17} aria-hidden="true" />
          <span lang={lang === 'ar' ? 'en' : 'ar'}>{t('top.lang')}</span>
        </button>
        <NotificationPanel />
      </div>
    </header>
  )
}
