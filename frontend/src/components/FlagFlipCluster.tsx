import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ALL_COUNTRIES, EMB_MODELS, formatPrimarySeats, SUBREGIONS } from '../data/electoralData'
import { getModelColor } from '../data/asiaGeoData'
import { useTheme } from '../context/ThemeContext'
import { useI18n } from '../i18n/I18nContext'
import type { CountryRecord } from '../types/electiq'

type GroupMode = 'model' | 'subregion'

export function FlagFlipCluster() {
  const { mode } = useTheme()
  const { t, tCountry, formatModel, formatSubregion } = useI18n()
  const [groupBy, setGroupBy] = useState<GroupMode>('model')
  const [hovered, setHovered] = useState<CountryRecord | null>(null)

  const buckets = useMemo(() => {
    if (groupBy === 'model') {
      return EMB_MODELS.map((m) => ({
        key: m,
        label: formatModel(m, true),
        sublabel: formatModel(m, false),
        color: getModelColor(m, mode),
        countries: ALL_COUNTRIES.filter((c) => c.emb.emb_model === m),
      }))
    }
    const subLight = ['#1F6354', '#2C4F78', '#7E5A1B', '#5F416E', '#8A6721']
    const subDark = ['#6FD1B8', '#8FB7E8', '#EBC87F', '#CFAEE0', '#E0BF78']
    return SUBREGIONS.map((sr, i) => ({
      key: sr,
      label: formatSubregion(sr),
      sublabel: sr,
      color: mode === 'dark' ? subDark[i] : subLight[i],
      countries: ALL_COUNTRIES.filter((c) => c.subregion === sr),
    }))
  }, [groupBy, mode, formatModel, formatSubregion])

  return (
    <section aria-labelledby="flip-cluster-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: 16,
          paddingBottom: 20,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div>
          <div className="eyebrow-ink">Interactive FLIP Taxonomy · All 48 Nations</div>
          <h2
            id="flip-cluster-heading"
            style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', fontWeight: 500, marginTop: 6 }}
          >
            48-Flag Living Governance Cluster
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 6, maxWidth: 640 }}>
            Toggle grouping to watch all 48 sovereign Asian flags smoothly glide and regroup between the four
            constitutional governance models and the five UN M49 sub-regions.
          </p>
        </div>

        <div role="tablist" aria-label="Group 48 flags by" style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            role="tab"
            aria-selected={groupBy === 'model'}
            className={`tab-btn ${groupBy === 'model' ? 'active' : ''}`}
            onClick={() => setGroupBy('model')}
          >
            Governance Model (4)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={groupBy === 'subregion'}
            className={`tab-btn ${groupBy === 'subregion' ? 'active' : ''}`}
            onClick={() => setGroupBy('subregion')}
          >
            Sub-Region (5)
          </button>
        </div>
      </div>

      {/* Proportional Visual Summary Bar */}
      <div
        className="cluster-summary-bar"
        role="img"
        aria-label={`Proportional breakdown of 48 nations by ${groupBy}`}
      >
        {buckets.map((b) => {
          const pct = (b.countries.length / ALL_COUNTRIES.length) * 100
          return (
            <motion.div
              key={`bar-${b.key}`}
              layout
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: '100%', background: b.color }}
              title={`${b.label}: ${b.countries.length} (${pct.toFixed(0)}%)`}
            />
          )
        })}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 10, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        {buckets.map((b) => (
          <span key={`leg-${b.key}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="legend-dot" style={{ width: 7, height: 7, background: b.color }} />
            <strong style={{ color: 'var(--text)' }}>{b.label}</strong>
            <span className="tabular-nums">
              {b.countries.length}/48 ({Math.round((b.countries.length / 48) * 100)}%)
            </span>
          </span>
        ))}
      </div>

      <div
        className="flip-cluster-grid"
        style={
          groupBy === 'subregion'
            ? { gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }
            : undefined
        }
      >
        {buckets.map((b) => (
          <div key={b.key} className="flip-bucket">
            <div className="flip-bucket-head">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: '0.92rem' }}>
                  <span className="legend-dot" style={{ background: b.color, borderRadius: 0 }} />
                  {b.label}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{b.sublabel}</div>
              </div>
              <div className="flip-bucket-count tabular-nums" style={{ color: b.color }}>
                {b.countries.length}
              </div>
            </div>

            <div className="flip-flag-tray">
              {b.countries.map((c) => (
                <motion.div
                  key={c.iso2}
                  layout
                  layoutId={`flip-flag-${c.iso2}`}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  whileHover={{ y: -2 }}
                >
                  <Link
                    to={`/country/${c.iso2}`}
                    className="flip-flag-chip"
                    onMouseEnter={() => setHovered(c)}
                    onMouseLeave={() => setHovered(null)}
                    title={`${c.name} (${c.native_name}) — ${c.emb.name}`}
                  >
                    <img src={c.images.flag.url} alt={`${c.name} flag`} loading="lazy" />
                    <span>{c.iso2}</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Live Hover-Preview Tooltip Bar */}
      <div
        aria-live="polite"
        style={{
          marginTop: 0,
          minHeight: 54,
          padding: '14px 0',
          borderBottom: '1px solid var(--border-strong)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        {hovered ? (
          <>
            <img src={hovered.images.flag.url} alt="" style={{ width: 34, height: 22, objectFit: 'cover', borderRadius: 3 }} />
            <div style={{ flex: 1, minWidth: 200 }}>
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.22rem' }}>{tCountry(hovered).name}</strong>{' '}
              <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem', fontStyle: 'italic' }}>{hovered.native_name}</span>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {tCountry(hovered).emb_name} · {formatSubregion(hovered.subregion)} · {formatPrimarySeats(hovered)}
              </div>
            </div>
            <Link to={`/country/${hovered.iso2}`} className="btn btn-primary btn-sm">
              {t('open_btn')} →
            </Link>
          </>
        ) : (
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Hover any of the 48 flags above to preview its election authority, sub-region, and seat count.
          </span>
        )}
      </div>
    </section>
  )
}
