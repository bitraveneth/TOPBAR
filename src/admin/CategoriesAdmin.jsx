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

export default function CategoriesAdmin() {
  const { data, setData, error, synced } = useDocument('products')
  const items = data?.items || []
  const categories = productCategories(data)
  const [name, setName] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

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

  async function removeCategory(category) {
    const used = items.filter((product) => String(product.category || '').toLowerCase() === category.toLowerCase())
    if (used.length) {
      setFormError(`${category} is used by ${used.length} product${used.length === 1 ? '' : 's'}. Move those products first.`)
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
          <p>Add a category here. It appears in the website Category menu and can be used on a product.</p>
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
                <button type="button" className="admin-btn admin-btn--danger" disabled={saving || !synced} onClick={() => removeCategory(category)}>Delete</button>
              </span>
            </article>
          )
        })}
      </div>
    </div>
  )
}
