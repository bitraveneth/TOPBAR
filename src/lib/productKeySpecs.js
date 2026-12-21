/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { cleanFeatureTiles } from './productFeatureShowcase'

export function keySpecShowcaseTiles(product, activeVariant) {
  const variantTiles = cleanFeatureTiles(activeVariant?.keySpecShowcase)
  if (variantTiles.length) return variantTiles

  const productTiles = cleanFeatureTiles(product?.keySpecShowcase)
  if (productTiles.length) return productTiles

  const legacyTiles = cleanFeatureTiles(product?.featureShowcase)
  if (legacyTiles.length) return legacyTiles

  if (product?.keySpecHeroImage) {
    return [{
      title: '',
      image: String(product.keySpecHeroImage),
      showTitle: false,
    }]
  }

  return []
}