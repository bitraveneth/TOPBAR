/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import MediaField from './cms/MediaField'
import ConfirmDialog from './ConfirmDialog'
import { saveDocument, useDocument } from './cms/useDocument'
import { productCategories } from '../lib/productCategories'

const blank = {
  slug: '',
  name: '',
  deviceName: '',
  category: 'Device',
  strength: '',
  tagline: '',
  description: '',
  image: '',
  video: '',
  specs: [],
  colorVariants: [],
  featured: false,
  isNew: true,
  active: true,
}

function slugify(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
}

function productFrom(data, slug, isNew) {
  if (isNew) return structuredClone(blank)
  const found = data?.items?.find((item) => item.slug === slug)
  if (!found) return null
  const next = structuredClone(found)
  if (!Array.isArray(next.colorVariants)) next.colorVariants = []
  return next
}

export default function ProductEditor() {
  const { slug } = useParams()
  const isNew = slug === 'new'
  const navigate = useNavigate()
  const { data, synced, error: loadError } = useDocument('products')
  const edited = useRef({ slug, dirty: false })
  const initial = productFrom(data, slug, isNew)
  const [seen, setSeen] = useState({ data, slug })
  const [product, setProduct] = useState(initial)
  const [specsText, setSpecsText] = useState((initial?.specs || []).join('\n'))
  const [newCategory, setNewCategory] = useState('')
  const [extraCategories, setExtraCategories] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const keepEdits = edited.current.dirty && edited.current.slug === slug
  const categories = productCategories({ ...data, categories: [...(data.categories || []), ...extraCategories] })

  if (seen.data !== data || seen.slug !== slug) {
    setSeen({ data, slug })
    if (!keepEdits) {
      const next = productFrom(data, slug, isNew)
      if (next) {
        setProduct(next)
        setSpecsText((next.specs || []).join('\n'))
        setError('')
      } else if (synced) {
        setProduct(null)
        setError('That product is not in the catalog.')
      }
    }
  }

  function markEdited() {
    edited.current = { slug, dirty: true }
  }

  function setField(name, value) {
    markEdited()
    setProduct((current) => ({ ...current, [name]: value }))
  }

  function setVariant(index, patch) {
    markEdited()
    setProduct((current) => ({
      ...current,
      colorVariants: (current.colorVariants || []).map((variant, itemIndex) => (
        itemIndex === index ? { ...variant, ...patch } : variant
      )),
    }))
  }

  function addCategory() {
    const name = newCategory.trim()
    if (!name) return
    const existing = categories.find((item) => item.toLowerCase() === name.toLowerCase())
    markEdited()
    setProduct((current) => ({ ...current, category: existing || name }))
    if (!existing) setExtraCategories((current) => [...current, name])
    setNewCategory('')
  }

  async function save(event) {
    event.preventDefault()
    if (!synced) {
      setError('The catalog is still loading. Try again in a moment.')
      return
    }
    const nextSlug = slugify(product.slug || product.name)
    if (!product.name.trim() || !nextSlug) {
      setError('Enter a product name.')
      return
    }
    if (!product.image) {
      setError('Add a main product image.')
      return
    }
    if (!String(product.category || '').trim()) {
      setError('Choose a category, or add a new one.')
      return
    }
    const items = (data.items || []).filter((item) => item.slug !== slug)
    if (items.some((item) => item.slug === nextSlug)) {
      setError('Another product already uses that link name.')
      return
    }
    const category = String(product.category).trim()
    const nextCategories = productCategories({ ...data, categories: [...(data.categories || []), ...extraCategories, category] })
    const next = {
      ...product,
      slug: nextSlug,
      name: product.name.trim(),
      deviceName: String(product.deviceName || '').trim(),
      category,
      strength: String(product.strength || '').trim(),
      active: product.active !== false,
      specs: specsText.split('\n').map((line) => line.trim()).filter(Boolean),
      colorVariants: (product.colorVariants || []).filter((variant) => variant.name?.trim()),
    }
    setSaving(true)
    setError('')
    try {
      await saveDocument('products', {
        ...data,
        categories: nextCategories,
        items: isNew ? [next, ...(data.items || [])] : (data.items || []).map((item) => item.slug === slug ? next : item),
      })
      navigate('/admin/products', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    setSaving(true)
    try {
      await saveDocument('products', { ...data, items: (data.items || []).filter((item) => item.slug !== slug) })
      navigate('/admin/products', { replace: true })
    } catch (err) {
      setError(err.message)
      setSaving(false)
      setConfirmDelete(false)
    }
  }

  if (!product) {
    if (!synced && !loadError) return null
    return <p className="admin-error">{error || loadError || 'That product is not in the catalog.'}</p>
  }

  const ready = [
    { label: 'Name', done: Boolean(product.name.trim()) },
    { label: 'Category', done: Boolean(String(product.category || '').trim()) },
    { label: 'Main photo', done: Boolean(product.image) },
  ]

  return (
    <form className="admin-page product-editor" onSubmit={save}>
      <header className="admin-page__head">
        <div>
          <p className="product-editor__kicker">{isNew ? 'Catalog' : 'Edit product'}</p>
          <h1>{isNew ? 'Add a product' : product.name}</h1>
          {!isNew ? (
            <span className={`product-status${product.active !== false ? ' product-status--active' : ' product-status--inactive'}`}>
              {product.active !== false ? 'Active' : 'Inactive'}
            </span>
          ) : null}
          <p>Fill in the name, pick a category, and upload the main photo. Then save. A photo over 1 MB is compressed when you upload it.</p>
        </div>
        <div className="admin-page__actions">
          <Link className="admin-btn admin-btn--ghost" to="/admin/products">Back</Link>
          <button type="submit" className="admin-btn" disabled={saving || !synced}>{saving ? 'Saving…' : 'Save product'}</button>
        </div>
      </header>
      {error || loadError ? <p className="admin-error">{error || loadError}</p> : null}
      <ol className="product-ready">
        {ready.map((step, index) => (
          <li key={step.label} className={step.done ? 'is-done' : ''}>{index + 1}. {step.label}</li>
        ))}
      </ol>

      <div className="product-editor__layout">
        <div className="product-editor__main">
          <section className="cms-card">
            <h2>Product</h2>
            <div className="cms-grid">
              <label className="admin-field">
                <span>Product name</span>
                <input value={product.name} onChange={(event) => {
                  markEdited()
                  const name = event.target.value
                  setProduct((current) => ({ ...current, name, slug: isNew ? slugify(name) : current.slug }))
                }} required />
              </label>
              <label className="admin-field">
                <span>Device name</span>
                <input value={product.deviceName || ''} onChange={(event) => setField('deviceName', event.target.value)} placeholder="D51039" />
              </label>
              <label className="admin-field">
                <span>Strength</span>
                <input value={product.strength || ''} onChange={(event) => setField('strength', event.target.value)} placeholder="10mg" />
              </label>
              <label className="admin-field">
                <span>Link name</span>
                <input value={product.slug} onChange={(event) => setField('slug', slugify(event.target.value))} required />
              </label>
            </div>
            <label className="admin-field">
              <span>Tagline</span>
              <input value={product.tagline || ''} onChange={(event) => setField('tagline', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Description</span>
              <textarea rows={4} value={product.description || ''} onChange={(event) => setField('description', event.target.value)} />
            </label>
            <div className="cms-checks">
              <label className="admin-remember"><input type="checkbox" checked={Boolean(product.featured)} onChange={(event) => setField('featured', event.target.checked)} /> Featured</label>
              <label className="admin-remember"><input type="checkbox" checked={Boolean(product.isNew)} onChange={(event) => setField('isNew', event.target.checked)} /> Mark as new</label>
              <label className="admin-remember"><input type="checkbox" checked={product.active !== false} onChange={(event) => setField('active', event.target.checked)} /> Active on the website</label>
            </div>
          </section>

          <section className="cms-card">
            <h2>Category</h2>
            <p className="media-field__hint">Pick a category, or type a new one and add it. New categories show on the products page.</p>
            <div className="category-picks">
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`category-pick${product.category === name ? ' is-selected' : ''}`}
                  onClick={() => setField('category', name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="category-add">
              <input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="New category name" />
              <button type="button" className="admin-btn" onClick={addCategory}>Add category</button>
            </div>
          </section>

          <section className="cms-card">
            <div className="cms-card__head">
              <h2>Flavors</h2>
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setField('colorVariants', [...(product.colorVariants || []), { name: '', hex: '#CCFF00', image: '' }])}>Add flavor</button>
            </div>
            {(product.colorVariants || []).length === 0 ? <p className="admin-note">No flavors yet. A device can be saved without flavors.</p> : null}
            {(product.colorVariants || []).map((variant, index) => (
              <div key={index} className="flavor-row">
                <MediaField label="Flavor image" accept="image/*" hint={false} value={variant.image || ''} onChange={(image) => setVariant(index, { image })} />
                <div className="flavor-row__meta">
                  <label className="admin-field">
                    <span>Flavor name</span>
                    <input value={variant.name} onChange={(event) => setVariant(index, { name: event.target.value })} />
                  </label>
                  <label className="admin-field">
                    <span>Color</span>
                    <input type="color" value={variant.hex || '#CCFF00'} onChange={(event) => setVariant(index, { hex: event.target.value })} />
                  </label>
                  <button type="button" className="admin-btn admin-btn--danger" onClick={() => setField('colorVariants', product.colorVariants.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
                </div>
              </div>
            ))}
          </section>

          <section className="cms-card">
            <label className="admin-field">
              <span>Specs, one per line</span>
              <textarea rows={5} value={specsText} onChange={(event) => { markEdited(); setSpecsText(event.target.value) }} />
            </label>
          </section>
        </div>

        <aside className="product-editor__side">
          <section className="cms-card">
            <h2>Main photo</h2>
            <MediaField large label="Website main image" accept="image/*" value={product.image} onChange={(image) => setField('image', image)} />
            <MediaField large label="Product video" accept="video/mp4,video/webm,video/quicktime" value={product.video || ''} onChange={(video) => setField('video', video)} />
          </section>
          {!isNew ? (
            <button type="button" className="admin-btn admin-btn--danger" onClick={() => setConfirmDelete(true)}>Delete product</button>
          ) : null}
        </aside>
      </div>

      <div className="product-editor__bar">
        <p>{ready.every((step) => step.done) ? 'Ready to save.' : 'Add a name, a category, and a main photo before saving.'}</p>
        <button type="submit" className="admin-btn" disabled={saving || !synced}>{saving ? 'Saving…' : 'Save product'}</button>
      </div>
      {confirmDelete ? (
        <ConfirmDialog
          title="Delete this product?"
          message={`${product.name} will be removed from the website and from the product list.`}
          image={product.image}
          busy={saving}
          onCancel={() => { if (!saving) setConfirmDelete(false) }}
          onConfirm={remove}
        />
      ) : null}
    </form>
  )
}
