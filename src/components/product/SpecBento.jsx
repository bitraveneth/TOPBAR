/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { Battery, Cable, Droplets, Gauge, Sparkles, Wind } from 'lucide-react'

function SpecIcon({ name }) {
  if (name === 'puffs') return <Sparkles size={20} />
  if (name === 'port') return <Cable size={20} />
  if (name === 'battery') return <Battery size={20} />
  if (name === 'display') return <Gauge size={20} />
  if (name === 'coil') return <Droplets size={20} />
  if (name === 'airflow') return <Wind size={20} />
  return <Sparkles size={20} />
}

export default function SpecBento({
  title,
  showHeading = true,
  heroImage,
  heroAlt = '',
  heroClassName = '',
  cards = [],
}) {
  if (!heroImage && !cards.length) return null

  return (
    <>
      {showHeading && title ? <h1 className="detail-spec-bento__title">{title}</h1> : null}
      <div className="detail-spec-bento">
        <div className="detail-spec-bento__grid">
          {heroImage ? (
            <article className={`detail-spec-bento__hero detail-spec-bento__hero--fit ${heroClassName}`.trim()}>
              <img src={heroImage} alt={heroAlt} loading="lazy" decoding="async" />
            </article>
          ) : null}
          {cards.length ? (
            <div className={`detail-spec-bento__cards${heroImage ? '' : ' detail-spec-bento__cards--full'}`}>
              {cards.map((item, idx) => (
                <article
                  key={`${item.label || item.title || item.image || idx}-${idx}`}
                  className={`detail-spec-bento__card ${idx < 2 ? 'detail-spec-bento__card--wide' : 'detail-spec-bento__card--mini'}${item.image ? ' detail-spec-bento__card--photo' : ''}`}
                >
                  {item.image ? (
                    <img src={item.image} alt={item.title || item.label || ''} loading="lazy" decoding="async" />
                  ) : (
                    <div className="detail-spec-bento__icon" aria-hidden>
                      <SpecIcon name={item.icon} />
                    </div>
                  )}
                  {item.label ? <p className="detail-spec-bento__label">{item.label}</p> : null}
                  {item.value || item.title ? <h4 className="detail-spec-bento__value">{item.value || item.title}</h4> : null}
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}