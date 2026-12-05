import { useCallback, useEffect, useMemo, useState } from 'react'
import { AppContext } from './context'
import { initialProducts, DEMO_TODAY } from '../data/products'
import { initialCounts } from '../data/audit'
import { translations } from '../i18n/translations'
import { buildAlerts } from '../utils/inventory'

const STORAGE_KEY = 'smart-inventory-demo-v1'
const CURRENCY = { ar: 'ر.س', en: 'SAR' }

const defaultPrefs = {
  lang: 'ar',
  density: 'comfortable',
  digits: 'latn',
  collapsed: false,
  reduceMotion: false,
  role: 'manager',
  notify: { lowStock: true, expiry: true, discrepancy: true, loss: true },
}

const defaultData = () => ({ products: initialProducts, counts: initialCounts, readAlerts: [] })

/** localStorage is for demonstration persistence only — there is no database. */
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (Array.isArray(saved?.data?.products) && saved.prefs) {
      return { data: saved.data, prefs: { ...defaultPrefs, ...saved.prefs } }
    }
  } catch {
    // Storage unavailable or corrupted: start from the sample data.
  }
  return { data: defaultData(), prefs: defaultPrefs }
}

export default function AppProvider({ children }) {
  const [initial] = useState(load)
  const [data, setData] = useState(initial.data)
  const [prefs, setPrefs] = useState(initial.prefs)
  const { lang, digits, reduceMotion } = prefs

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, prefs }))
    } catch {
      // Ignore: the prototype still works without persistence.
    }
  }, [data, prefs])

  const t = useCallback(
    (key, vars) => {
      const text = translations[lang][key] ?? key
      return vars ? text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '') : text
    },
    [lang],
  )

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    root.dataset.motion = reduceMotion ? 'reduced' : 'full'
    document.title = t('app.fullName')
  }, [lang, reduceMotion, t])

  const format = useMemo(() => {
    const locale = lang === 'ar' ? `ar-SA-u-ca-gregory-nu-${digits}` : 'en-GB'
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
    const compact = new Intl.NumberFormat(locale === 'en-GB' ? 'en-US' : locale, {
      notation: 'compact',
      maximumFractionDigits: 1,
    })
    const signed = new Intl.NumberFormat(locale, { signDisplay: 'exceptZero', maximumFractionDigits: 2 })
    const date = (options) => {
      const formatter = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options })
      return (iso) => formatter.format(new Date(`${iso}T00:00:00Z`))
    }
    return {
      number: (n) => number.format(n),
      compact: (n) => compact.format(n),
      signed: (n) => signed.format(n),
      money: (n) => `${number.format(Math.round(n * 100) / 100)} ${CURRENCY[lang]}`,
      date: date({ day: 'numeric', month: 'short', year: 'numeric' }),
      day: date({ day: 'numeric', month: 'short' }),
      month: date({ month: 'short' }),
    }
  }, [lang, digits])

  const setPref = useCallback((key, value) => setPrefs((p) => ({ ...p, [key]: value })), [])

  // A changed product can raise new alerts, so they must show as unread again.
  const unreadFor = (readAlerts, productId) => readAlerts.filter((id) => !id.endsWith(`:${productId}`))

  const saveProduct = useCallback((product) => {
    setData((d) => {
      const exists = d.products.some((p) => p.id === product.id)
      const products = exists
        ? d.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...d.products]
      return { ...d, products, readAlerts: unreadFor(d.readAlerts, product.id) }
    })
  }, [])

  const saveCount = useCallback((productId, actual) => {
    setData((d) => ({
      ...d,
      counts: { ...d.counts, [productId]: { actual, countedAt: DEMO_TODAY } },
      readAlerts: unreadFor(d.readAlerts, productId),
    }))
  }, [])

  const setRead = useCallback((ids, read = true) => {
    setData((d) => {
      const next = new Set(d.readAlerts)
      ids.forEach((id) => (read ? next.add(id) : next.delete(id)))
      return { ...d, readAlerts: [...next] }
    })
  }, [])

  const resetData = useCallback(() => setData(defaultData()), [])

  const productMap = useMemo(() => new Map(data.products.map((p) => [p.id, p])), [data.products])

  const alerts = useMemo(() => {
    const read = new Set(data.readAlerts)
    return buildAlerts(data.products, data.counts).map((a) => ({ ...a, read: read.has(a.id) }))
  }, [data])

  const value = {
    ...data,
    prefs,
    setPref,
    lang,
    isRtl: lang === 'ar',
    t,
    format,
    currency: CURRENCY[lang],
    /** Pick the current language from an { ar, en } label. */
    L: (label) => label?.[lang] ?? '',
    canEdit: prefs.role === 'manager',
    productMap,
    alerts,
    saveProduct,
    saveCount,
    setRead,
    resetData,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
