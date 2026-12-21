/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */

export function cleanFeatureTiles(list) {
  if (!Array.isArray(list)) return []
  return list
    .map((item) => ({
      title: String(item?.title || '').trim(),
      image: String(item?.image || '').trim(),
      alt: String(item?.alt || '').trim(),
      showTitle: item?.showTitle !== false,
      className: String(item?.className || '').trim(),
    }))
    .filter((item) => item.image)
}

export function productFeatureTiles(product, activeVariant) {
  const variantTiles = cleanFeatureTiles(activeVariant?.featureShowcase)
  if (variantTiles.length) return variantTiles
  return cleanFeatureTiles(product?.featureShowcase)
}

export function shouldShowProductFeatures(product, activeVariant) {
  if (!product || product.showFeatureShowcase === false) return false
  const tiles = productFeatureTiles(product, activeVariant)
  if (!tiles.length) return false
  if (product.showFeatureShowcase === true) return true
  return tiles.length > 0
}