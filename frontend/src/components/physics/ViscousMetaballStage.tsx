import { motion } from 'framer-motion'
import { useMotion } from '../../context/MotionContext'

interface ViscousMetaballStageProps {
  id: string
  /** 0 = Autonomous Independent Commission, 1 = Executive / Ministerial coupling */
  couplingFactor: number
  label: string
  modelTitle: string
  primaryColor: string
  secondaryColor: string
}

/**
 * STATE 3 — SEMI-LIQUID: True viscous gooey/ferrofluid metaball physics using
 * SVG feGaussianBlur + feColorMatrix alpha-threshold contrast filtering.
 * Visualizes Commission Independence vs. Executive/Ministry coupling as molten droplets
 * stretching with surface tension and coalescing when coupled.
 */
export function ViscousMetaballStage({
  id,
  couplingFactor,
  label,
  modelTitle,
  primaryColor,
  secondaryColor,
}: ViscousMetaballStageProps) {
  const { reduced } = useMotion()
  const filterId = `goo-meta-${id.replace(/[^a-zA-Z0-9]/g, '')}`
  // High coupling = droplets pull together & coalesce; Independent = cleanly separated!
  const sep = 62 - couplingFactor * 42

  return (
    <div className="viscous-stage" data-physics-state="semi-liquid">
      <svg viewBox="0 0 260 112" className="viscous-svg" role="img" aria-label={`${modelTitle} governance autonomy metaball visualization`}>
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>

        <g filter={`url(#${filterId})`}>
          {/* Executive / Ministry Anchor Droplet */}
          <motion.circle
            cy="56"
            r="24"
            fill={secondaryColor}
            initial={{ cx: 130 - sep }}
            animate={
              reduced
                ? { cx: 130 - sep }
                : { cx: [130 - sep, 130 - sep + 4, 130 - sep] }
            }
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Election Authority Core Droplet */}
          <motion.circle
            cy="56"
            r="27"
            fill={primaryColor}
            initial={{ cx: 130 + sep }}
            animate={
              reduced
                ? { cx: 130 + sep }
                : { cx: [130 + sep, 130 + sep - 4, 130 + sep] }
            }
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>

        <text x={130 - sep} y="102" textAnchor="middle" fontSize="12" fill="var(--text-muted)">
          Executive
        </text>
        <text x={130 + sep} y="102" textAnchor="middle" fontSize="12" fill="var(--text)">
          EMB Core
        </text>
      </svg>

      <div className="viscous-meta-caption">
        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)' }}>{label}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {modelTitle} · {couplingFactor <= 0.2 ? 'Separated Constitutional Autonomy' : couplingFactor >= 0.8 ? 'Integrated Executive Administration' : 'Hybrid / Supervisory Coupling'}
        </div>
      </div>
    </div>
  )
}
