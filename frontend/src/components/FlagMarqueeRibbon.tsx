import { Link } from 'react-router-dom'
import { ALL_COUNTRIES } from '../data/electoralData'
import { useI18n } from '../i18n/I18nContext'

interface FlagMarqueeRibbonProps {
  compact?: boolean
}

/**
 * Dual-Row Opposite-Direction Infinite Moving Flag & Cultural Monument Ribbon.
 * Row 1 glides left with all 48 sovereign flags + codes; Row 2 glides right with
 * curated architectural monuments, palaces, temples, mosques & heritage places.
 */
export function FlagMarqueeRibbon({ compact = false }: FlagMarqueeRibbonProps) {
  const { t, tCountry } = useI18n()
  const doubledFlags = [...ALL_COUNTRIES, ...ALL_COUNTRIES]
  const heritageList = ALL_COUNTRIES.filter((c) => Boolean(c.specialty?.photo_url))
  const doubledHeritage = heritageList.length > 0 ? [...heritageList, ...heritageList] : []

  return (
    <div
      className={`dual-ribbon ${compact ? 'is-compact' : ''}`}
      aria-label={t('ribbon_aria')}
    >
      <div className="flag-ribbon">
        <div className="flag-ribbon-track">
          {doubledFlags.map((c, idx) => {
            const loc = tCountry(c)
            return (
              <Link
                key={`fl-${c.iso2}-${idx}`}
                to={`/country/${c.iso2}`}
                className="flag-ribbon-chip"
                title={`${loc.name} (${c.native_name})`}
              >
                <img
                  src={c.images.flag.url}
                  alt=""
                  style={{ width: 20, height: 13, objectFit: 'cover', borderRadius: 2 }}
                  loading="eager"
                  decoding="async"
                />
                <span>{c.iso2}</span>
                {!compact && <span style={{ opacity: 0.65 }}>{loc.name}</span>}
              </Link>
            )
          })}
        </div>
      </div>

      {!compact && doubledHeritage.length > 0 && (
        <div className="flag-ribbon heritage-ribbon">
          <div className="flag-ribbon-track is-reverse">
            {doubledHeritage.map((c, idx) => {
              const sp = c.specialty!
              return (
                <Link
                  key={`sp-${c.iso2}-${idx}`}
                  to={`/country/${c.iso2}`}
                  className="flag-ribbon-chip heritage-chip"
                  title={`${c.name} — ${sp.title}`}
                >
                  <img
                    src={sp.photo_url}
                    alt=""
                    className="heritage-ribbon-thumb"
                    loading="lazy"
                    decoding="async"
                  />
                  <span>{sp.title}</span>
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
