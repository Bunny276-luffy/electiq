import { motion } from 'framer-motion'
import { useMotion } from '../context/MotionContext'
import type { ShaderEngine } from '../data/countryArtManifest'

interface SubregionBackdropProps {
  engine: ShaderEngine
  primaryColor: string
  secondaryColor: string
  verticalTag?: string
}

/**
 * Single large-scale, slow-moving kinematic architectural centerpiece.
 * Replaces loud repeating tiled wallpaper with calm museum geometry & gentle 60-FPS rotation.
 */
export function SubregionBackdrop({
  engine,
  primaryColor,
  secondaryColor,
  verticalTag,
}: SubregionBackdropProps) {
  const { reduced } = useMotion()
  const spin = reduced ? undefined : { rotate: 360 }
  const spinReverse = reduced ? undefined : { rotate: -360 }

  return (
    <div className="subregion-centerpiece" data-shader-engine={engine} aria-hidden="true">
      {/* Subtle architectural radial glow field */}
      <div
        className="subregion-aura"
        style={{
          background: `radial-gradient(circle at 72% 46%, ${primaryColor}28 0%, transparent 56%)`,
        }}
      />

      {/* ONE large-scale slow-moving cultural monument centerpiece */}
      <motion.svg
        viewBox="0 0 600 600"
        className="subregion-monument-svg"
        animate={spin}
        transition={{ duration: 140, repeat: Infinity, ease: 'linear' }}
      >
        {engine === 'jaali_south' && (
          <g transform="translate(300,300)" fill="none" stroke={primaryColor} strokeOpacity="0.26">
            <circle r="245" strokeWidth="1" />
            <circle r="210" strokeWidth="0.7" strokeDasharray="3 9" stroke={secondaryColor} />
            <circle r="150" strokeWidth="1" />
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 30})`}>
                <path d="M0 -245 Q38 -175 0 -110 Q-38 -175 0 -245 Z" strokeWidth="0.9" />
                <line x1="0" y1="-150" x2="0" y2="-62" strokeWidth="0.6" stroke={secondaryColor} />
              </g>
            ))}
            <circle r="62" strokeWidth="1.2" />
          </g>
        )}

        {engine === 'sumie_east' && (
          <g transform="translate(300,300)" fill="none" stroke={primaryColor} strokeOpacity="0.22">
            <circle r="230" strokeWidth="14" strokeLinecap="round" strokeDasharray="980 280" />
            <circle r="180" strokeWidth="1.1" stroke={secondaryColor} strokeOpacity="0.28" />
            <circle r="120" strokeWidth="0.8" strokeDasharray="4 10" />
            <line x1="-260" y1="0" x2="260" y2="0" strokeWidth="0.6" strokeOpacity="0.16" />
          </g>
        )}

        {engine === 'wayang_southeast' && (
          <g transform="translate(300,300)" fill="none" stroke={primaryColor} strokeOpacity="0.25">
            <circle r="240" strokeWidth="1.2" />
            <circle r="196" strokeWidth="0.8" stroke={secondaryColor} />
            <circle r="142" strokeWidth="1" strokeDasharray="6 8" />
            {Array.from({ length: 16 }, (_, i) => (
              <path
                key={i}
                transform={`rotate(${i * 22.5})`}
                d="M0 -142 L10 -196 L0 -240 L-10 -196 Z"
                strokeWidth="0.85"
              />
            ))}
            <circle r="48" strokeWidth="1.4" stroke={secondaryColor} />
          </g>
        )}

        {engine === 'ikat_central' && (
          <g transform="translate(300,300)" fill="none" stroke={primaryColor} strokeOpacity="0.26">
            <circle r="235" strokeWidth="2.4" />
            <circle r="205" strokeWidth="0.9" stroke={secondaryColor} />
            {[-90, -45, 0, 45, 90].map((offset) => (
              <path
                key={`v-${offset}`}
                d={`M ${offset} -235 Q ${offset * 0.4} 0 ${offset} 235`}
                strokeWidth="0.85"
              />
            ))}
            {[-90, -45, 0, 45, 90].map((offset) => (
              <path
                key={`h-${offset}`}
                d={`M -235 ${offset} Q 0 ${offset * 0.4} 235 ${offset}`}
                strokeWidth="0.85"
                stroke={secondaryColor}
              />
            ))}
          </g>
        )}

        {engine === 'muqarnas_west' && (
          <g transform="translate(300,300)" fill="none" stroke={primaryColor} strokeOpacity="0.26">
            <circle r="245" strokeWidth="0.9" />
            <polygon
              points={Array.from({ length: 24 }, (_, i) => {
                const ang = (i / 24) * Math.PI * 2 - Math.PI / 2
                const r = i % 2 === 0 ? 236 : 148
                return `${(Math.cos(ang) * r).toFixed(1)},${(Math.sin(ang) * r).toFixed(1)}`
              }).join(' ')}
              strokeWidth="1.1"
            />
            <polygon
              transform="rotate(15)"
              points={Array.from({ length: 24 }, (_, i) => {
                const ang = (i / 24) * Math.PI * 2 - Math.PI / 2
                const r = i % 2 === 0 ? 190 : 112
                return `${(Math.cos(ang) * r).toFixed(1)},${(Math.sin(ang) * r).toFixed(1)}`
              }).join(' ')}
              stroke={secondaryColor}
              strokeWidth="0.9"
            />
            <circle r="68" strokeWidth="1" />
          </g>
        )}
      </motion.svg>

      {/* Secondary ultra-thin counter-rotating horizon ring */}
      <motion.svg
        viewBox="0 0 600 600"
        className="subregion-monument-svg is-outer"
        animate={spinReverse}
        transition={{ duration: 220, repeat: Infinity, ease: 'linear' }}
      >
        <circle
          cx="300"
          cy="300"
          r="278"
          fill="none"
          stroke={secondaryColor}
          strokeWidth="0.7"
          strokeOpacity="0.2"
          strokeDasharray="2 14"
        />
      </motion.svg>

      {verticalTag && (
        <div
          className={`subregion-vertical-tag ${engine === 'sumie_east' ? 'is-tategaki' : ''}`}
          style={{ color: primaryColor }}
        >
          {verticalTag}
        </div>
      )}
    </div>
  )
}
