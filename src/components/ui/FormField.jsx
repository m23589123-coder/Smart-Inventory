import { cloneElement, useId } from 'react'
import { CircleAlert } from 'lucide-react'

/** Wraps a single control and wires up its label, hint and error message. */
export default function FormField({ label, required, hint, warning, error, children }) {
  const id = useId()
  const message = error || warning || hint
  const messageId = message ? `${id}-message` : undefined
  return (
    <div className={`form-field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="required" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': messageId,
        'aria-required': required || undefined,
      })}
      {message && (
        <span id={messageId} className={`field-message${error ? ' is-error' : warning ? ' is-warning' : ''}`}>
          {(error || warning) && <CircleAlert size={13} aria-hidden="true" />}
          {message}
        </span>
      )}
    </div>
  )
}
