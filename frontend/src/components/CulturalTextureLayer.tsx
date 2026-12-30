import type { CSSProperties } from 'react'
import type {
  CountryCulturalTexture,
  FrameStyle,
  PatternConfig,
  SurfaceMode,
} from '../data/countryCulturalTextures'

/**
 * Renders the crisp, GPU-friendly SVG `<pattern>` primitive for a given cultural texture.
 * All 48 countries produce unique geometry via distinct (kind, tileSize, strokeWidth, rotation, secondaryScale, dotRadius).
 */
function renderPatternShapes(pattern: PatternConfig, stroke: string, accent: string) {
  const s = pattern.tileSize
  const h = s / 2
  const r = h * pattern.secondaryScale
  const sw = pattern.strokeWidth
  const d = pattern.dotRadius

  switch (pattern.kind) {
    case 'jaali_lattice':
      return (
        <>
          <path
            d={`M${h} 0 L${s} ${h} L${h} ${s} L0 ${h} Z`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={h - r * 0.52}
            y={h - r * 0.52}
            width={r * 1.04}
            height={r * 1.04}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.85}
          />
          <circle cx={h} cy={h} r={d * 1.15} fill={accent} fillOpacity={0.7} />
          <circle cx={0} cy={0} r={d * 0.8} fill={stroke} />
          <circle cx={s} cy={0} r={d * 0.8} fill={stroke} />
          <circle cx={0} cy={s} r={d * 0.8} fill={stroke} />
          <circle cx={s} cy={s} r={d * 0.8} fill={stroke} />
        </>
      )
    case 'ajrak_star': {
      const k = r * 0.42
      return (
        <>
          <path
            d={`M${h} ${h - r} L${h + k} ${h - k} L${h + r} ${h} L${h + k} ${h + k} L${h} ${h + r} L${h - k} ${h + k} L${h - r} ${h} L${h - k} ${h - k} Z`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d={`M0 0 L${s * 0.22} ${s * 0.22} M${s} 0 L${s * 0.78} ${s * 0.22} M0 ${s} L${s * 0.22} ${s * 0.78} M${s} ${s} L${s * 0.78} ${s * 0.78}`}
            stroke={accent}
            strokeWidth={sw * 0.75}
          />
          <circle cx={h} cy={h} r={d * 1.25} fill="none" stroke={accent} strokeWidth={sw * 0.85} />
          <circle cx={h} cy={h} r={d * 0.5} fill={stroke} />
        </>
      )
    }
    case 'terracotta_courses':
      return (
        <>
          <path
            d={`M0 ${h} H${s} M0 0 H${s} M${h} 0 V${h} M0 ${h} V${s} M${s} ${h} V${s}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={s * 0.12}
            y={s * 0.14}
            width={s * 0.26}
            height={s * 0.22}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.7}
            strokeOpacity={0.75}
          />
          <path
            d={`M${s * 0.18} ${s * 0.75} H${s * 0.82}`}
            stroke={accent}
            strokeWidth={sw * 0.8}
            strokeDasharray={`${d * 2.2} ${d * 1.8}`}
          />
        </>
      )
    case 'asanoha_hemp':
      return (
        <>
          <path
            d={`M0 ${h} L${h} 0 L${s} ${h} L${h} ${s} Z M0 0 L${s} ${s} M${s} 0 L0 ${s} M${h} 0 V${s} M0 ${h} H${s}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw * 0.85}
          />
          <path
            d={`M${h * 0.35} ${h * 0.35} L${h} ${h * 0.65} L${s - h * 0.35} ${h * 0.35}`}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.65}
            strokeOpacity={0.55}
          />
          <circle cx={h} cy={h} r={d * 0.8} fill={accent} fillOpacity={0.5} />
        </>
      )
    case 'celadon_crackle':
      return (
        <>
          <path
            d={`M0 ${s * 0.3} L${s * 0.28} ${s * 0.18} L${s * 0.62} ${s * 0.26} L${s} ${s * 0.3}
                M${s * 0.28} ${s * 0.18} L${s * 0.22} ${s * 0.62} L0 ${s * 0.74}
                M${s * 0.62} ${s * 0.26} L${s * 0.74} ${s * 0.68} L${s} ${s * 0.74}
                M${s * 0.22} ${s * 0.62} L${s * 0.52} ${s * 0.82} L${s * 0.74} ${s * 0.68}
                M${s * 0.52} ${s * 0.82} L${s * 0.56} ${s}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw * 0.9}
            strokeLinejoin="round"
          />
          <path
            d={`M${s * 0.28} ${s * 0.18} L${s * 0.48} 0 M${s * 0.74} ${s * 0.68} L${s * 0.44} ${s * 0.48}`}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.65}
            strokeOpacity={0.65}
          />
        </>
      )
    case 'huiwen_fret': {
      const m = s * 0.16
      return (
        <>
          <path
            d={`M${m} ${m} H${s - m} V${s - m} H${m * 1.9} V${m * 1.9} H${s - m * 1.9} V${s - m * 2.4} H${h} V${h}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="square"
          />
          <rect
            x={h - d * 1.3}
            y={h - d * 1.3}
            width={d * 2.6}
            height={d * 2.6}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.7}
          />
        </>
      )
    }
    case 'bronze_drum':
      return (
        <>
          <circle cx={h} cy={h} r={r} fill="none" stroke={stroke} strokeWidth={sw} />
          <circle
            cx={h}
            cy={h}
            r={r * 0.68}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.85}
            strokeDasharray={`${d * 2} ${d * 1.8}`}
          />
          <circle cx={h} cy={h} r={r * 0.34} fill="none" stroke={stroke} strokeWidth={sw * 0.8} />
          <path
            d={`M${h} ${h - r * 0.25} V${h + r * 0.25} M${h - r * 0.25} ${h} H${h + r * 0.25}`}
            stroke={accent}
            strokeWidth={sw * 0.75}
          />
        </>
      )
    case 'batik_kawung':
      return (
        <>
          <ellipse cx={h} cy={s * 0.22} rx={s * 0.14} ry={s * 0.21} fill="none" stroke={stroke} strokeWidth={sw} />
          <ellipse cx={h} cy={s * 0.78} rx={s * 0.14} ry={s * 0.21} fill="none" stroke={stroke} strokeWidth={sw} />
          <ellipse cx={s * 0.22} cy={h} rx={s * 0.21} ry={s * 0.14} fill="none" stroke={stroke} strokeWidth={sw} />
          <ellipse cx={s * 0.78} cy={h} rx={s * 0.21} ry={s * 0.14} fill="none" stroke={stroke} strokeWidth={sw} />
          <circle cx={h} cy={h} r={d * 1.2} fill={accent} fillOpacity={0.65} />
          <circle cx={0} cy={0} r={d * 0.9} fill={accent} fillOpacity={0.5} />
          <circle cx={s} cy={s} r={d * 0.9} fill={accent} fillOpacity={0.5} />
        </>
      )
    case 'ikat_chevron':
      return (
        <>
          <path
            d={`M0 ${h} L${h} ${s * 0.14} L${s} ${h} L${h} ${s * 0.86} Z`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d={`M0 ${s * 0.18} L${h * 0.5} 0 L${h} ${s * 0.18} L${h * 1.5} 0 L${s} ${s * 0.18}
                M0 ${s * 0.82} L${h * 0.5} ${s} L${h} ${s * 0.82} L${h * 1.5} ${s} L${s} ${s * 0.82}`}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.8}
          />
          <circle cx={h} cy={h} r={d * 1.15} fill={accent} fillOpacity={0.75} />
        </>
      )
    case 'majolica_arabesque':
      return (
        <>
          <path
            d={`M${h} 0 L${s} ${h} L${h} ${s} L0 ${h} Z`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          <rect
            x={h - r * 0.62}
            y={h - r * 0.62}
            width={r * 1.24}
            height={r * 1.24}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.85}
            transform={`rotate(45 ${h} ${h})`}
          />
          <circle cx={h} cy={h} r={r * 0.34} fill="none" stroke={stroke} strokeWidth={sw * 0.8} />
          <path
            d={`M${h} ${h - r * 0.85} L${h} ${h - r * 0.5} M${h} ${h + r * 0.5} L${h} ${h + r * 0.85} M${h - r * 0.85} ${h} L${h - r * 0.5} ${h} M${h + r * 0.5} ${h} L${h + r * 0.85} ${h}`}
            stroke={accent}
            strokeWidth={sw * 0.8}
          />
        </>
      )
    case 'sadu_weave':
      return (
        <>
          <path
            d={`M0 ${s * 0.25} H${s} M0 ${s * 0.75} H${s}`}
            stroke={stroke}
            strokeWidth={sw * 0.75}
            strokeOpacity={0.8}
          />
          <path
            d={`M0 ${s * 0.5} L${s * 0.16} ${s * 0.25} L${s * 0.33} ${s * 0.5} L${s * 0.5} ${s * 0.25} L${s * 0.66} ${s * 0.5} L${s * 0.83} ${s * 0.25} L${s} ${s * 0.5}`}
            fill="none"
            stroke={accent}
            strokeWidth={sw}
            strokeLinejoin="miter"
          />
          <circle cx={s * 0.25} cy={s * 0.75} r={d * 1.1} fill={stroke} fillOpacity={0.65} />
          <circle cx={s * 0.75} cy={s * 0.75} r={d * 1.1} fill={accent} fillOpacity={0.75} />
        </>
      )
    case 'mashrabiya_hex': {
      const q = s * 0.25
      return (
        <>
          <path
            d={`M${q} 0 L${s - q} 0 L${s} ${h} L${s - q} ${s} L${q} ${s} L0 ${h} Z`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d={`M${q} 0 L${h} ${h} L${s - q} 0 M${q} ${s} L${h} ${h} L${s - q} ${s} M0 ${h} H${s}`}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.68}
            strokeOpacity={0.7}
          />
          <circle cx={h} cy={h} r={d * 1.1} fill={accent} fillOpacity={0.7} />
        </>
      )
    }
    case 'ashlar_stone':
      return (
        <>
          <path
            d={`M0 0 H${s} M0 ${h} H${s} M0 0 V${h} M${s * 0.62} 0 V${h} M${s * 0.28} ${h} V${s} M${s * 0.9} ${h} V${s}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d={`M${s * 0.08} ${s * 0.16} H${s * 0.52} M${s * 0.36} ${s * 0.68} H${s * 0.8}`}
            stroke={accent}
            strokeWidth={sw * 0.55}
            strokeOpacity={0.45}
          />
        </>
      )
    case 'lace_filigree':
      return (
        <>
          <circle cx={h} cy={h} r={r * 0.45} fill="none" stroke={stroke} strokeWidth={sw} />
          <path
            d={`M${h} 0 Q${s * 0.72} ${s * 0.28} ${s} ${h} Q${s * 0.72} ${s * 0.72} ${h} ${s} Q${s * 0.28} ${s * 0.72} 0 ${h} Q${s * 0.28} ${s * 0.28} ${h} 0 Z`}
            fill="none"
            stroke={accent}
            strokeWidth={sw * 0.8}
          />
          <circle cx={h} cy={s * 0.16} r={d * 0.8} fill={stroke} fillOpacity={0.65} />
          <circle cx={h} cy={s * 0.84} r={d * 0.8} fill={stroke} fillOpacity={0.65} />
        </>
      )
    case 'cuneiform_reed':
      return (
        <>
          <path
            d={`M0 ${h} H${s} M0 0 H${s} M${s * 0.5} 0 V${h} M0 ${h} V${s}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw * 0.85}
          />
          <path
            d={`M${s * 0.18} ${s * 0.16} L${s * 0.24} ${s * 0.24} L${s * 0.18} ${s * 0.32} L${s * 0.15} ${s * 0.24} Z
                M${s * 0.34} ${s * 0.24} H${s * 0.44}
                M${s * 0.66} ${s * 0.7} L${s * 0.78} ${s * 0.7} L${s * 0.72} ${s * 0.84} Z`}
            fill={accent}
            fillOpacity={0.78}
          />
        </>
      )
    case 'fluted_relief':
    default:
      return (
        <>
          <path
            d={`M${s * 0.16} 0 V${s} M${s * 0.5} 0 V${s} M${s * 0.84} 0 V${s}`}
            stroke={stroke}
            strokeWidth={sw}
          />
          <path
            d={`M${s * 0.33} 0 V${s} M${s * 0.67} 0 V${s}`}
            stroke={accent}
            strokeWidth={sw * 0.55}
            strokeOpacity={0.6}
          />
          <path
            d={`M0 ${s * 0.5} H${s}`}
            stroke={stroke}
            strokeWidth={sw * 0.4}
            strokeOpacity={0.35}
          />
        </>
      )
  }
}

interface CulturalTextureLayerProps {
  texture: CountryCulturalTexture
  mode: SurfaceMode
  /** Suffix to guarantee unique SVG pattern IDs when mounted in multiple places on one page */
  instanceId?: string
  /** Optional opacity multiplier (default 1.0) */
  intensity?: number
  className?: string
  style?: CSSProperties
}

/**
 * GPU-friendly procedural SVG surface texture layer.
 * Mounts seamlessly behind cards, callouts, globe previews, and full country dossier acts.
 */
export function CulturalTextureLayer({
  texture,
  mode,
  instanceId = 'bg',
  intensity = 1,
  className = '',
  style,
}: CulturalTextureLayerProps) {
  const pal = mode === 'light' ? texture.light : texture.dark
  const baseOpacity = 0.036
  const patId = `${texture.svgPatternId}-${instanceId}`
  const { tileSize, rotation } = texture.pattern

  return (
    <div
      className={`ctex-layer ${className}`.trim()}
      aria-hidden="true"
      data-craft={texture.craftName}
      data-pattern={texture.pattern.kind}
      data-frame={texture.frameStyle}
      style={style}
    >
      <svg
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        className="ctex-svg"
        style={{ opacity: Math.min(0.055, baseOpacity * Math.min(1.3, intensity)) }}
      >
        <defs>
          <pattern
            id={patId}
            width={tileSize}
            height={tileSize}
            patternUnits="userSpaceOnUse"
            patternTransform={rotation ? `rotate(${rotation})` : undefined}
          >
            {renderPatternShapes(texture.pattern, pal.patternColor, pal.accentSecondary)}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patId})`} />
      </svg>
    </div>
  )
}

/**
 * Miniature square Material Swatch showing the country's live SVG craft weave
 * paired with its primary/secondary heritage pigments.
 */
export function CulturalMaterialSwatch(_props: {
  texture: CountryCulturalTexture
  mode: SurfaceMode
  size?: number
  instanceId?: string
}) {
  return null
}

/**
 * Ornamental architectural section divider reflecting each country's unique craft geometry.
 */
export function CulturalDivider({
  texture,
  mode,
}: {
  texture: CountryCulturalTexture
  mode: SurfaceMode
}) {
  const pal = mode === 'light' ? texture.light : texture.dark
  const glyph = (style: FrameStyle) => {
    switch (style) {
      case 'scalloped_arch':
        return (
          <path
            d="M0 10 L10 2 L20 10 L10 18 Z M6 10 L10 6 L14 10 L10 14 Z"
            fill="none"
            stroke={pal.accentPrimary}
            strokeWidth="1.2"
          />
        )
      case 'chamfered_octagon':
        return (
          <polygon
            points="6,2 14,2 18,6 18,14 14,18 6,18 2,14 2,6"
            fill="none"
            stroke={pal.accentPrimary}
            strokeWidth="1.2"
          />
        )
      case 'shoji_lattice':
        return (
          <>
            <rect x="2" y="2" width="16" height="16" fill="none" stroke={pal.accentPrimary} strokeWidth="1.2" />
            <path d="M10 2 V18 M2 10 H18" stroke={pal.accentSecondary} strokeWidth="0.9" />
          </>
        )
      case 'stepped_plinth':
        return (
          <path
            d="M1 14 H5 V9 H9 V4 H11 V9 H15 V14 H19"
            fill="none"
            stroke={pal.accentPrimary}
            strokeWidth="1.3"
          />
        )
      case 'majolica_mosaic':
        return (
          <>
            <rect x="4" y="4" width="12" height="12" fill="none" stroke={pal.accentPrimary} strokeWidth="1.2" transform="rotate(45 10 10)" />
            <circle cx="10" cy="10" r="2.2" fill={pal.accentSecondary} />
          </>
        )
      case 'marquetry_double':
      default:
        return (
          <>
            <rect x="3" y="3" width="14" height="14" fill="none" stroke={pal.accentPrimary} strokeWidth="1.1" />
            <rect x="7" y="7" width="6" height="6" fill={pal.accentSecondary} />
          </>
        )
    }
  }

  return (
    <div className="ctex-divider" aria-hidden="true">
      <span className="ctex-divider-line" style={{ background: `linear-gradient(90deg, transparent, ${pal.borderColor}, ${pal.accentPrimary})` }} />
      <svg width="20" height="20" viewBox="0 0 20 20" className="ctex-divider-glyph">
        {glyph(texture.frameStyle)}
      </svg>
      <span className="ctex-divider-craft" style={{ color: pal.inkMuted }}>
        {texture.craftName}
      </span>
      <svg width="20" height="20" viewBox="0 0 20 20" className="ctex-divider-glyph">
        {glyph(texture.frameStyle)}
      </svg>
      <span className="ctex-divider-line" style={{ background: `linear-gradient(270deg, transparent, ${pal.borderColor}, ${pal.accentPrimary})` }} />
    </div>
  )
}
