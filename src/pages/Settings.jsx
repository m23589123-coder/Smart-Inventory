import { useState } from 'react'
import { Bell, Check, Database, Eye, Languages, Lock, Rows3, RotateCcw, ShieldCheck } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { alertTypes } from '../components/layout/alertMeta'
import { useApp, useToast } from '../state/context'

function Panel({ icon: Icon, title, hint, children }) {
  return (
    <section className="card settings-panel">
      <header className="card-header">
        <span className="icon-chip tone-brand">
          <Icon size={18} aria-hidden="true" />
        </span>
        <div>
          <h2>{title}</h2>
          <p>{hint}</p>
        </div>
      </header>
      <div className="card-body">{children}</div>
    </section>
  )
}

function Choices({ label, value, options, onChange }) {
  return (
    <fieldset className="choices">
      <legend>{label}</legend>
      {options.map((option) => (
        <label key={option.value} className={option.value === value ? 'is-selected' : undefined}>
          <input type="radio" name={label} checked={option.value === value} onChange={() => onChange(option.value)} />
          {option.icon && <option.icon size={18} aria-hidden="true" />}
          <span>
            <strong lang={option.lang}>{option.label}</strong>
            {option.description && <small>{option.description}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

function Switch({ label, hint, checked, onChange }) {
  return (
    <label className="switch-row">
      <span>
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export default function Settings() {
  const { t, prefs, setPref, resetData } = useApp()
  const notify = useToast()
  const [confirmReset, setConfirmReset] = useState(false)

  const changeRole = (role) => {
    setPref('role', role)
    notify(t('toast.role', { role: t(`role.${role}`) }), 'info')
  }

  const permissions = [
    { label: t('set.permView'), manager: true, viewer: true },
    { label: t('set.permEdit'), manager: true, viewer: false },
    { label: t('set.permAudit'), manager: true, viewer: false },
  ]

  return (
    <>
      <PageHeader title={t('set.title')} subtitle={t('set.subtitle')} />

      <div className="settings-grid">
        <Panel icon={Languages} title={t('set.language')} hint={t('set.languageHint')}>
          <Choices
            label={t('set.language')}
            value={prefs.lang}
            onChange={(v) => setPref('lang', v)}
            options={[
              { value: 'ar', label: 'العربية', lang: 'ar', description: 'RTL — من اليمين إلى اليسار' },
              { value: 'en', label: 'English', lang: 'en', description: 'LTR — Left to right' },
            ]}
          />
        </Panel>

        <Panel icon={Rows3} title={t('set.display')} hint={t('set.displayHint')}>
          <Choices
            label={t('set.density')}
            value={prefs.density}
            onChange={(v) => setPref('density', v)}
            options={[
              { value: 'comfortable', label: t('set.comfortable') },
              { value: 'compact', label: t('set.compact') },
            ]}
          />
          <Choices
            label={t('set.digits')}
            value={prefs.digits}
            onChange={(v) => setPref('digits', v)}
            options={[
              { value: 'latn', label: '123' },
              { value: 'arab', label: '١٢٣' },
            ]}
          />
          <Switch label={t('set.collapsed')} hint={t('set.collapsedHint')} checked={prefs.collapsed} onChange={(v) => setPref('collapsed', v)} />
          <Switch label={t('set.motion')} hint={t('set.motionHint')} checked={prefs.reduceMotion} onChange={(v) => setPref('reduceMotion', v)} />
        </Panel>

        <Panel icon={ShieldCheck} title={t('set.access')} hint={t('set.accessHint')}>
          <Choices
            label={t('set.access')}
            value={prefs.role}
            onChange={changeRole}
            options={[
              { value: 'manager', label: t('role.manager'), description: t('role.managerDesc'), icon: ShieldCheck },
              { value: 'viewer', label: t('role.viewer'), description: t('role.viewerDesc'), icon: Eye },
            ]}
          />
          <table className="permission-table">
            <thead>
              <tr>
                <th scope="col">{t('set.permission')}</th>
                {['manager', 'viewer'].map((role) => (
                  <th scope="col" key={role} className={role === prefs.role ? 'is-current' : undefined}>
                    {t(`role.${role}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {permissions.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {['manager', 'viewer'].map((role) => (
                    <td key={role} className={role === prefs.role ? 'is-current' : undefined}>
                      {row[role] ? (
                        <Check size={17} className="text-success" aria-label={t('set.allowed')} />
                      ) : (
                        <Lock size={15} className="muted" aria-label={t('set.denied')} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <div className="settings-stack">
          <Panel icon={Bell} title={t('set.notifications')} hint={t('set.notificationsHint')}>
            {Object.keys(alertTypes).map((type) => (
              <Switch
                key={type}
                label={t(`al.type.${type}`)}
                checked={prefs.notify[type]}
                onChange={(v) => setPref('notify', { ...prefs.notify, [type]: v })}
              />
            ))}
          </Panel>

          <Panel icon={Database} title={t('set.data')} hint={t('set.dataHint')}>
            <Button icon={RotateCcw} onClick={() => setConfirmReset(true)}>
              {t('set.reset')}
            </Button>
          </Panel>
        </div>
      </div>

      {confirmReset && (
        <ConfirmDialog
          title={t('set.resetTitle')}
          message={t('set.resetText')}
          confirmLabel={t('set.reset')}
          tone="danger"
          onCancel={() => setConfirmReset(false)}
          onConfirm={() => {
            resetData()
            setConfirmReset(false)
            notify(t('toast.reset'))
          }}
        />
      )}
    </>
  )
}
