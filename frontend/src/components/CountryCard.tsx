import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { formatPrimarySeats } from '../data/electoralData'
import { getModelColor, MODEL_PALETTE } from '../data/asiaGeoData'
import { useTheme } from '../context/ThemeContext'
import type { CountryRecord } from '../types/electiq'

interface CountryCardProps {
  country: CountryRecord
}

/**
 * 3D Perspective Country Showcase Tile with dual-layer Parliament + National Animal
 * hover crossfade backdrop.
 */
export function CountryCard({ country }: CountryCardProps) {
  const { mode } = useTheme()
  const pal = MODEL_PALETTE[country.emb.emb_model]
  const color = getModelColor(country.emb.emb_model, mode)
  const wildlife = country.images.wildlife

  return (
    <Link to={`/country/${country.iso2}`} className="country-tile country-tile-vivid">
      {/* Subtle Dual-Layer Wildlife + Parliament Hover Crossfade Backdrop */}
      <div className="country-tile-media" aria-hidden="true">
        <img
          src={country.images.landmark.url}
          alt=""
          className="tile-bg-landmark"
          loading="lazy"
        />
        {wildlife && (
          <img
            src={wildlife.url}
            alt=""
            className="tile-bg-wildlife"
            loading="lazy"
          />
        )}
        <div className="tile-bg-scrim" />
      </div>

      <div className="country-tile-content">
        <div className="country-tile-top">
          <motion.img
            layoutId={`country-hero-flag-${country.iso2}`}
            src={country.images.flag.url}
            alt={`${country.name} flag`}
            className="country-flag-img"
            loading="lazy"
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          />
          <span className="model-dot-pill" style={{ color }}>
            <span className="legend-dot" style={{ width: 6, height: 6, background: color }} />
            {pal.short}
          </span>
        </div>

        <div>
          <div className="country-tile-name">{country.name}</div>
          <div className="country-tile-native">{country.native_name}</div>
        </div>

        <div className="country-tile-emb">
          {country.emb.name}
          {wildlife && (
            <div style={{ fontSize: '0.75rem', marginTop: 4, color: mode === 'dark' ? 'var(--atlas-gold)' : '#7E5A1B', fontWeight: 500 }}>
              Fauna: {wildlife.animal_name}
            </div>
          )}
        </div>

        <div className="country-tile-footer">
          <span className="tabular-nums">
            {country.subregion} · {formatPrimarySeats(country)}
          </span>
          <ArrowUpRight size={14} aria-hidden="true" style={{ opacity: 0.78 }} />
        </div>
      </div>
    </Link>
  )
}
