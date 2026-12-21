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

function blankItem() {
  return { label: '', path: '/', source: '' }
}

export default function MenuAdmin() {
  const { data, setData, error, synced } = useDocument('navigation')
  const products = useDocument('products')
  const items = data?.primaryNav || []
  const categories = productCategories(products.data)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [savedNote, setSavedNote] = useState('')

  function updateItem(index, patch) {
    setSavedNote('')
    setData({
      ...data,
      primaryNav: items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    })
  }

  function moveItem(index, direction) {
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= items.length) return
    const next = [...items]
    const [moved] = next.splice(index, 1)
    next.splice(nextIndex, 0, moved)
    setSavedNote('')
    setData({ ...data, primaryNav: next })
  }

  async function save(event) {
    event.preventDefault()
    if (!synced) {
      setSaveError('The menu is still loading. Try again in a moment.')
      return
    }
    const primaryNav = items
      .map((item) => ({
        label: String(item.label || '').trim(),
        path: String(item.path || '').trim() || '/',
        ...(item.source === 'categories' ? { source: 'categories' } : {}),
        ...(item.source !== 'categories' && item.children ? { children: item.children } : {}),
      }))
      .filter((item) => item.label)
    if (!primaryNav.length) {
      setSaveError('Add at least one menu item.')
      return
    }
    setSaving(true)
    setSaveError('')
    try {
      const saved = await saveDocument('navigation', { ...data, primaryNav })
      setData(saved.data)
      setSavedNote('Menu saved. Refresh the website to see it.')
    } catch (err) {
      setSaveError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="admin-page cms-stack" onSubmit={save}>
      <header className="admin-page__head">
        <div>
          <h1>Menu</h1>
          <p>Edit the website menu. A Category item fills its submenu from the Categories page.</p>
        </div>
        <div className="admin-page__actions">
          <Link className="admin-btn admin-btn--ghost" to="/admin/categories">Categories</Link>
          <button type="submit" className="admin-btn" disabled={saving || !synced}>{saving ? 'Saving…' : 'Save menu'}</button>
        </div>
      </header>
      {error || saveError ? <p className="admin-error">{error || saveError}</p> : null}
      {savedNote ? <p className="admin-note">{savedNote}</p> : null}

      <section className="cms-card">
        <h2>Category submenu</h2>
        <p className="media-field__hint">These categories show under Category on the website. Add a new one on the Categories page.</p>
        <div className="category-picks">
          {categories.map((name) => <span key={name} className="category-pick">{name}</span>)}
        </div>
      </section>

      <div className="product-list">
        {items.map((item, index) => (
          <article key={`${item.label}-${index}`} className="cms-card menu-item">
            <div className="cms-grid">
              <label className="admin-field">
                <span>Menu name</span>
                <input value={item.label || ''} onChange={(event) => updateItem(index, { label: event.target.value })} />
              </label>
              <label className="admin-field">
                <span>Link</span>
                <input value={item.path || ''} onChange={(event) => updateItem(index, { path: event.target.value })} />
              </label>
            </div>
            <label className="admin-remember">
              <input
                type="checkbox"
                checked={item.source === 'categories'}
                onChange={(event) => updateItem(index, { source: event.target.checked ? 'categories' : '' })}
              />
              Use product categories as this item’s submenu
            </label>
            {item.source !== 'categories' && item.children ? (
              <p className="media-field__hint">This item keeps its current submenu links.</p>
            ) : null}
            <div className="product-row__actions">
              <button type="button" className="admin-btn admin-btn--ghost" disabled={index === 0} onClick={() => moveItem(index, -1)}>Up</button>
              <button type="button" className="admin-btn admin-btn--ghost" disabled={index === items.length - 1} onClick={() => moveItem(index, 1)}>Down</button>
              <button type="button" className="admin-btn admin-btn--danger" onClick={() => setData({ ...data, primaryNav: items.filter((_, itemIndex) => itemIndex !== index) })}>Remove</button>
            </div>
          </article>
        ))}
      </div>

      <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setData({ ...data, primaryNav: [...items, blankItem()] })}>Add menu item</button>
    </form>
  )
}
