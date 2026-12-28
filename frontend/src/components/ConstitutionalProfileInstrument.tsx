import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Shield } from 'lucide-react'
import {
  ALL_COUNTRIES,
  EMB_MODELS,
  formatCompulsory,
  formatFoundedYear,
  formatPrimarySeats,
  formatVerifiedDate,
  formatVotingAge,
  getLatestIpuSnapshotDate,
} from '../data/electoralData'
import { getModelColor, MODEL_PALETTE } from '../data/asiaGeoData'
import { useTheme } from '../context/ThemeContext'
import { useMotion } from '../context/MotionContext'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber'
import type { CountryRecord } from '../types/electiq'

interface ConstitutionalProfileInstrumentProps {
  country: CountryRecord
}

function RadialArcRing({
  label,
  valueLabel,
  sublabel,
  ratio,
  color,
  animate,
}: {
  label: string
  valueLabel: string
  sublabel: string
  ratio: number
  color: string
  animate: boolean
}) {
  const clamped = Math.max(0.02, Math.min(1, ratio))
  const r = 46
  const cx = 64
  const cy = 64
  // 240-degree instrument gauge arc (starts 150°, sweeps 240° clockwise to 390°)
  const startAngle = (150 * Math.PI) / 180
  const endAngle = (390 * Math.PI) / 180
  const x1 = cx + r * Math.cos(startAngle)
  const y1 = cy + r * Math.sin(startAngle)
  const x2 = cx + r * Math.cos(endAngle)
  const y2 = cy + r * Math.sin(endAngle)
  const arcD = `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 1 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 4 }}>
      <svg viewBox="0 0 128 112" style={{ width: 132, height: 112, display: 'block' }} aria-hidden="true">
        <path
          d={arcD}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <motion.path
          d={arcD}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          initial={animate ? { pathLength: 0 } : { pathLength: clamped }}
          whileInView={{ pathLength: clamped }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: animate ? 0.95 : 0, ease: [0.22, 1, 0.36, 1] }}
        />
        <text
          x="64"
          y="64"
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontSize="24"
          fontWeight="600"
          fill="var(--text)"
        >
          {valueLabel}
        </text>
        <text
          x="64"
          y="86"
          textAnchor="middle"
          fontSize="12"
          fill="var(--text-muted)"
        >
          {sublabel}
        </text>
      </svg>
      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)' }}>{label}</div>
    </div>
  )
}

export function ConstitutionalProfileInstrument({ country }: ConstitutionalProfileInstrumentProps) {
  const { mode } = useTheme()
  const { reduced } = useMotion()
  const animate = !reduced

  const stats = useMemo(() => {
    const activeSeatNums = ALL_COUNTRIES.map(
      (c) => c.legislature.elected_seats ?? c.legislature.ipu_raw_seats ?? 0
    ).filter((n) => n > 0)
    const asiaMaxSeats = Math.max(1, ...activeSeatNums)
    const subSeats = ALL_COUNTRIES.filter((c) => c.subregion === country.subregion)
      .map((c) => c.legislature.elected_seats ?? c.legislature.ipu_raw_seats ?? 0)
      .filter((n) => n > 0)
      .sort((a, b) => a - b)
    const subMedian = subSeats.length > 0 ? subSeats[Math.floor(subSeats.length / 2)] : 0

    const foundedYears = ALL_COUNTRIES.map((c) => c.emb.founded_year).filter(
      (y): y is number => typeof y === 'number'
    )
    const oldestYear = Math.min(...foundedYears)
    const maxYearsActive = Math.max(1, 2026 - oldestYear)

    const womenVals = ALL_COUNTRIES.map((c) => c.legislature.chambers[0]?.women_representation_pct).filter(
      (v): v is number => typeof v === 'number'
    )
    const asiaAvgWomen = womenVals.length > 0 ? womenVals.reduce((a, b) => a + b, 0) / womenVals.length : 0

    const ageVals = ALL_COUNTRIES.map((c) => c.legislature.voting_age).filter(
      (v): v is number => typeof v === 'number'
    )
    const minAge = ageVals.length > 0 ? Math.min(...ageVals) : 17
    const maxAge = ageVals.length > 0 ? Math.max(...ageVals) : 25

    return { asiaMaxSeats, subMedian, maxYearsActive, asiaAvgWomen, minAge, maxAge }
  }, [country.subregion])

  const primarySeats = country.legislature.elected_seats ?? country.legislature.ipu_raw_seats ?? 0
  const statutoryCap = country.legislature.ipu_raw_seats ?? primarySeats
  const totalCombinedSeats = country.legislature.chambers.reduce((s, ch) => s + (ch.statutory_seats ?? 0), 0)
  const seatSharePct =
    totalCombinedSeats > 0 && primarySeats > 0
      ? Math.min(100, Math.round((primarySeats / totalCombinedSeats) * 100))
      : statutoryCap > 0
        ? Math.min(100, Math.round((primarySeats / statutoryCap) * 100))
        : 0
  const electedRatioPct =
    statutoryCap > 0 && primarySeats > 0 ? Math.min(100, (primarySeats / statutoryCap) * 100) : 0
  const turnoutRaw = country.legislature.turnout_last_election_pct
  const turnoutCaption =
    typeof turnoutRaw === 'number'
      ? `Turnout: ${turnoutRaw.toFixed(1)}%`
      : turnoutRaw === 'not_applicable'
        ? 'Turnout: Not applicable (non-elected)'
        : 'Turnout: N/A from IPU API'
  const logSeatRatio =
    primarySeats > 0 ? Math.log10(primarySeats + 10) / Math.log10(stats.asiaMaxSeats + 10) : 0
  const linearSeatPct = Math.max(0, Math.min(100, (primarySeats / stats.asiaMaxSeats) * 100))
  const subMedianPct = Math.max(2, Math.min(98, (stats.subMedian / stats.asiaMaxSeats) * 100))

  const yearsActive =
    typeof country.emb.founded_year === 'number' ? Math.max(0, 2026 - country.emb.founded_year) : null
  const ageRingRatio = yearsActive !== null ? yearsActive / stats.maxYearsActive : 0

  const womenPct = country.legislature.chambers[0]?.women_representation_pct ?? null
  const votingAgeNum = typeof country.legislature.voting_age === 'number' ? country.legislature.voting_age : null
  const votingAgePct = votingAgeNum !== null ? Math.round(((votingAgeNum - 14) / (26 - 14)) * 100) : 0

  const modelIndex = EMB_MODELS.indexOf(country.emb.emb_model)
  const modelColor = getModelColor(country.emb.emb_model, mode)
  const verifiedLabel = formatVerifiedDate()
  const ipuDate = getLatestIpuSnapshotDate(country)

  const animatedSeats = useAnimatedNumber(primarySeats, 750)
  const animatedYears = useAnimatedNumber(yearsActive ?? 0, 700)
  const animatedSources = useAnimatedNumber(country.sources.length, 600)

  return (
    <section
      aria-label={`${country.name} constitutional profile instrument`}
      style={{
        marginTop: 28,
        padding: '28px 0 18px',
        borderTop: '1px solid var(--border-strong)',
        borderBottom: '1px solid var(--border)',
        background: 'transparent',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 18,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div>
          <div className="eyebrow-ink" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield size={13} aria-hidden="true" /> Constitutional Profile Instrument
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 600, marginTop: 4 }}>
            Scale, Tenure, Franchise &amp; Archival Seal
          </h3>
        </div>

        {/* Open Editorial Archival Verification Stamp */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            paddingLeft: 16,
            borderLeft: '1px solid var(--border-strong)',
          }}
        >
          <svg viewBox="0 0 44 44" style={{ width: 40, height: 40, flexShrink: 0 }} aria-hidden="true">
            <motion.circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="var(--atlas-gold)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              initial={animate ? { pathLength: 0, rotate: -90 } : undefined}
              whileInView={animate ? { pathLength: 1, rotate: 0 } : undefined}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: '22px 22px' }}
            />
            <motion.circle
              cx="22"
              cy="22"
              r="14"
              fill="none"
              stroke="var(--country-primary)"
              strokeWidth="1.4"
              initial={animate ? { pathLength: 0 } : undefined}
              whileInView={animate ? { pathLength: 1 } : undefined}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, delay: 0.12 }}
            />
            <text
              x="22"
              y="26"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-serif)"
              fill="var(--text)"
            >
              {country.iso2}
            </text>
          </svg>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)' }}>
              <CheckCircle2 size={13} style={{ color: modelColor }} aria-hidden="true" />
              {verifiedLabel}
            </div>
            <div className="tabular-nums" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {animatedSources} cited sources{ipuDate ? ` · IPU ${ipuDate}` : ''}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(240px, 0.9fr) minmax(0, 1.4fr)',
          gap: 30,
          alignItems: 'center',
          paddingTop: 24,
        }}
        className="instrument-body-grid"
      >
        {/* Left: Animated Radial Gauge Rings */}
        <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 16 }}>
          <RadialArcRing
            label="Chamber Scale"
            valueLabel={primarySeats > 0 ? String(animatedSeats) : 'N/A'}
            sublabel={`max ${stats.asiaMaxSeats.toLocaleString()}`}
            ratio={logSeatRatio}
            color="var(--country-primary)"
            animate={animate}
          />
          <RadialArcRing
            label="EMB Tenure"
            valueLabel={yearsActive !== null ? `${animatedYears}y` : 'N/A'}
            sublabel={formatFoundedYear(country.emb.founded_year)}
            ratio={ageRingRatio}
            color="var(--atlas-gold)"
            animate={animate}
          />
        </div>

        {/* Right: Horizontal Spring-Animated Comparison Bars & Independence Spectrum */}
        <div style={{ display: 'grid', gap: 18 }}>
          {/* 1. Seat Scale vs Asia Max + Sub-Region Median */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>Seat Scale vs. Asia Maximum</span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                {formatPrimarySeats(country)} · {country.subregion} median: {stats.subMedian}
              </span>
            </div>
            <div style={{ position: 'relative', height: 6, borderRadius: 0, background: 'var(--border)', overflow: 'visible' }}>
              <motion.div
                initial={animate ? { width: 0 } : { width: `${linearSeatPct}%` }}
                whileInView={{ width: `${Math.max(primarySeats > 0 ? 2 : 0, linearSeatPct)}%` }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                style={{ height: '100%', borderRadius: 0, background: 'var(--country-primary)' }}
              />
              {stats.subMedian > 0 && (
                <span
                  title={`${country.subregion} median (${stats.subMedian} seats)`}
                  style={{
                    position: 'absolute',
                    left: `${subMedianPct}%`,
                    top: -4,
                    bottom: -4,
                    width: 2,
                    background: 'var(--atlas-gold)',
                    borderRadius: 2,
                  }}
                />
              )}
            </div>
          </div>

          {/* 2. Voting Age Comparison Meter (Asia min–max span + mode 18 tick) */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>Voting Age Meter ({stats.minAge}–{stats.maxAge} Asia Span)</span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                {formatVotingAge(country)} · {formatCompulsory(country.legislature.compulsory_voting)}
              </span>
            </div>
            <div className="liquid-meter-track">
              <motion.div
                className={`liquid-meter-fill ${animate ? 'is-flowing' : ''}`}
                initial={animate ? { width: 0 } : { width: `${votingAgePct}%` }}
                whileInView={{ width: `${votingAgeNum !== null ? Math.max(8, votingAgePct) : 0}%` }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.08 }}
                style={{ background: 'var(--country-vivid-gradient, linear-gradient(90deg, var(--country-primary), var(--country-glow)))' }}
              />
              <span
                title="Asia modal voting age (18)"
                style={{
                  position: 'absolute',
                  left: `${Math.round(((18 - 14) / (26 - 14)) * 100)}%`,
                  top: -4,
                  bottom: -4,
                  width: 2,
                  background: 'var(--text)',
                  opacity: 0.72,
                }}
              />
            </div>
          </div>

          {/* 3. Representation Ratio Meter (Women % vs Asia Avg when available) */}
          {womenPct !== null && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontWeight: 600, color: 'var(--text)' }}>Representation Ratio (Women in Chamber · IPU)</span>
                <span className="tabular-nums" style={{ fontWeight: 600, color: modelColor, fontSize: '0.76rem' }}>
                  {womenPct.toFixed(1)}% · Asia avg: {stats.asiaAvgWomen.toFixed(1)}%
                </span>
              </div>
              <div className="liquid-meter-track">
                <motion.div
                  className={`liquid-meter-fill ${animate ? 'is-flowing' : ''}`}
                  initial={animate ? { width: 0 } : { width: `${Math.min(100, womenPct)}%` }}
                  whileInView={{ width: `${Math.min(100, womenPct)}%` }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.14 }}
                  style={{ background: 'linear-gradient(90deg, var(--atlas-jade), var(--country-glow, #67e8f9), var(--atlas-jade))' }}
                />
                <span
                  title={`Asia average women representation (${stats.asiaAvgWomen.toFixed(1)}%)`}
                  style={{
                    position: 'absolute',
                    left: `${Math.min(98, stats.asiaAvgWomen)}%`,
                    top: -4,
                    bottom: -4,
                    width: 2,
                    background: 'var(--country-glow, var(--atlas-gold))',
                  }}
                />
              </div>
            </div>
          )}

          {/* 4. Turnout / Seat Share Meter (zero fabricated turnout; honest elected/statutory seat ratio) */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>Seat Share &amp; Turnout Meter</span>
              <span className="tabular-nums" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                {primarySeats > 0 ? `${seatSharePct}% chamber share · ${electedRatioPct.toFixed(1)}% elected/cap · ` : ''}
                {turnoutCaption}
              </span>
            </div>
            <div className="liquid-meter-track">
              <motion.div
                className={`liquid-meter-fill ${animate ? 'is-flowing' : ''}`}
                initial={animate ? { width: 0 } : { width: `${seatSharePct}%` }}
                whileInView={{ width: `${seatSharePct}%` }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.18 }}
                style={{ background: 'var(--country-vivid-gradient, linear-gradient(90deg, var(--country-primary), var(--country-secondary)))' }}
              />
            </div>
          </div>

          {/* 4. EMB Independence Architecture Spectrum */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.8rem', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, color: 'var(--text)' }}>EMB Independence Architecture</span>
              <span style={{ fontWeight: 600, color: modelColor, fontSize: '0.76rem' }}>
                {MODEL_PALETTE[country.emb.emb_model].short}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
              {EMB_MODELS.map((m, idx) => {
                const active = idx === modelIndex
                const c = getModelColor(m, mode)
                return (
                  <motion.div
                    key={m}
                    initial={animate ? { opacity: 0.4, scale: 0.96 } : undefined}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    style={{
                      padding: '6px 4px',
                      textAlign: 'center',
                      borderRadius: 0,
                      fontSize: '0.75rem',
                      fontWeight: active ? 700 : 500,
                      border: active ? `1.5px solid ${c}` : '1px solid var(--border)',
                      background: active ? `${c}18` : 'transparent',
                      color: active ? c : 'var(--text-muted)',
                    }}
                  >
                    {MODEL_PALETTE[m].short}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
