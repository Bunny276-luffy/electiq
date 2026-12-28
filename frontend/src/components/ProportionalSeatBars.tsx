import { motion } from 'framer-motion'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord } from '../types/electiq'

interface ProportionalSeatBarsProps {
  country: CountryRecord
}

export function ProportionalSeatBars({ country }: ProportionalSeatBarsProps) {
  const { reduced } = useMotion()
  const chambers = country.legislature.chambers
  const totalCombinedSeats = chambers.reduce((sum, ch) => sum + (ch.statutory_seats ?? 0), 0)
  const primarySeats = country.legislature.ipu_raw_seats ?? chambers[0]?.statutory_seats ?? 0
  const electedSeats = country.legislature.elected_seats
  const activeSeats = country.legislature.active_current_seats

  if (chambers.length === 0 && primarySeats <= 0) {
    return null
  }

  return (
    <div style={{ display: 'grid', gap: 18, marginTop: 18 }}>
      {/* Chamber-by-Chamber Proportional Seat Bars */}
      {totalCombinedSeats > 0 && (
        <div style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.78rem' }}>
            <span className="eyebrow-ink">Chamber Seat Share</span>
            <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {totalCombinedSeats.toLocaleString()} combined statutory seats
            </span>
          </div>

          <div
            style={{
              height: 8,
              borderRadius: 0,
              overflow: 'hidden',
              background: 'var(--border)',
              display: 'flex',
              gap: chambers.length > 1 ? 2 : 0,
            }}
            role="img"
            aria-label={`Proportional chamber seat distribution across ${chambers.length} chamber(s)`}
          >
            {chambers.map((ch, idx) => {
              const s = ch.statutory_seats ?? 0
              const pct = totalCombinedSeats > 0 ? (s / totalCombinedSeats) * 100 : 0
              return (
                <motion.div
                  key={ch.chamber_code || ch.name}
                  initial={reduced ? undefined : { width: 0 }}
                  whileInView={reduced ? undefined : { width: `${pct}%` }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.7, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    height: '100%',
                    background: idx === 0 ? 'var(--country-primary)' : 'var(--atlas-gold)',
                    opacity: ch.suspended ? 0.45 : 1,
                  }}
                  title={`${ch.name}: ${s} seats (${pct.toFixed(1)}%)`}
                />
              )
            })}
          </div>

          <div style={{ display: 'grid', gap: 8 }}>
            {chambers.map((ch, idx) => {
              const s = ch.statutory_seats ?? 0
              const pct = totalCombinedSeats > 0 ? (s / totalCombinedSeats) * 100 : 0
              const womenPct =
                typeof ch.women_representation_pct === 'number'
                  ? Math.max(0, Math.min(100, ch.women_representation_pct))
                  : null
              return (
                <div
                  key={`row-${ch.chamber_code || ch.name}`}
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid var(--border)',
                    display: 'grid',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: '0.84rem', fontWeight: 600 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 0,
                          background: idx === 0 ? 'var(--country-primary)' : 'var(--atlas-gold)',
                          opacity: ch.suspended ? 0.45 : 1,
                        }}
                      />
                      {ch.name}
                      {ch.suspended && (
                        <span style={{ fontSize: '0.75rem', color: '#9f3a38', fontWeight: 500 }}>
                          (Suspended)
                        </span>
                      )}
                    </span>
                    <span className="tabular-nums" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <strong style={{ color: 'var(--text)' }}>{s}</strong> seats ({pct.toFixed(0)}%)
                    </span>
                  </div>

                  {womenPct !== null && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 10, alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.03em' }}>
                        Women (IPU)
                      </span>
                      <div style={{ height: 4, borderRadius: 0, background: 'var(--border)', overflow: 'hidden' }}>
                        <motion.div
                          initial={reduced ? undefined : { width: 0 }}
                          whileInView={reduced ? undefined : { width: `${womenPct}%` }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                          style={{ height: '100%', background: 'var(--atlas-jade)' }}
                        />
                      </div>
                      <span className="tabular-nums" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text)' }}>
                        {womenPct.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Primary Chamber Elected vs. Active vs. Statutory Breakdown */}
      {primarySeats > 0 && ((electedSeats !== null && electedSeats !== primarySeats) || (activeSeats !== null && activeSeats !== primarySeats)) && (
        <div style={{ display: 'grid', gap: 8, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          <div className="eyebrow-ink">Primary Chamber Seat Reconciliation</div>
          {[
            { label: 'Statutory Cap (IPU)', val: primarySeats, color: 'var(--text-muted)' },
            ...(electedSeats !== null ? [{ label: 'Elected / Baseline', val: electedSeats, color: 'var(--country-primary)' }] : []),
            ...(activeSeats !== null ? [{ label: 'Currently Seated / Active', val: activeSeats, color: 'var(--atlas-jade)' }] : []),
          ].map((row) => {
            const w = Math.min(100, Math.round((row.val / primarySeats) * 100))
            return (
              <div key={row.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(140px, 190px) 1fr 48px', gap: 10, alignItems: 'center', fontSize: '0.78rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                <div style={{ height: 5, borderRadius: 0, background: 'var(--border)', overflow: 'hidden' }}>
                  <motion.div
                    initial={reduced ? undefined : { width: 0 }}
                    whileInView={reduced ? undefined : { width: `${w}%` }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.6 }}
                    style={{ height: '100%', background: row.color }}
                  />
                </div>
                <span className="tabular-nums" style={{ textAlign: 'right', fontWeight: 600 }}>
                  {row.val}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
