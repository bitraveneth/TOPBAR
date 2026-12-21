/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useCms } from '../contexts/useCms'
import { getProductShareUrl } from '../lib/brandFilmShare'
import { productDetailImageProps } from '../lib/responsiveImage'
import { productIsActive } from '../lib/productCategories'
import { productFeatureTiles, shouldShowProductFeatures } from '../lib/productFeatureShowcase'
import { categoryExploreItems } from '../lib/productExplore'
import { featureBentoCards, genericKeySpecCards, seriesKeySpecCards, seriesKeySpecHero } from '../lib/productKeySpecs'
import { clearProductImagePreload, preloadProductImage } from '../lib/productImagePreload'
import ShareMenu from '../components/shared/ShareMenu'
import SpecBento from '../components/product/SpecBento'

function DetailCoverflow({ items }) {
  const [coverflowIndex, setCoverflowIndex] = useState(0)
  const [isCoverflowHovered, setIsCoverflowHovered] = useState(false)

  useEffect(() => {
    if (items.length <= 1) return undefined
    if (isCoverflowHovered) return undefined
    const timer = window.setInterval(() => {
      setCoverflowIndex((prev) => (prev + 1) % items.length)
    }, 3800)
    return () => window.clearInterval(timer)
  }, [isCoverflowHovered, items.length])

  return (
    <div
      className="detail-coverflow"
      aria-label="Explore more flavours"
      onMouseEnter={() => setIsCoverflowHovered(true)}
      onMouseLeave={() => setIsCoverflowHovered(false)}
    >
      <button
        type="button"
        className="detail-coverflow__nav detail-coverflow__nav--prev"
        onClick={() => setCoverflowIndex((prev) => (prev - 1 + items.length) % items.length)}
        aria-label="Previous flavour"
      >
        ‹
      </button>
      <div className="detail-coverflow__stage">
        {items.map((item, idx) => {
          const total = items.length
          const rawOffset = idx - coverflowIndex
          const circularOffset =
            Math.abs(rawOffset) > total / 2
              ? rawOffset > 0
                ? rawOffset - total
                : rawOffset + total
              : rawOffset
          const absOffset = Math.abs(circularOffset)
          const isActive = circularOffset === 0
          if (absOffset > 2) return null

          return (
            <Link
              key={item.id}
              to={`/products/${item.slug}`}
              className={`detail-coverflow__item ${isActive ? 'is-active' : ''}`}
              style={{
                '--offset': circularOffset,
                '--abs-offset': absOffset,
                '--flavour-color': item.accentColor || '#CCFF00',
              }}
            >
              <article className="product-card detail-related-card">
                <div className="product-card__image detail-related-card__image">
                  <img src={item.image} alt={item.title} loading="lazy" decoding="async" />
                </div>
                <div className="product-card__body detail-related-card__body">
                  <p className="product-card__category detail-related-card__category">{item.subtitle}</p>
                  <h3 className="product-card__name detail-related-card__name">{item.title}</h3>
                </div>
              </article>
            </Link>
          )
        })}
      </div>
      <button
        type="button"
        className="detail-coverflow__nav detail-coverflow__nav--next"
        onClick={() => setCoverflowIndex((prev) => (prev + 1) % items.length)}
        aria-label="Next flavour"
      >
        ›
      </button>
    </div>
  )
}

function ProductDetail() {
  const { merged } = useCms()
  const catalog = (merged.products?.items ?? []).filter(productIsActive)
  const slugAliasMap = merged.products?.slugAliases ?? {}
  const { slug } = useParams()
  const resolvedSlug = slugAliasMap[slug] || slug
  const product = catalog.find((p) => p.slug === resolvedSlug)

  const colorVariants = useMemo(() => {
    if (!product) return []
    if (Array.isArray(product.colorVariants) && product.colorVariants.length > 0) {
      return product.colorVariants
    }
    return [{ name: 'Default', hex: '#CCFF00', image: product.image }]
  }, [product])

  const [colorSelection, setColorSelection] = useState({ slug: '', name: '' })
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches
  )
  const multiFlavour = colorVariants.length > 1
  const flavourCollapsible = multiFlavour && !isDesktop
  const [flavourOpen, setFlavourOpen] = useState(false)
  const activeColorName =
    colorSelection.slug === resolvedSlug && colorVariants.some((variant) => variant.name === colorSelection.name)
      ? colorSelection.name
      : colorVariants[0]?.name
  const setActiveColorName = (name) => setColorSelection({ slug: resolvedSlug, name })

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const onChange = () => setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const activeVariant = colorVariants.find((variant) => variant.name === activeColorName) || colorVariants[0]
  const activeImage = activeVariant?.image || product?.image
  const detailImage = productDetailImageProps(activeImage)

  useEffect(() => {
    if (!product || !activeImage) return undefined
    preloadProductImage(resolvedSlug, activeImage)
    return () => clearProductImagePreload(resolvedSlug)
  }, [product, resolvedSlug, activeImage])

  const productShareUrl = useMemo(() => {
    if (!product) return ''
    const flavor =
      multiFlavour && activeVariant?.name && activeVariant.name !== 'Default'
        ? activeVariant.name
        : undefined
    return getProductShareUrl(resolvedSlug, { flavor })
  }, [product, resolvedSlug, multiFlavour, activeVariant])

  const productShareText = useMemo(() => {
    if (!product) return ''
    const flavorLine =
      multiFlavour && activeVariant?.name && activeVariant.name !== 'Default'
        ? ` — ${activeVariant.name} flavour`
        : ''
    const tagline = product.tagline ? `. ${product.tagline}` : ''
    return `Check out ${product.name}${flavorLine} on TOPBAR${tagline}`
  }, [product, multiFlavour, activeVariant])

  const featureShowcaseTiles = useMemo(
    () => (product ? productFeatureTiles(product, activeVariant) : []),
    [product, activeVariant],
  )
  const showFeatureSection = useMemo(
    () => shouldShowProductFeatures(product, activeVariant),
    [product, activeVariant],
  )
  const showProductFeaturesHeading = product && product.showProductFeaturesHeading !== false
  const isTopbar40000 = product?.slug === 'topbar-40000-puffs'
  const isTopbar8000 = product?.slug === 'topbar-8000-puffs'
  const isTopbar50000 = product?.slug === 'topbar-50000-puffs'
  const isTopbar60000 = product?.slug === 'topbar-60000-puffs'
  const isTopbarSeries = isTopbar40000 || isTopbar8000 || isTopbar50000 || isTopbar60000
  const seriesPuffCount = isTopbar40000
    ? '40000'
    : isTopbar8000
      ? '8000'
      : isTopbar50000
        ? '50000'
        : isTopbar60000
          ? '60000'
          : ''
  const seriesSpecsTitle = `TOPBAR ${seriesPuffCount} Key Specs`
  const relatedCarouselItems = useMemo(() => {
    const catalog = (merged.products?.items ?? []).filter(productIsActive)
    return product ? categoryExploreItems(catalog, product) : []
  }, [merged.products?.items, product])

  const keySpecCards = isTopbarSeries
    ? seriesKeySpecCards(product?.slug)
    : genericKeySpecCards(product?.specs)
  const keySpecsHeroImage = isTopbarSeries
    ? seriesKeySpecHero(product?.slug, product?.keySpecHeroImage || product?.image || activeImage)
    : (product?.keySpecHeroImage || product?.image || activeImage)
  const showKeySpecsSection = isTopbarSeries || (
    product?.showKeySpecs === true && (keySpecCards.length > 0 || Boolean(keySpecsHeroImage))
  )
  const keySpecsTitle = isTopbarSeries
    ? seriesSpecsTitle
    : `${product?.deviceName || product?.name || 'Product'} Key Specs`
  const featureHeroImage = featureShowcaseTiles[0]?.image || product?.image || activeImage
  const featureCards = featureBentoCards(featureShowcaseTiles)

  if (!product) {
    return (
      <div className="container section" style={{ textAlign: 'center', padding: '6rem 0' }}>
        <h1>Product Not Found</h1>
        <p style={{ marginBottom: '1.5rem' }}>The product you're looking for doesn't exist in our catalog.</p>
        <Link to="/products" className="btn-primary">Browse Products</Link>
      </div>
    )
  }

  return (
    <section className="section product-detail-page">
      <div className="container">
        <div className="detail-layout detail-layout--hero">
          <div className="detail-image detail-image--large detail-image--shareable">
            <img
              src={detailImage.src || activeImage}
              srcSet={detailImage.srcSet}
              sizes={detailImage.sizes}
              alt={`${product.name} ${activeVariant?.name || ''}`}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
            <div className="detail-image__hover" aria-hidden="true" />
            <div className="detail-image__share">
              <ShareMenu
                title={
                  activeVariant?.name && activeVariant.name !== 'Default'
                    ? `${product.name} — ${activeVariant.name}`
                    : product.name
                }
                shareText={productShareText}
                shareUrl={productShareUrl}
                sheetLabel="Share this product"
                placement="inline"
                triggerLabel="Share"
              />
            </div>
          </div>
          <div className="detail-info">
            <h1>{product.name}</h1>
            {product.deviceName || product.strength ? (
              <p className="product-card__category">{[product.deviceName, product.category, product.strength].filter(Boolean).join(' · ')}</p>
            ) : null}
            <p>{product.description}</p>
            {product.video ? (
              <video className="detail-product-video" controls playsInline preload="metadata" src={product.video} />
            ) : null}

            {!flavourCollapsible && <h3 className="detail-flavour-heading">Choose Flavour</h3>}
            <div
              key={`flavour-picker-${resolvedSlug}`}
              className={`detail-color-picker${flavourCollapsible ? ' detail-color-picker--collapsible' : ' detail-color-picker--desktop'}${flavourCollapsible && flavourOpen ? ' is-flavour-open' : ''}${flavourCollapsible && !flavourOpen ? ' is-flavour-closed' : ''}`}
              aria-label="Choose product flavour"
            >
              {flavourCollapsible ? (
                <>
                  <button
                    type="button"
                    className="detail-color-picker__toggle"
                    onClick={() => setFlavourOpen((o) => !o)}
                    aria-expanded={flavourOpen}
                    aria-controls="flavour-panel"
                    id="flavour-toggle"
                  >
                    <span className="detail-color-picker__toggle-thumb" aria-hidden>
                      <img
                        src={activeImage}
                        alt=""
                        className="detail-color-picker__toggle-thumb-img"
                        width={44}
                        height={44}
                        decoding="async"
                      />
                    </span>
                    <span className="detail-color-picker__title" id="flavour-title">
                      Choose Flavour
                    </span>
                    <span className="detail-color-picker__summary">{activeVariant?.name}</span>
                    <ChevronDown className="detail-color-picker__chev" size={20} strokeWidth={2.25} aria-hidden />
                  </button>
                  <div
                    id="flavour-panel"
                    className="detail-color-picker__panel"
                    role="group"
                    aria-labelledby="flavour-title"
                    aria-hidden={!flavourOpen ? true : undefined}
                    inert={!flavourOpen}
                  >
                    <div className="detail-color-picker__panel-inner">
                      <div className="detail-flavour-preview" aria-live="polite" aria-atomic="true">
                        <img
                          src={activeImage}
                          alt={activeVariant?.name ? `${product.name}, ${activeVariant.name}` : product.name}
                          className="detail-flavour-preview__img"
                          loading="eager"
                          decoding="async"
                        />
                        <p className="detail-flavour-preview__caption">{activeVariant?.name}</p>
                      </div>
                      <div className="detail-color-picker__options-scroller">
                        <div className="detail-color-picker__options">
                          {colorVariants.map((variant) => (
                            <button
                              key={variant.name}
                              type="button"
                              className={`detail-flavour-chip ${activeColorName === variant.name ? 'is-active' : ''}`}
                              style={{ '--variant-color': variant.hex }}
                              onClick={() => setActiveColorName(variant.name)}
                              aria-label={variant.name}
                              title={variant.name}
                            >
                              <span className="detail-flavour-chip__dot" />
                              <span className="detail-flavour-chip__name">{variant.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      {flavourOpen && (
                        <p className="detail-color-picker__label">Selected: {activeVariant?.name}</p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="detail-color-picker__options">
                    {colorVariants.map((variant) => (
                      <button
                        key={variant.name}
                        type="button"
                        className={`detail-flavour-chip ${activeColorName === variant.name ? 'is-active' : ''}`}
                        style={{ '--variant-color': variant.hex }}
                        onClick={() => setActiveColorName(variant.name)}
                        aria-label={variant.name}
                        title={variant.name}
                      >
                        <span className="detail-flavour-chip__dot" />
                        <span className="detail-flavour-chip__name">{variant.name}</span>
                      </button>
                    ))}
                  </div>
                  <p className="detail-color-picker__label">Selected: {activeVariant?.name}</p>
                </>
              )}
            </div>

          </div>
        </div>

        {!isTopbarSeries && showFeatureSection ? (
          <SpecBento
            title="Product Features"
            showHeading={showProductFeaturesHeading}
            heroImage={featureHeroImage}
            heroAlt={`${product.name} features`}
            cards={featureCards}
          />
        ) : null}

        {showKeySpecsSection ? (
          <SpecBento
            title={keySpecsTitle}
            showHeading={product.showKeySpecHeading !== false}
            heroImage={keySpecsHeroImage}
            heroAlt={`${product.name} product and package`}
            heroClassName={`${isTopbar40000 ? 'detail-spec-bento__hero--40000' : ''}${isTopbar8000 ? ' detail-spec-bento__hero--8000' : ''}`.trim()}
            cards={keySpecCards}
          />
        ) : null}

        {relatedCarouselItems.length > 0 && (
          <div className="detail-related">
            <h1 className="detail-related__title">Explore More Products</h1>
            <DetailCoverflow key={`${resolvedSlug}-${product.category}`} items={relatedCarouselItems} />
          </div>
        )}
      </div>
    </section>
  )
}

export default ProductDetail
