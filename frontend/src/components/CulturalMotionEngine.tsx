import { motion } from 'framer-motion'
import { useMotion } from '../context/MotionContext'

export type MotionCultureFamily =
  | 'east_asia_shoji'
  | 'south_asia_mandala'
  | 'arabia_girih'
  | 'central_shanyrak'
  | 'southeast_ripple'

const CULTURE_MAP: Record<string, MotionCultureFamily> = {
  JP: 'east_asia_shoji', KR: 'east_asia_shoji', CN: 'east_asia_shoji', MN: 'east_asia_shoji', KP: 'east_asia_shoji',
  IN: 'south_asia_mandala', LK: 'south_asia_mandala', NP: 'south_asia_mandala', BT: 'south_asia_mandala', BD: 'south_asia_mandala', MV: 'south_asia_mandala',
  SA: 'arabia_girih', AE: 'arabia_girih', QA: 'arabia_girih', OM: 'arabia_girih', KW: 'arabia_girih', BH: 'arabia_girih', JO: 'arabia_girih', IR: 'arabia_girih', IQ: 'arabia_girih', LB: 'arabia_girih', SY: 'arabia_girih', YE: 'arabia_girih', PS: 'arabia_girih', AF: 'arabia_girih',
  KZ: 'central_shanyrak', UZ: 'central_shanyrak', KG: 'central_shanyrak', TJ: 'central_shanyrak', TM: 'central_shanyrak', AZ: 'central_shanyrak', AM: 'central_shanyrak', GE: 'central_shanyrak', TR: 'central_shanyrak',
  ID: 'southeast_ripple', TH: 'southeast_ripple', VN: 'southeast_ripple', MY: 'southeast_ripple', SG: 'southeast_ripple', PH: 'southeast_ripple', KH: 'southeast_ripple', LA: 'southeast_ripple', MM: 'southeast_ripple', BN: 'southeast_ripple', TL: 'southeast_ripple', CY: 'southeast_ripple', IL: 'southeast_ripple',
}

export function getMotionFamily(iso2: string): MotionCultureFamily {
  return CULTURE_MAP[iso2.toUpperCase()] ?? 'south_asia_mandala'
}

/**
 * GPU-composited (transform + opacity only, 60 FPS) ambient cultural motion layer
 * tailored to each civilization's geometric tradition.
 */
export function CulturalMotionEngine({ iso2 }: { iso2: string }) {
  const { reduced } = useMotion()
  const family = getMotionFamily(iso2)

  return (
    <div className={`cme-layer is-${family}`} aria-hidden="true" data-motion-family={family}>
      {family === 'south_asia_mandala' && (
        <motion.svg
          viewBox="0 0 400 400"
          className="cme-svg cme-mandala"
          animate={reduced ? undefined : { rotate: 360 }}
          transition={reduced ? undefined : { duration: 110, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="200" cy="200" r="168" fill="none" stroke="var(--tex-accent)" strokeWidth="0.8" strokeDasharray="6 10" />
          <circle cx="200" cy="200" r="126" fill="none" stroke="var(--tex-secondary)" strokeWidth="0.7" />
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse
              key={i}
              cx="200"
              cy="92"
              rx="18"
              ry="42"
              fill="none"
              stroke="var(--tex-accent)"
              strokeWidth="0.7"
              transform={`rotate(${i * 30} 200 200)`}
            />
          ))}
        </motion.svg>
      )}

      {family === 'east_asia_shoji' && (
        <motion.svg
          viewBox="0 0 400 400"
          className="cme-svg cme-ink-ring"
          animate={reduced ? undefined : { scale: [0.96, 1.04, 0.96], opacity: [0.06, 0.11, 0.06] }}
          transition={reduced ? undefined : { duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="200" cy="200" r="142" fill="none" stroke="var(--tex-ink)" strokeWidth="3.5" strokeOpacity="0.65" strokeDasharray="580 120" />
          <circle cx="200" cy="200" r="108" fill="none" stroke="var(--tex-accent)" strokeWidth="0.9" strokeOpacity="0.7" />
        </motion.svg>
      )}

      {family === 'arabia_girih' && (
        <div className="cme-girih-pair">
          <motion.svg
            viewBox="0 0 400 400"
            className="cme-svg"
            animate={reduced ? undefined : { rotate: 360 }}
            transition={reduced ? undefined : { duration: 120, repeat: Infinity, ease: 'linear' }}
          >
            <polygon
              points="200,32 246,112 340,112 288,200 340,288 246,288 200,368 154,288 60,288 112,200 60,112 154,112"
              fill="none"
              stroke="var(--tex-accent)"
              strokeWidth="0.9"
            />
          </motion.svg>
          <motion.svg
            viewBox="0 0 400 400"
            className="cme-svg cme-counter"
            animate={reduced ? undefined : { rotate: -360 }}
            transition={reduced ? undefined : { duration: 150, repeat: Infinity, ease: 'linear' }}
          >
            <rect x="86" y="86" width="228" height="228" fill="none" stroke="var(--tex-secondary)" strokeWidth="0.8" />
            <rect x="86" y="86" width="228" height="228" fill="none" stroke="var(--tex-secondary)" strokeWidth="0.8" transform="rotate(45 200 200)" />
          </motion.svg>
        </div>
      )}

      {family === 'central_shanyrak' && (
        <motion.svg
          viewBox="0 0 400 400"
          className="cme-svg cme-shanyrak"
          animate={reduced ? undefined : { rotate: [0, 12, 0, -12, 0], scale: [0.97, 1.03, 0.97] }}
          transition={reduced ? undefined : { duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        >
          <circle cx="200" cy="200" r="154" fill="none" stroke="var(--tex-accent)" strokeWidth="1.2" />
          <circle cx="200" cy="200" r="110" fill="none" stroke="var(--tex-secondary)" strokeWidth="0.9" />
          <path d="M90 140 Q200 200 310 140 M90 260 Q200 200 310 260 M140 90 Q200 200 140 310 M260 90 Q200 200 260 310" fill="none" stroke="var(--tex-accent)" strokeWidth="0.9" />
        </motion.svg>
      )}

      {family === 'southeast_ripple' && (
        <motion.svg
          viewBox="0 0 400 400"
          className="cme-svg cme-ripple"
          animate={reduced ? undefined : { scale: [0.92, 1.08, 0.92], opacity: [0.05, 0.1, 0.05] }}
          transition={reduced ? undefined : { duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        >
          {[62, 102, 142, 182].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="var(--tex-accent)" strokeWidth="0.9" strokeDasharray={r % 2 === 0 ? '4 8' : undefined} />
          ))}
        </motion.svg>
      )}
    </div>
  )
}
