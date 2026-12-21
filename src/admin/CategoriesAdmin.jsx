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
  const [editingCategory, setEditingCategory] = useState('')
  const [editName, setEditName] = useState('')
  const pendingUsed = pendingDelete
    ? items.filter((product) => String(product.category || '').toLowerCase() === pendingDelete.toLowerCase()).length
    : 0

  function startEdit(category) {
    setFormError('')
    setPendingDelete(null)
    setEditingCategory(category)
    setEditName(category)
  }

  function cancelEdit() {
    if (saving) return
    setEditingCategory('')
    setEditName('')
  }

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

  async function saveEdit(event) {
    event.preventDefault()
    const original = editingCategory
    const nextName = editName.trim()
    if (!original) return
    if (!nextName) {
      setFormError('Enter a category name.')
      return
    }
    if (original.toLowerCase() === nextName.toLowerCase()) {
      cancelEdit()
      return
    }
    if (categories.some((item) => item.toLowerCase() === nextName.toLowerCase())) {
      setFormError('That category is already in the list.')
      return
    }
    if (!synced) {
      setFormError('The catalog is still loading. Try again in a moment.')
      return
    }
    const named = Array.isArray(data.categories) ? data.categories : []
    const nextNamed = named.map((item) => (String(item).toLowerCase() === original.toLowerCase() ? nextName : item))
    const nextItems = items.map((product) => (
      String(product.category || '').toLowerCase() === original.toLowerCase()
        ? { ...product, category: nextName }
        : product
    ))
    const used = items.some((product) => String(product.category || '').toLowerCase() === original.toLowerCase())
    const nextCategories = [...nextNamed]
    if (used && !nextCategories.some((item) => String(item).toLowerCase() === nextName.toLowerCase())) {
      nextCategories.push(nextName)
    }
    const seen = new Set()
    const cleanedCategories = nextCategories.reduce((list, item) => {
      const clean = String(item || '').trim()
      if (!clean || seen.has(clean.toLowerCase())) return list
      seen.add(clean.toLowerCase())
      list.push(clean)
      return list
    }, [])
    setSaving(true)
    setFormError('')
    try {
      const saved = await saveDocument('products', {
        ...data,
        categories: cleanedCategories,
        items: nextItems,
      })
      setData(saved.data)
      cancelEdit()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeCategory() {
    const category = pendingDelete
    if (!category) return
    if (!synced) {
      setFormError('The catalog is still loading. Try again in a moment.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      const saved = await saveDocument('products', {
        ...data,
        categories: (Array.isArray(data.categories) ? data.categories : categories)
          .filter((item) => String(item).toLowerCase() !== category.toLowerCase()),
        items: items.map((product) => (
          String(product.category || '').toLowerCase() === category.toLowerCase()
            ? { ...product, category: '' }
            : product
        )),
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
          <p>Add a name here. It appears inside the Products menu. To also show a product on the homepage Our Products section, open the product and tick Show in Our Products.</p>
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
          const isEditing = editingCategory === category
          return (
            <article key={category} className={`product-row category-row${isEditing ? ' category-row--editing' : ''}`}>
              {isEditing ? (
                <form className="category-edit" onSubmit={saveEdit}>
                  <span className="product-row__copy">
                    <input
                      className="category-inline-input"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      aria-label="Category name"
                      autoFocus
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                          event.preventDefault()
                          cancelEdit()
                        }
                      }}
                    />
                    <span>{count} product{count === 1 ? '' : 's'} · /products?cat={encodeURIComponent(editName.trim() || category)}</span>
                  </span>
                  <span className="product-row__actions category-edit__actions">
                    <button type="button" className="category-mini-btn" disabled={saving} onClick={cancelEdit}>Cancel</button>
                    <button type="submit" className="category-mini-btn category-mini-btn--save" disabled={saving || !synced}>{saving ? 'Saving…' : 'Save'}</button>
                  </span>
                </form>
              ) : (
                <>
                  <span className="product-row__copy">
                    <strong>{category}</strong>
                    <span>{count} product{count === 1 ? '' : 's'} · /products?cat={category}</span>
                  </span>
                  <span className="product-row__actions">
                    <button type="button" className="product-row__edit" disabled={saving || !synced || Boolean(editingCategory)} onClick={() => startEdit(category)}>Edit</button>
                    <Link className="admin-btn admin-btn--ghost" to={`/products?cat=${encodeURIComponent(category)}`}>View</Link>
                    <button type="button" className="admin-btn admin-btn--danger" disabled={saving || !synced || Boolean(editingCategory)} onClick={() => { setFormError(''); cancelEdit(); setPendingDelete(category) }}>Delete</button>
                  </span>
                </>
              )}
            </article>
          )
        })}
      </div>
      {pendingDelete ? (
        <ConfirmDialog
          title="Delete this category?"
          message={pendingUsed
            ? `${pendingDelete} will be removed from the Products menu. ${pendingUsed} product${pendingUsed === 1 ? '' : 's'} will stay, without this category.`
            : `${pendingDelete} will be removed from the Products menu and from this list.`}
          confirmLabel="Delete"
          busyLabel="Deleting…"
          busy={saving}
          onCancel={() => { if (!saving) setPendingDelete(null) }}
          onConfirm={removeCategory}
        />
      ) : null}
    </div>
  )
}
