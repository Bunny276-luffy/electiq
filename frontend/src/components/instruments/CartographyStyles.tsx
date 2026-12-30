import type { buildCountryProjection } from '../formations/formationShared'

export type CartographyStyleVariant =
  | 'blueprint_cadastre'
  | 'compass_medallion'
  | 'contour_rings'
  | 'hanko_ink'
  | 'steppe_meridian'
  | 'dotted_matrix'

interface StyledTerritoryMapProps {
  styleVariant: CartographyStyleVariant
  iso2: string
  countryName: string
  capitalLabel: string
  coords?: { lat: number; lon: number } | null
  proj: ReturnType<typeof buildCountryProjection>
}

/**
 * 6 genuinely distinct cartographic map renderings (all strictly LTR bidi-isolated
 * so RTL locales never mirror geographic borders!).
 */
export function StyledTerritoryMap({
  styleVariant,
  iso2,
  countryName,
  capitalLabel,
  coords,
  proj,
}: StyledTerritoryMapProps) {
  if (!proj) return null
  const patId = `carto-pat-${iso2.toLowerCase()}-${styleVariant}`
  const cx = proj.W / 2
  const cy = proj.H / 2
  const latStr = coords ? `${coords.lat.toFixed(2)}°N` : ''
  const lonStr = coords ? `${coords.lon.toFixed(2)}°E` : ''

  return (
    <div
      dir="ltr"
      className={`ct-map-wrap sgs-geo-ltr-wrap is-${styleVariant}`}
      data-cartography-style={styleVariant}
      style={{ unicodeBidi: 'isolate' }}
    >
      <svg
        viewBox={`0 0 ${proj.W} ${proj.H}`}
        className="ct-map-svg sgs-geo-svg"
        style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
        role="img"
        aria-label={`Cartographic silhouette of ${countryName} marking capital ${capitalLabel}`}
      >
        <defs>
          {styleVariant === 'blueprint_cadastre' && (
            <pattern id={patId} width="26" height="26" patternUnits="userSpaceOnUse">
              <path d="M26 0 H0 V26" fill="none" stroke="var(--tex-border)" strokeWidth="0.7" />
            </pattern>
          )}
          {styleVariant === 'dotted_matrix' && (
            <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="1.35" fill="var(--tex-accent)" fillOpacity="0.48" />
            </pattern>
          )}
        </defs>

        {/* Style-specific background framing */}
        {styleVariant === 'blueprint_cadastre' && (
          <>
            <rect x="8" y="8" width={proj.W - 16} height={proj.H - 16} fill={`url(#${patId})`} stroke="var(--tex-accent)" strokeWidth="1" strokeOpacity="0.45" />
            <line x1={proj.capX} y1="8" x2={proj.capX} y2={proj.H - 8} stroke="var(--tex-accent)" strokeWidth="0.8" strokeDasharray="3 5" opacity="0.55" />
            <line x1="8" y1={proj.capY} x2={proj.W - 8} y2={proj.capY} stroke="var(--tex-accent)" strokeWidth="0.8" strokeDasharray="3 5" opacity="0.55" />
            <text x="18" y="28" fill="var(--tex-accent)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
              {countryName.toUpperCase()}
            </text>
            {coords && (
              <text x={proj.W - 18} y={proj.H - 18} textAnchor="end" fill="var(--tex-muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                {latStr} · {lonStr}
              </text>
            )}
          </>
        )}

        {styleVariant === 'compass_medallion' && (
          <>
            <circle cx={cx} cy={cy} r="184" fill="none" stroke="var(--tex-accent)" strokeWidth="1.4" />
            <circle cx={cx} cy={cy} r="172" fill="none" stroke="var(--tex-border)" strokeWidth="0.9" strokeDasharray="3 6" />
            {Array.from({ length: 24 }).map((_, i) => {
              const a = (i * 15 * Math.PI) / 180
              const r1 = i % 6 === 0 ? 166 : 176
              const r2 = 184
              return (
                <line
                  key={i}
                  x1={cx + r1 * Math.cos(a)}
                  y1={cy + r1 * Math.sin(a)}
                  x2={cx + r2 * Math.cos(a)}
                  y2={cy + r2 * Math.sin(a)}
                  stroke="var(--tex-accent)"
                  strokeWidth={i % 6 === 0 ? 1.8 : 0.9}
                />
              )
            })}
            <text x={cx} y={cy - 189} textAnchor="middle" fill="var(--tex-accent)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">N</text>
            <text x={cx} y={cy + 197} textAnchor="middle" fill="var(--tex-accent)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">S</text>
          </>
        )}

        {styleVariant === 'contour_rings' && (
          <>
            <ellipse cx={cx} cy={cy} rx="210" ry="152" fill="none" stroke="var(--tex-accent)" strokeOpacity="0.18" strokeWidth="1" />
            <ellipse cx={cx} cy={cy} rx="172" ry="122" fill="none" stroke="var(--tex-secondary)" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="5 5" />
            <ellipse cx={cx} cy={cy} rx="134" ry="92" fill="none" stroke="var(--tex-accent)" strokeOpacity="0.28" strokeWidth="1" />
          </>
        )}

        {styleVariant === 'steppe_meridian' && (
          <>
            {[72, 138, 204, 270, 336].map((y) => (
              <line key={y} x1="12" y1={y} x2={proj.W - 12} y2={y} stroke="var(--tex-border)" strokeWidth="0.9" strokeDasharray="2 7" />
            ))}
            {coords && (
              <text x="16" y="28" fill="var(--tex-muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1">
                {latStr} · {lonStr}
              </text>
            )}
          </>
        )}

        {/* Main country silhouette rendered according to style */}
        {styleVariant === 'contour_rings' && (
          <path
            d={proj.pathD}
            fill="none"
            stroke="var(--tex-secondary)"
            strokeWidth="8"
            strokeOpacity="0.18"
            strokeLinejoin="round"
          />
        )}

        <path
          d={proj.pathD}
          fill={
            styleVariant === 'dotted_matrix'
              ? `url(#${patId})`
              : styleVariant === 'hanko_ink'
                ? 'color-mix(in srgb, var(--tex-ink) 7%, transparent)'
                : 'color-mix(in srgb, var(--tex-accent) 14%, transparent)'
          }
          stroke={styleVariant === 'hanko_ink' ? 'var(--tex-ink)' : 'var(--tex-accent)'}
          strokeWidth={styleVariant === 'hanko_ink' ? 2.4 : styleVariant === 'blueprint_cadastre' ? 1.8 : 2.1}
          strokeLinejoin="round"
        />

        {styleVariant === 'dotted_matrix' && (
          <path
            d={proj.pathD}
            fill="none"
            stroke="var(--tex-secondary)"
            strokeWidth="0.9"
            strokeDasharray="2 4"
            opacity="0.7"
          />
        )}

        {/* Hanko square vermilion/accent stamp for East Asia */}
        {styleVariant === 'hanko_ink' && (
          <g transform={`translate(${proj.W - 86}, 28)`}>
            <rect width="48" height="48" rx="4" fill="var(--tex-accent)" fillOpacity="0.12" stroke="var(--tex-accent)" strokeWidth="2" />
            <text x="24" y="31" textAnchor="middle" fill="var(--tex-accent)" fontSize="16" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              {iso2}
            </text>
          </g>
        )}

        {/* Capital marker */}
        <g>
          <circle cx={proj.capX} cy={proj.capY} r="10" fill="none" stroke="var(--tex-secondary)" strokeWidth="1.2" opacity="0.75" />
          <circle cx={proj.capX} cy={proj.capY} r="4.2" fill="var(--tex-accent)" />
          <line
            x1={proj.capX}
            y1={proj.capY}
            x2={Math.min(proj.W - 135, proj.capX + 48)}
            y2={Math.max(42, proj.capY - 30)}
            stroke="var(--tex-muted)"
            strokeWidth="1"
          />
          <text
            x={Math.min(proj.W - 128, proj.capX + 54)}
            y={Math.max(38, proj.capY - 26)}
            fill="var(--tex-ink)"
            fontSize="11.5"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.1"
          >
            {capitalLabel.toUpperCase()}
          </text>
        </g>
      </svg>
    </div>
  )
}
