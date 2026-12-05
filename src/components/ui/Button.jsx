import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../../state/context'

/**
 * `locked` renders the permission-restricted state: a lock icon, an explanation
 * on hover/focus, and no action.
 */
export default function Button({ variant = 'secondary', size, icon: Icon, to, locked, className = '', children, ...props }) {
  const { t } = useApp()
  const classes = `btn btn-${variant}${size ? ` btn-${size}` : ''}${locked ? ' is-locked' : ''} ${className}`.trim()

  if (locked) {
    return (
      <button type="button" className={classes} aria-disabled="true" title={t('role.restricted')} aria-label={props['aria-label']}>
        <Lock size={15} aria-hidden="true" />
        {children}
        <span className="sr-only">{t('role.restricted')}</span>
      </button>
    )
  }

  const content = (
    <>
      {Icon && <Icon size={size === 'sm' ? 15 : 17} aria-hidden="true" />}
      {children}
    </>
  )

  return to ? (
    <Link to={to} className={classes} {...props}>
      {content}
    </Link>
  ) : (
    <button type="button" className={classes} {...props}>
      {content}
    </button>
  )
}
