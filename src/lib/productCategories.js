/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
export function productIsActive(product) {
  return product?.active !== false
}

export function publicCategories(doc) {
  const activeItems = (doc?.items || []).filter(productIsActive)
  return productCategories({ categories: doc?.categories, items: activeItems })
    .filter((name) => activeItems.some((product) => String(product.category || '').toLowerCase() === name.toLowerCase()))
}

export function categoryMenuItem(item, doc) {
  if (item?.path !== '/products' && item?.label !== 'Products') return item
  const existing = (item.children || [])
    .filter((section) => section.title !== 'Categories' && section.title !== 'Browse')
    .map((section) => ({
      ...section,
      links: (section.links || []).filter((link) => link.label !== 'All Products'),
    }))
    .filter((section) => section.links.length)
  const categoryLinks = productCategories(doc).map((name) => ({
    label: name,
    path: `/products?cat=${encodeURIComponent(name)}`,
  }))
  return {
    ...item,
    children: [
      ...(categoryLinks.length ? [{ title: '', links: categoryLinks }] : []),
      ...existing,
    ],
  }
}

export function productCategories(doc) {
  const named = Array.isArray(doc?.categories) ? doc.categories : []
  const fromItems = (doc?.items || []).map((item) => item?.category).filter(Boolean)
  const seen = new Set()
  const list = []
  for (const name of [...named, ...fromItems]) {
    const clean = String(name || '').trim()
    if (!clean || seen.has(clean.toLowerCase())) continue
    seen.add(clean.toLowerCase())
    list.push(clean)
  }
  return list
}
