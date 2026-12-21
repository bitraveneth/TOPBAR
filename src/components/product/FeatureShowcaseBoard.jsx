/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */

function tileClassName(item) {
  const extra = item.className || ''
  if (extra.includes('detail-feature-tile--smoke')) return extra
  return [extra, 'detail-feature-tile--contain'].filter(Boolean).join(' ')
}

export default function FeatureShowcaseBoard({
  title,
  showHeading = true,
  tiles = [],
  productName = 'Product',
  boardClassName = '',
}) {
  if (!tiles.length) return null

  const isSingle = tiles.length === 1
  const useMosaic = tiles.length > 5 || (tiles.length > 2 && tiles.every((item) => !item.className?.includes('smoke')))
  const boardClasses = [
    'detail-feature-board',
    'detail-feature-board--reveal',
    isSingle ? 'detail-feature-board--single' : '',
    useMosaic ? 'detail-feature-board--mosaic' : '',
    tiles.length <= 3 ? 'detail-feature-board--compact' : '',
    boardClassName,
  ].filter(Boolean).join(' ')

  return (
    <div className="detail-features">
      {showHeading && title ? <h2 className="detail-section-title">{title}</h2> : null}
      <div className={boardClasses}>
        {tiles.map((item, index) => {
          const showTileTitle = item.showTitle !== false && Boolean(item.title)
          const featureAlt = item.alt || (item.title ? String(item.title) : `${productName} feature image`)
          return (
            <article
              key={`${item.image}-${index}`}
              className={`detail-feature-tile ${tileClassName(item)}`.trim()}
            >
              <img src={item.image} alt={featureAlt} loading="lazy" decoding="async" />
              {showTileTitle ? (
                <div className="detail-feature-tile__overlay">
                  <h3>{item.title}</h3>
                </div>
              ) : null}
            </article>
          )
        })}
      </div>
    </div>
  )
}