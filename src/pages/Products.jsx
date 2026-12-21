/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductShowcase from '../components/sections/ProductShowcase'
import { useCms } from '../contexts/useCms'
import { homepageShowcaseSlugs, productIsActive, publicCategories, REQUIRED_TOPBAR_SLUGS } from '../lib/productCategories'

const SHOWCASE_ACCENT_BY_SLUG = {
  'topbar-8000-puffs': '#CCFF00',
  'topbar-40000-puffs': '#00C2FF',
  'topbar-50000-puffs': '#FF6B35',
  'topbar-60000-puffs': '#B48CFF',
}

function Products() {
  const { merged } = useCms()
  const home = merged.home || {}
  const [params, setParams] = useSearchParams()
  const activeCategory = params.get('cat') || ''
  const activeItems = useMemo(
    () => (merged.products?.items ?? []).filter(productIsActive),
    [merged.products?.items],
  )
  const categories = publicCategories({ categories: merged.products?.categories, items: activeItems })
  const featuredProductSlugs = useMemo(
    () => homepageShowcaseSlugs({ featuredProductSlugs: home.featuredProductSlugs }, merged.products?.items),
    [home.featuredProductSlugs, merged.products?.items],
  )

  const coreProducts = useMemo(
    () => {
      const productsList = activeItems.filter((product) => (
        !activeCategory || String(product.category || '').toLowerCase() === activeCategory.toLowerCase()
      ))
      const featured = featuredProductSlugs
        .map((slug) => productsList.find((product) => product.slug === slug))
        .filter(Boolean)
      const rest = productsList.filter((product) => !featuredProductSlugs.includes(product.slug))
      return [...featured, ...rest].map((product) => ({
        slug: product.slug,
        name: product.name,
        tagline: product.category,
        description: product.tagline,
        image: product.image,
        showcaseImagePosition: product.showcaseImagePosition,
        showcaseImageFit: product.showcaseImageFit || (REQUIRED_TOPBAR_SLUGS.includes(product.slug) ? 'cover' : 'contain'),
        showcaseAccentColor: SHOWCASE_ACCENT_BY_SLUG[product.slug],
        link: `/products/${product.slug}`,
      }))
    },
    [activeItems, featuredProductSlugs, activeCategory],
  )

  return (
    <>
    <div className="container product-category-bar">
      <button type="button" className={!activeCategory ? 'is-selected' : ''} onClick={() => setParams({})}>All</button>
      {categories.map((name) => (
        <button
          key={name}
          type="button"
          className={activeCategory === name ? 'is-selected' : ''}
          onClick={() => setParams({ cat: name })}
        >
          {name}
        </button>
      ))}
    </div>
    <ProductShowcase
      products={coreProducts}
      title={home.productShowcaseTitle || 'Our Products'}
      limit={coreProducts.length}
      className={`showcase-section--core showcase-section--products${coreProducts.length && coreProducts.every((product) => product.showcaseImageFit === 'contain') ? ' showcase-section--catalog' : ''}`}
      showViewAll={false}
    />
    </>
  )
}

export default Products
