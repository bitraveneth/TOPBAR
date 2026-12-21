/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { saveDocument, useDocument } from './cms/useDocument'
import { productCategories } from '../lib/productCategories'
import ConfirmDialog from './ConfirmDialog'

export default function CategoriesAdmin() {
  const { data, setData, error, synced } = useDocument('products')
  const items = data?.items || []
  const categories = productCategories(data)
  const [name, setName] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const pendingUsed = pendingDelete
    ? items.filter((product) => String(product.category || '').toLowerCase() === pendingDelete.toLowerCase()).length
    : 0

  async function addCategory(event) {
    event.preventDefault()
    const nextName = name.trim()
    if (!nextName) return
    if (categories.some((item) => item.toLowerCase() === nextName.toLowerCase())) {
      setFormError('That category is already in the list.')
      return
    }
    if (!synced) {
      setFormError('The catalog is still loading. Try again in a moment.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const saved = await saveDocument('products', { ...data, categories: [...categories, nextName] })
      setData(saved.data)
      setName('')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeCategory() {
    const category = pendingDelete
    if (!category) return
    if (pendingUsed) {
      setPendingDelete(null)
      return
    }
    if (!synced) {
      setFormError('The catalog is still loading. Try again in a moment.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const saved = await saveDocument('products', {
        ...data,
        categories: categories.filter((item) => item.toLowerCase() !== category.toLowerCase()),
      })
      setData(saved.data)
      setPendingDelete(null)
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-page cms-stack">
      <header className="admin-page__head">
        <div>
          <h1>Categories</h1>
          <p>Add a category here. It appears inside the Products menu and can be used on a product.</p>
        </div>
        <Link className="admin-btn admin-btn--ghost" to="/admin/menu">Open menu</Link>
      </header>
      {error || formError ? <p className="admin-error">{error || formError}</p> : null}

      <section className="cms-card">
        <h2>Add category</h2>
        <form className="category-add" onSubmit={addCategory}>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="New category name" />
          <button type="submit" className="admin-btn" disabled={saving || !synced}>{saving ? 'Saving…' : 'Add category'}</button>
        </form>
      </section>

      <div className="product-list">
        {categories.map((category) => {
          const count = items.filter((product) => String(product.category || '').toLowerCase() === category.toLowerCase()).length
          return (
            <article key={category} className="product-row category-row">
              <span className="product-row__copy">
                <strong>{category}</strong>
                <span>{count} product{count === 1 ? '' : 's'} · /products?cat={category}</span>
              </span>
              <span className="product-row__actions">
                <Link className="product-row__edit" to={`/products?cat=${encodeURIComponent(category)}`}>View</Link>
                <button type="button" className="admin-btn admin-btn--danger" disabled={saving || !synced} onClick={() => { setFormError(''); setPendingDelete(category) }}>Delete</button>
              </span>
            </article>
          )
        })}
      </div>
      {pendingDelete ? (
        <ConfirmDialog
          title={pendingUsed ? "Can't delete this category" : 'Delete this category?'}
          message={pendingUsed
            ? `${pendingDelete} is used by ${pendingUsed} product${pendingUsed === 1 ? '' : 's'}. Move those products first.`
            : `${pendingDelete} will be removed from the Products menu and from this list.`}
          confirmLabel={pendingUsed ? 'OK' : 'Delete'}
          busyLabel="Deleting…"
          tone={pendingUsed ? 'accent' : 'danger'}
          busy={saving}
          onCancel={() => { if (!saving) setPendingDelete(null) }}
          onConfirm={removeCategory}
        />
      ) : null}
    </div>
  )
}
