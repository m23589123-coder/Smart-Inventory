import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Keeps filters in the URL so links from alerts and cards open pre-filtered. */
export function useQueryState() {
  const [params, setParams] = useSearchParams()
  const get = useCallback((key, fallback = '') => params.get(key) ?? fallback, [params])
  const set = useCallback(
    (changes) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(changes)) {
            if (value === '' || value === null) next.delete(key)
            else next.set(key, value)
          }
          return next
        },
        { replace: true, preventScrollReset: true, flushSync: true },
      )
    },
    [setParams],
  )
  return [get, set]
}
