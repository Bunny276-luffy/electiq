import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { formatPrimarySeats } from '../data/electoralData'
import { getModelColor } from '../data/asiaGeoData'
import { useTheme } from '../context/ThemeContext'
import { useI18n } from '../i18n/I18nContext'
import type { CountryRecord } from '../types/electiq'

interface CountryCardProps {
  country: CountryRecord
}

/**
 * Clean Obsidian Sovereign Nation Card:
 * ZERO empty window/swatch boxes, ZERO linear/crosshatch stripes.
 * Shows ONLY the flag, country name, 4-color Election Commission dot, heritage title, and subtle photo glow on hover.
 */
export function CountryCard({ country }: CountryCardProps) {
  const { mode } = useTheme()
  const { tCountry, formatModel, formatSubregion } = useI18n()
  const loc = tCountry(country)
  const color = getModelColor(country.emb.emb_model, mode)
  const heritage = country.specialty

  return (
    <Link to={`/country/${country.iso2}`} className="country-tile country-tile-vivid">
      {/* Subtle architectural photo glow on hover */}
      <div className="country-tile-media" aria-hidden="true">
        <img
          src={country.images.landmark.url}
          alt=""
          className="tile-bg-landmark"
          loading="lazy"
        />
        <div className="tile-bg-scrim" />
      </div>

      <div className="country-tile-content">
        <div className="country-tile-top">
          <motion.img
            layoutId={`country-hero-flag-${country.iso2}`}
            src={country.images.flag.url}
            alt={`${loc.name} flag`}
            className="country-flag-img"
            loading="lazy"
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          />
          <span className="model-dot-pill" style={{ color }}>
            <span className="legend-dot" style={{ width: 7, height: 7, background: color }} />
            {formatModel(country.emb.emb_model, true)}
          </span>
        </div>

        <div>
          <div className="country-tile-name">{loc.name}</div>
          <div className="country-tile-native">{country.native_name}</div>
        </div>

        <div className="country-tile-emb">
          {loc.emb_name}
          {heritage?.title && (
            <div style={{ fontSize: '0.75rem', marginTop: 4, color: mode === 'dark' ? 'var(--atlas-gold)' : '#7E5A1B', fontWeight: 500 }}>
              {heritage.title}
            </div>
          )}
        </div>

        <div className="country-tile-footer">
          <span className="tabular-nums">
            {formatSubregion(country.subregion)} · {formatPrimarySeats(country)}
          </span>
          <ArrowUpRight size={14} aria-hidden="true" style={{ opacity: 0.78 }} />
        </div>
      </div>
    </Link>
  )
}
