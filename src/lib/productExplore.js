/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */

export function categoryExploreItems(catalog, product) {
  if (!product) return []
  const category = String(product.category || '').toLowerCase()
  const inCategory = catalog.filter(
    (item) => String(item.category || '').toLowerCase() === category,
  )

  return inCategory.flatMap((item) => {
    const variants = (item.colorVariants || []).filter((variant) => variant?.name)
    if (variants.length > 0) {
      return variants.map((variant) => ({
        id: `${item.slug}-${variant.name}`,
        slug: item.slug,
        image: variant.image || item.image,
        title: variant.name,
        subtitle: item.name,
        accentColor: variant.hex || '#CCFF00',
        isNew: item.isNew,
      }))
    }
    return [{
      id: item.slug,
      slug: item.slug,
      image: item.image,
      title: item.name,
      subtitle: item.category,
      accentColor: '#CCFF00',
      isNew: item.isNew,
    }]
  })
}