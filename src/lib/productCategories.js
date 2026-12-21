/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
export function productIsActive(product) {
  return product?.active !== false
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
