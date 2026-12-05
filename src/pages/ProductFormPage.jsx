import { useEffect, useRef, useState } from 'react'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import { CircleAlert, Info, Lock, PackageX, Save } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader'
import Button from '../components/ui/Button'
import FormField from '../components/ui/FormField'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import EmptyState from '../components/ui/EmptyState'
import { ExpiryBadge, StockBadge } from '../components/ui/StatusBadge'
import { categories, units, DEMO_TODAY } from '../data/products'
import { useApp, useToast } from '../state/context'

const toForm = (p) => ({
  nameAr: p?.name.ar ?? '',
  nameEn: p?.name.en ?? '',
  category: p?.category ?? '',
  unit: p?.unit ?? 'piece',
  quantity: p ? String(p.quantity) : '',
  minStock: p ? String(p.minStock) : '',
  cost: p ? String(p.cost) : '',
  price: p ? String(p.price) : '',
  hasExpiry: p ? Boolean(p.expiry) : false,
  expiry: p?.expiry ?? '',
})

function validate(form, products, id) {
  const errors = {}
  for (const [field, language] of [
    ['nameAr', 'ar'],
    ['nameEn', 'en'],
  ]) {
    const name = form[field].trim()
    if (!name) errors[field] = 'form.errRequired'
    else if (name.length < 3) errors[field] = 'form.errName'
    else if (products.some((p) => p.id !== id && p.name[language].toLowerCase() === name.toLowerCase())) {
      errors[field] = 'form.errDuplicate'
    }
  }
  if (!form.category) errors.category = 'form.errRequired'
  for (const field of ['quantity', 'minStock']) {
    if (form[field] === '') errors[field] = 'form.errRequired'
    else if (!/^\d+$/.test(form[field])) errors[field] = 'form.errInteger'
  }
  for (const field of ['cost', 'price']) {
    if (form[field] === '') errors[field] = 'form.errRequired'
    else if (!(Number(form[field]) > 0)) errors[field] = 'form.errPositive'
  }
  if (form.hasExpiry && !form.expiry) errors.expiry = 'form.errRequired'
  return errors
}

const nextId = (products) => `PRD-${Math.max(1000, ...products.map((p) => Number(p.id.slice(4)))) + 1}`

export default function ProductFormPage() {
  const { id } = useParams()
  const { t, canEdit, productMap } = useApp()
  const existing = id ? productMap.get(id) : null

  if (!canEdit) {
    return (
      <section className="card">
        <EmptyState
          icon={Lock}
          title={t('role.noAccessTitle')}
          text={t('role.noAccessText')}
          action={
            <div className="button-row">
              <Button to="/products">{t('nav.products')}</Button>
              <Button variant="primary" to="/settings">
                {t('role.change')}
              </Button>
            </div>
          }
        />
      </section>
    )
  }

  if (id && !existing) {
    return (
      <section className="card">
        <EmptyState
          icon={PackageX}
          title={t('form.notFound')}
          text={t('form.notFoundText', { id })}
          action={<Button to="/products">{t('nav.products')}</Button>}
        />
      </section>
    )
  }

  return <ProductForm key={id ?? 'new'} existing={existing} />
}

function ProductForm({ existing }) {
  const { t, L, format, currency, products, saveProduct } = useApp()
  const notify = useToast()
  const navigate = useNavigate()
  const [productId] = useState(() => existing?.id ?? nextId(products))
  const [initial] = useState(() => toForm(existing))
  const [form, setForm] = useState(initial)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const saved = useRef(false)
  const formRef = useRef(null)

  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  const errors = validate(form, products, productId)
  const errorCount = Object.keys(errors).length
  const errorFor = (field) => ((submitted || touched[field]) && errors[field] ? t(errors[field]) : undefined)

  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    return dirty && !saved.current && currentLocation.pathname !== nextLocation.pathname
  })

  useEffect(() => {
    if (!dirty) return undefined
    const warn = (e) => !saved.current && e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const bind = (field) => ({
    value: form[field],
    onChange: (e) => setForm((f) => ({ ...f, [field]: e.target.value })),
    onBlur: () => setTouched((s) => ({ ...s, [field]: true })),
  })

  const draft = {
    id: productId,
    name: { ar: form.nameAr.trim(), en: form.nameEn.trim() },
    category: form.category,
    unit: form.unit,
    quantity: Number(form.quantity) || 0,
    minStock: Number(form.minStock) || 0,
    cost: Number(form.cost) || 0,
    price: Number(form.price) || 0,
    expiry: form.hasExpiry && form.expiry ? form.expiry : null,
  }

  const commit = () => {
    saved.current = true
    saveProduct(draft)
    notify(t(existing ? 'toast.updated' : 'toast.added', { name: L(draft.name) }))
    navigate(`/products?view=${productId}`)
  }

  const onSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (errorCount > 0) {
      const first = Object.keys(errors)[0]
      formRef.current.querySelector(`[name="${first}"]`)?.focus()
      return
    }
    if (existing) setConfirming(true)
    else commit()
  }

  const priceWarning = draft.price > 0 && draft.cost > 0 && draft.price < draft.cost ? t('form.errPrice') : undefined
  const expiryWarning = draft.expiry && draft.expiry < DEMO_TODAY ? t('form.warnExpired') : undefined

  return (
    <>
      <PageHeader
        title={existing ? t('form.editTitle') : t('form.addTitle')}
        subtitle={existing ? `${L(existing.name)} · ${existing.id}` : t('form.addSubtitle')}
      />

      <form className="form-layout" onSubmit={onSubmit} noValidate ref={formRef}>
        <div className="form-column">
          {submitted && errorCount > 0 && (
            <div className="form-alert" role="alert">
              <CircleAlert size={17} aria-hidden="true" />
              {t('form.errSummary', { n: format.number(errorCount) })}
            </div>
          )}

          <fieldset className="card form-section">
            <legend>{t('form.identity')}</legend>
            <div className="form-grid">
              <FormField label={t('form.nameAr')} required error={errorFor('nameAr')}>
                <input name="nameAr" type="text" dir="rtl" lang="ar" maxLength={80} {...bind('nameAr')} />
              </FormField>
              <FormField label={t('form.nameEn')} required error={errorFor('nameEn')}>
                <input name="nameEn" type="text" dir="ltr" lang="en" maxLength={80} {...bind('nameEn')} />
              </FormField>
              <FormField label={t('col.id')}>
                <input type="text" value={productId} readOnly dir="ltr" />
              </FormField>
              <FormField label={t('col.category')} required error={errorFor('category')}>
                <select name="category" {...bind('category')}>
                  <option value="">{t('form.selectCategory')}</option>
                  {Object.entries(categories).map(([value, label]) => (
                    <option key={value} value={value}>
                      {L(label)}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label={t('form.unit')}>
                <select name="unit" {...bind('unit')}>
                  {Object.entries(units).map(([value, label]) => (
                    <option key={value} value={value}>
                      {L(label)}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
          </fieldset>

          <fieldset className="card form-section">
            <legend>{t('form.stock')}</legend>
            <div className="form-grid">
              <FormField label={t('form.quantity')} required error={errorFor('quantity')}>
                <input name="quantity" type="number" min="0" step="1" inputMode="numeric" {...bind('quantity')} />
              </FormField>
              <FormField label={t('form.minStock')} required hint={t('form.minStockHint')} error={errorFor('minStock')}>
                <input name="minStock" type="number" min="0" step="1" inputMode="numeric" {...bind('minStock')} />
              </FormField>
            </div>
          </fieldset>

          <fieldset className="card form-section">
            <legend>{t('form.pricing')}</legend>
            <div className="form-grid">
              <FormField label={t('form.cost', { currency })} required error={errorFor('cost')}>
                <input name="cost" type="number" min="0" step="0.01" inputMode="decimal" {...bind('cost')} />
              </FormField>
              <FormField label={t('form.price', { currency })} required error={errorFor('price')} warning={priceWarning}>
                <input name="price" type="number" min="0" step="0.01" inputMode="decimal" {...bind('price')} />
              </FormField>
              <label className="checkbox full">
                <input type="checkbox" checked={form.hasExpiry} onChange={(e) => setForm((f) => ({ ...f, hasExpiry: e.target.checked }))} />
                {t('form.hasExpiry')}
              </label>
              {form.hasExpiry && (
                <FormField label={t('form.expiry')} required error={errorFor('expiry')} warning={expiryWarning}>
                  <input name="expiry" type="date" {...bind('expiry')} />
                </FormField>
              )}
            </div>
          </fieldset>
        </div>

        <aside className="form-side">
          <div className="card preview-card">
            <span className="eyebrow">{t('form.preview')}</span>
            <h2>{L(draft.name) || t('form.previewName')}</h2>
            <p className="muted">
              <bdi dir="ltr">{productId}</bdi>
              {draft.category && ` · ${L(categories[draft.category])}`}
            </p>
            <div className="badge-row">
              <StockBadge product={draft} />
              {draft.expiry && <ExpiryBadge product={draft} />}
            </div>
            <dl className="facts single">
              <div>
                <dt>{t('col.quantity')}</dt>
                <dd>{format.number(draft.quantity)}</dd>
              </div>
              <div>
                <dt>{t('col.minStock')}</dt>
                <dd>{format.number(draft.minStock)}</dd>
              </div>
              <div>
                <dt>{t('prod.price')}</dt>
                <dd>{format.money(draft.price)}</dd>
              </div>
            </dl>
            <div className="form-buttons">
              <Button type="submit" variant="primary" icon={Save} disabled={Boolean(existing) && !dirty}>
                {existing ? t('form.update') : t('form.create')}
              </Button>
              <Button to="/products">{t('c.cancel')}</Button>
            </div>
            <p className="note">
              <Info size={14} aria-hidden="true" />
              {t('form.localNote')}
            </p>
          </div>
        </aside>
      </form>

      {confirming && (
        <ConfirmDialog
          title={t('form.confirmTitle')}
          message={t('form.confirmText', { name: L(draft.name) })}
          confirmLabel={t('form.update')}
          onConfirm={commit}
          onCancel={() => setConfirming(false)}
        />
      )}

      {blocker.state === 'blocked' && (
        <ConfirmDialog
          title={t('form.leaveTitle')}
          message={t('form.leaveText')}
          confirmLabel={t('form.discard')}
          cancelLabel={t('form.stay')}
          tone="danger"
          onConfirm={() => blocker.proceed()}
          onCancel={() => blocker.reset()}
        />
      )}
    </>
  )
}
