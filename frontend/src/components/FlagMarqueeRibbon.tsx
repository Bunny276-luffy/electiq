import { Link } from 'react-router-dom'
import { ALL_COUNTRIES } from '../data/electoralData'
import { useI18n } from '../i18n/I18nContext'

/**
 * Single Larger, Ultra-Slow Moving Flags-Only Ribbon (135s linear infinite glide, pauses on hover).
 * Displays ONLY all 48 sovereign Asian flags + country names — ZERO second monument row.
 */
export function FlagMarqueeRibbon() {
  const { t, tCountry } = useI18n()
  const doubledFlags = [...ALL_COUNTRIES, ...ALL_COUNTRIES]

  return (
    <div
      className="single-flag-ribbon-wrap"
      data-single-flag-ribbon="true"
      aria-label={t('ribbon_aria')}
    >
      <div className="single-flag-ribbon-track">
        {doubledFlags.map((c, idx) => {
          const loc = tCountry(c)
          return (
            <Link
              key={`fl-${c.iso2}-${idx}`}
              to={`/country/${c.iso2}`}
              className="single-flag-chip"
              title={`${loc.name} (${c.native_name})`}
            >
              <img
                src={c.images.flag.url}
                alt=""
                className="single-flag-img"
                loading="eager"
                decoding="async"
              />
              <span className="single-flag-name">{loc.name}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
