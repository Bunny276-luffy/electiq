import { Link } from 'react-router-dom'
import { ALL_COUNTRIES } from '../data/electoralData'

interface FlagMarqueeRibbonProps {
  compact?: boolean
}

/**
 * Dual-Row Opposite-Direction Infinite Moving Flag & National-Animal Preview Ribbon.
 * Row 1 glides left with sovereign flags + codes; Row 2 glides right with real verified
 * Wikimedia Commons wildlife thumbnails and species names!
 */
export function FlagMarqueeRibbon({ compact = false }: FlagMarqueeRibbonProps) {
  const doubledFlags = [...ALL_COUNTRIES, ...ALL_COUNTRIES]
  const faunaList = ALL_COUNTRIES.filter((c) => Boolean(c.images.wildlife?.url))
  const doubledFauna = faunaList.length > 0 ? [...faunaList, ...faunaList] : []

  return (
    <div
      className={`dual-ribbon ${compact ? 'is-compact' : ''}`}
      aria-label="Dual continuous strips of all 48 Asian flags and national wildlife"
    >
      {/* Row 1: Flags moving left */}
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

      {/* Row 2: National Animals moving opposite direction */}
      {!compact && doubledFauna.length > 0 && (
        <div className="flag-ribbon fauna-ribbon">
          <div className="flag-ribbon-track is-reverse">
            {doubledFauna.map((c, idx) => (
              <Link
                key={`fa-${c.iso2}-${idx}`}
                to={`/country/${c.iso2}`}
                className="flag-ribbon-chip fauna-chip"
                title={`${c.name} — ${c.images.wildlife!.animal_name}`}
              >
                <img
                  src={c.images.wildlife!.url}
                  alt=""
                  className="fauna-ribbon-thumb"
                  loading="lazy"
                  decoding="async"
                />
                <span>{c.images.wildlife!.animal_name}</span>
                <span style={{ color: 'var(--atlas-gold)', fontWeight: 700 }}>{c.iso2}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
