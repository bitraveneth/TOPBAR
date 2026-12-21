/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { saveDocument, useDocument } from './cms/useDocument'
import { productCategories, productIsActive } from '../lib/productCategories'
import ConfirmDialog from './ConfirmDialog'

function FlavorChips({ flavors }) {
  const shown = flavors.slice(0, 5)
  const extra = flavors.length - shown.length
  if (!flavors.length) return <span className="flavor-chip flavor-chip--empty">No flavors yet</span>
  return (
    <>
      {shown.map((flavor) => (
        <span key={flavor.name} className="flavor-chip">
          <i style={{ background: flavor.hex || '#CCFF00' }} />
          {flavor.name}
        </span>
      ))}
      {extra > 0 ? <span className="flavor-chip">+{extra}</span> : null}
    </>
  )
}

export default function ProductsAdmin() {
  const { data, setData, error, synced } = useDocument('products')
  const items = data?.items || []
  const categories = productCategories(data)
  const [filter, setFilter] = useState('All')
  const [newCategory, setNewCategory] = useState('')
  const [categoryError, setCategoryError] = useState('')
  const [savingCategory, setSavingCategory] = useState(false)
  const [busySlug, setBusySlug] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [pendingActive, setPendingActive] = useState(null)
  const shown = filter === 'All' ? items : items.filter((product) => product.category === filter)

  async function addCategory(event) {
    event.preventDefault()
    const name = newCategory.trim()
    if (!name) return
    if (categories.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setCategoryError('That category is already in the list.')
      return
    }
    if (!synced) {
      setCategoryError('The catalog is still loading. Try again in a moment.')
      return
    }
    setSavingCategory(true)
    setCategoryError('')
    try {
      const saved = await saveDocument('products', { ...data, categories: [...categories, name] })
      setData(saved.data)
      setNewCategory('')
    } catch (err) {
      setCategoryError(err.message)
    } finally {
      setSavingCategory(false)
    }
  }

  async function saveItems(nextItems) {
    const saved = await saveDocument('products', { ...data, items: nextItems })
    setData(saved.data)
  }

  async function setActive() {
    const pending = pendingActive
    if (!pending) return
    if (!synced) {
      setActionError('The catalog is still loading. Try again in a moment.')
      return
    }
    setBusySlug(pending.product.slug)
    setActionError('')
    try {
      await saveItems(items.map((item) => (item.slug === pending.product.slug ? { ...item, active: pending.active } : item)))
      setPendingActive(null)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusySlug('')
    }
  }

  async function removeProduct() {
    const product = pendingDelete
    if (!product) return
    if (!synced) {
      setActionError('The catalog is still loading. Try again in a moment.')
      return
    }
    setBusySlug(product.slug)
    setActionError('')
    try {
      await saveItems(items.filter((item) => item.slug !== product.slug))
      setPendingDelete(null)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusySlug('')
    }
  }

  return (
    <div className="admin-page cms-stack">
      <header className="admin-page__head">
        <div>
          <h1>Products</h1>
          <p>Edit a product, deactivate it to hide it from the website, or delete it. Add a category here, then use it on a product.</p>
        </div>
        <Link className="admin-btn" to="/admin/products/new"><Plus size={15} /> New product</Link>
      </header>
      {error || actionError ? <p className="admin-error">{error || actionError}</p> : null}

      <section className="cms-card">
        <h2>Categories</h2>
        <div className="category-picks">
          <button type="button" className={`category-pick${filter === 'All' ? ' is-selected' : ''}`} onClick={() => setFilter('All')}>All</button>
          {categories.map((name) => (
            <button key={name} type="button" className={`category-pick${filter === name ? ' is-selected' : ''}`} onClick={() => setFilter(name)}>{name}</button>
          ))}
        </div>
        <form className="category-add" onSubmit={addCategory}>
          <input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="New category name" />
          <button type="submit" className="admin-btn" disabled={savingCategory || !synced}>{savingCategory ? 'Adding…' : 'Add category'}</button>
        </form>
        {categoryError ? <p className="admin-error">{categoryError}</p> : null}
      </section>

      <div className="product-list">
        {shown.map((product) => {
          const flavors = product.colorVariants || []
          const active = productIsActive(product)
          const busy = busySlug === product.slug
          return (
            <article key={product.slug} className={`product-row${active ? '' : ' is-inactive'}`}>
              {product.image ? <img src={product.image} alt="" /> : <span className="media-thumb media-thumb--empty">None</span>}
              <span className="product-row__copy">
                <strong>{product.name}</strong>
                <span>{active ? 'Active' : 'Inactive'} · {product.deviceName ? `${product.deviceName} · ` : ''}{product.category || 'Uncategorized'}{product.strength ? ` · ${product.strength}` : ''} · {flavors.length} flavor{flavors.length === 1 ? '' : 's'}</span>
                <span className="flavor-chips"><FlavorChips flavors={flavors} /></span>
              </span>
              <span className="product-row__actions">
                <Link className="product-row__edit" to={`/admin/products/${product.slug}`}>Edit</Link>
                <button type="button" className="admin-btn admin-btn--ghost" disabled={busy || !synced} onClick={() => setPendingActive({ product, active: !active })}>
                  {busy ? 'Saving…' : active ? 'Deactivate' : 'Activate'}
                </button>
                <button type="button" className="admin-btn admin-btn--danger" disabled={busy || !synced} onClick={() => setPendingDelete(product)}>Delete</button>
              </span>
            </article>
          )
        })}
      </div>
      {pendingDelete ? (
        <ConfirmDialog
          title="Delete this product?"
          message={`${pendingDelete.name} will be removed from the website and from this list.`}
          image={pendingDelete.image}
          busy={busySlug === pendingDelete.slug}
          onCancel={() => { if (!busySlug) setPendingDelete(null) }}
          onConfirm={removeProduct}
        />
      ) : null}
      {pendingActive ? (
        <ConfirmDialog
          title={pendingActive.active ? 'Activate this product?' : 'Deactivate this product?'}
          message={pendingActive.active
            ? `${pendingActive.product.name} will show on the website again.`
            : `${pendingActive.product.name} will be hidden from the website. You can activate it again later.`}
          image={pendingActive.product.image}
          confirmLabel={pendingActive.active ? 'Activate' : 'Deactivate'}
          busyLabel="Saving…"
          tone="accent"
          busy={busySlug === pendingActive.product.slug}
          onCancel={() => { if (!busySlug) setPendingActive(null) }}
          onConfirm={setActive}
        />
      ) : null}
    </div>
  )
}
