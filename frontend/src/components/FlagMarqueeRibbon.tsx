import { Link } from 'react-router-dom'
import { ALL_COUNTRIES } from '../data/electoralData'

interface FlagMarqueeRibbonProps {
  compact?: boolean
}

/**
 * Dual-Row Opposite-Direction Infinite Moving Flag & National Specialty Ribbon.
 * Row 1 glides left with sovereign flags + codes; Row 2 glides right with curated
 * national specialty photography (power fauna, world wonders & natural marvels).
 */
export function FlagMarqueeRibbon({ compact = false }: FlagMarqueeRibbonProps) {
  const doubledFlags = [...ALL_COUNTRIES, ...ALL_COUNTRIES]
  const specList = ALL_COUNTRIES.filter((c) => Boolean(c.specialty?.photo_url || c.images.wildlife?.url))
  const doubledSpecs = specList.length > 0 ? [...specList, ...specList] : []

  return (
    <div
      className={`dual-ribbon ${compact ? 'is-compact' : ''}`}
      aria-label="Dual continuous strips of all 48 Asian flags and national specialties"
    >
      <div className="flag-ribbon">
        <div className="flag-ribbon-track">
          {doubledFlags.map((c, idx) => (
            <Link
              key={`fl-${c.iso2}-${idx}`}
              to={`/country/${c.iso2}`}
              className="flag-ribbon-chip"
              title={`${c.name} (${c.native_name})`}
            >
              <img
                src={c.images.flag.url}
                alt=""
                style={{ width: 20, height: 13, objectFit: 'cover', borderRadius: 2 }}
                loading="eager"
                decoding="async"
              />
              <span>{c.iso2}</span>
              {!compact && <span style={{ opacity: 0.65 }}>{c.name}</span>}
            </Link>
          ))}
        </div>
      </div>

      {!compact && doubledSpecs.length > 0 && (
        <div className="flag-ribbon fauna-ribbon">
          <div className="flag-ribbon-track is-reverse">
            {doubledSpecs.map((c, idx) => {
              const sp = c.specialty
              const imgUrl = sp?.photo_url ?? c.images.wildlife?.url ?? c.images.landmark.url
              const label = sp?.title ?? c.images.wildlife?.animal_name ?? c.name
              return (
                <Link
                  key={`sp-${c.iso2}-${idx}`}
                  to={`/country/${c.iso2}`}
                  className="flag-ribbon-chip fauna-chip"
                  title={`${c.name} — ${label}`}
                >
                  <img
                    src={imgUrl}
                    alt=""
                    className="fauna-ribbon-thumb"
                    loading="lazy"
                    decoding="async"
                  />
                  <span>{label}</span>
                  <span style={{ color: 'var(--atlas-gold)', fontWeight: 700 }}>{c.iso2}</span>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
