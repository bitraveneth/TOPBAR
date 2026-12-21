/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
export function productIsActive(product) {
  return product?.active !== false
}

export const REQUIRED_TOPBAR_SLUGS = ['topbar-8000-puffs', 'topbar-40000-puffs', 'topbar-50000-puffs', 'topbar-60000-puffs']

export function homepageShowcaseSlugs(home, items) {
  const seen = new Set()
  const list = []
  function add(slug) {
    const clean = String(slug || '').trim()
    if (!clean || seen.has(clean)) return
    seen.add(clean)
    list.push(clean)
  }
  for (const slug of home?.featuredProductSlugs || []) add(slug)
  for (const slug of REQUIRED_TOPBAR_SLUGS) add(slug)
  for (const product of items || []) {
    if (product?.featured && productIsActive(product)) add(product.slug)
  }
  return list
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
  const categoryLinks = publicCategories(doc).map((name) => ({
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
