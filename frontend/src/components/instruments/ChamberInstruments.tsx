export type ChamberInstrumentVariant =
  | 'bicameral_amphitheater'
  | 'majlis_rosette'
  | 'rotunda_ring'
  | 'kurultai_morph'
  | 'stepped_amphitheater'
  | 'shoji_chamber'
  | 'iwan_dome_plan'

export interface ChamberMetricItem {
  label: string
  seats: number
}

export interface ChamberInstrumentProps {
  variant: ChamberInstrumentVariant
  seats: number
  simpleMaj: number
  superMaj: number
  showThresholds: boolean
  chambers: ChamberMetricItem[]
  simpleLabel: string
  superLabel: string
  fullLabel: string
  nonElectoralBadge: string
  nonElectoralNote: string
  /** Optional Kazakhstan fusion state */
  isKazakhstan?: boolean
  kzAfter?: boolean
  onToggleKz?: (after: boolean) => void
}

interface SeatNode {
  x: number
  y: number
  r: number
  angleDeg: number
  tier: number
}

/**
 * Generates evenly distributed architectural amphitheater jewel-nodes
 * along curved semicircular / horseshoe gallery tiers.
 */
function buildArcSeats(
  cx: number,
  cy: number,
  radii: number[],
  totalNodes: number,
  startDeg = 188,
  endDeg = 352
): SeatNode[] {
  const weights = radii.map((r) => r)
  const sumW = weights.reduce((a, b) => a + b, 0) || 1
  const out: SeatNode[] = []
  let assigned = 0

  radii.forEach((radius, tIdx) => {
    const isLast = tIdx === radii.length - 1
    const count = isLast
      ? Math.max(4, totalNodes - assigned)
      : Math.max(4, Math.round((totalNodes * radius) / sumW))
    assigned += count
    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0.5 : i / (count - 1)
      const deg = startDeg + frac * (endDeg - startDeg)
      const rad = (deg * Math.PI) / 180
      out.push({
        x: cx + radius * Math.cos(rad),
        y: cy + radius * Math.sin(rad),
        r: radii.length > 3 ? 2.8 : 3.4,
        angleDeg: deg,
        tier: tIdx,
      })
    }
  })

  // Sort left-to-right angularly so Simple Majority / Two-Thirds sweep cleanly
  out.sort((a, b) => a.angleDeg - b.angleDeg || a.tier - b.tier)
  return out
}

function buildRingSeats(
  cx: number,
  cy: number,
  radius: number,
  count: number,
  startDeg = -90
): SeatNode[] {
  const out: SeatNode[] = []
  for (let i = 0; i < count; i++) {
    const deg = startDeg + (i * 360) / count
    const rad = (deg * Math.PI) / 180
    out.push({
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
      r: count > 44 ? 2.6 : 3.3,
      angleDeg: deg,
      tier: 0,
    })
  }
  return out
}

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(cx, cy, r, startDeg)
  const [x2, y2] = polar(cx, cy, r, endDeg)
  const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`
}

/**
 * 7 sculpted architectural & parliamentary seat visualizations.
 * ZERO rectangular wafer boxes, ZERO plain horizontal bar graphs, ZERO box grids!
 */
export function ChamberInstrument({
  variant,
  seats,
  simpleMaj,
  superMaj,
  showThresholds,
  chambers,
  simpleLabel,
  superLabel,
  fullLabel,
  nonElectoralBadge,
  nonElectoralNote,
  isKazakhstan = false,
  kzAfter = false,
  onToggleKz,
}: ChamberInstrumentProps) {
  const majFrac = seats > 0 ? Math.min(1, simpleMaj / seats) : 0.5
  const supFrac = seats > 0 ? Math.min(1, superMaj / seats) : 0.67
  const secondaryChamber = chambers.length > 1 ? chambers[1] : null

  // ── 1. UNBROKEN 360° ROYAL MAJLIS STAR-ROSETTE (SA, AE, QA, OM, KW, BH, BN) ──
  if (variant === 'majlis_rosette') {
    const cx = 130
    const cy = 130
    const outerNodes = buildRingSeats(cx, cy, 94, Math.min(36, Math.max(12, Math.round((seats || 40) / 4))))
    const innerNodes = buildRingSeats(cx, cy, 70, 12, -75)
    return (
      <div className="ci-root ci-rosette" data-chamber-instrument="majlis_rosette">
        <div className="ci-arch-canvas-wrap" dir="ltr">
          <svg
            viewBox="0 0 260 260"
            className="ci-sculpt-svg"
            role="img"
            aria-label={showThresholds ? `${seats}-seat circular chamber rosette` : `${seats}-seat unbroken 360° consultative majlis rosette`}
          >
            {/* Outer delicate filigree rings */}
            <circle cx={cx} cy={cy} r="108" fill="none" stroke="var(--tex-accent)" strokeOpacity="0.28" strokeWidth="1" />
            <circle cx={cx} cy={cy} r="94" fill="none" stroke="var(--tex-border)" strokeWidth="0.9" strokeDasharray="3 5" />
            <circle cx={cx} cy={cy} r="52" fill="color-mix(in srgb, var(--tex-accent) 9%, transparent)" stroke="var(--tex-accent)" strokeOpacity="0.48" strokeWidth="1.2" />

            {/* 12 carved radial star-rosette spokes */}
            {Array.from({ length: 12 }).map((_, i) => {
              const [x1, y1] = polar(cx, cy, 52, i * 30)
              const [x2, y2] = polar(cx, cy, 108, i * 30)
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--tex-accent)"
                  strokeOpacity={i % 3 === 0 ? 0.48 : 0.2}
                  strokeWidth={i % 3 === 0 ? 1.2 : 0.75}
                />
              )
            })}

            {/* 8-point subtle inner geometric star */}
            <polygon
              points={Array.from({ length: 16 })
                .map((_, i) => {
                  const [x, y] = polar(cx, cy, i % 2 === 0 ? 80 : 62, i * 22.5 - 90)
                  return `${x.toFixed(1)},${y.toFixed(1)}`
                })
                .join(' ')}
              fill="none"
              stroke="var(--tex-secondary)"
              strokeOpacity="0.32"
              strokeWidth="0.9"
            />

            {/* Unbroken illuminated seat-jewel constellation */}
            {outerNodes.map((n, i) => {
              const isMaj = showThresholds && i < Math.round(outerNodes.length * majFrac)
              const isSup = showThresholds && !isMaj && i < Math.round(outerNodes.length * supFrac)
              return (
                <circle
                  key={i}
                  cx={n.x}
                  cy={n.y}
                  r={n.r}
                  fill={showThresholds ? (isMaj ? 'var(--tex-accent)' : isSup ? 'var(--tex-secondary)' : 'var(--tex-border)') : 'var(--tex-accent)'}
                  fillOpacity={showThresholds ? (isMaj || isSup ? 0.96 : 0.48) : 0.88}
                />
              )
            })}
            {innerNodes.map((n, i) => (
              <circle key={`in-${i}`} cx={n.x} cy={n.y} r="2.2" fill="var(--tex-secondary)" fillOpacity="0.72" />
            ))}

            <text x={cx} y={cy - 4} textAnchor="middle" fill="var(--tex-ink)" fontSize="34" fontWeight="500" fontFamily="var(--font-country-display, var(--font-serif))">
              {seats > 0 ? seats : '—'}
            </text>
            <text x={cx} y={cy + 16} textAnchor="middle" fill="var(--tex-muted)" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="1.6">
              {showThresholds ? 'CHAMBER SEATS' : '360° MAJLIS'}
            </text>
          </svg>
        </div>

        {showThresholds ? (
          <div className="ci-sculpt-legend">
            <div><span className="ci-gem is-accent" /><strong className="tabular-nums">{simpleMaj}</strong><small>{simpleLabel}</small></div>
            <div><span className="ci-gem is-secondary" /><strong className="tabular-nums">{superMaj}</strong><small>{superLabel}</small></div>
            <div><span className="ci-gem is-muted" /><strong className="tabular-nums">{seats}</strong><small>{fullLabel}</small></div>
          </div>
        ) : (
          <div className="ci-consult-block">
            <span className="fm-kicker">{nonElectoralBadge}</span>
            <p className="fm-muted-copy">{nonElectoralNote}</p>
          </div>
        )}
      </div>
    )
  }

  // ── 2. INTERACTIVE TWO-RING-TO-ONE-RING 2026 KURULTAI MORPH (KZ + Central Asia) ──
  if (variant === 'kurultai_morph') {
    const cx = 180
    const cy = 128
    const majilisNodes = buildRingSeats(92, cy, 56, 26, -90)
    const senateNodes = buildRingSeats(258, cy, 42, 16, -90)
    const unifiedNodes = buildRingSeats(cx, cy, 80, 38, -90)
    const arcNodes = buildArcSeats(180, 178, [72, 96, 120, 144], Math.min(84, Math.max(36, Math.round((seats || 90) * 0.7))))
    const majCount = Math.round(arcNodes.length * majFrac)
    const supCount = Math.round(arcNodes.length * supFrac)

    return (
      <div className="ci-root ci-kurultai" data-chamber-instrument="kurultai_morph">
        {isKazakhstan && onToggleKz && (
          <div className="ci-fusion-toggle" role="group" aria-label="Kazakhstan before and after August 2026">
            <button type="button" className={`fm-tab-btn ${!kzAfter ? 'is-active' : ''}`} aria-pressed={!kzAfter} onClick={() => onToggleKz(false)}>
              Before Aug 2026 (148)
            </button>
            <button type="button" className={`fm-tab-btn ${kzAfter ? 'is-active' : ''}`} aria-pressed={kzAfter} onClick={() => onToggleKz(true)}>
              After Aug 2026 (145)
            </button>
          </div>
        )}

        <div className="ci-arch-canvas-wrap is-wide" dir="ltr">
          {isKazakhstan ? (
            <svg
              viewBox="0 0 360 250"
              className="ci-sculpt-svg"
              role="img"
              aria-label={kzAfter ? 'Unified 145-seat Kurultai circular chamber' : 'Two separate chambers: 98-seat Mäjilis and 50-seat Senate'}
            >
              {!kzAfter ? (
                <g className="ci-morph-group">
                  {/* Mäjilis ring (98) */}
                  <circle cx="92" cy={cy} r="68" fill="none" stroke="var(--tex-accent)" strokeOpacity="0.3" strokeWidth="1" />
                  <circle cx="92" cy={cy} r="44" fill="color-mix(in srgb, var(--tex-accent) 9%, transparent)" stroke="var(--tex-accent)" strokeOpacity="0.5" strokeWidth="1" />
                  {majilisNodes.map((n, i) => (
                    <circle key={`m-${i}`} cx={n.x} cy={n.y} r="2.9" fill="var(--tex-accent)" />
                  ))}
                  <text x="92" y={cy - 2} textAnchor="middle" fill="var(--tex-ink)" fontSize="26" fontWeight="600" fontFamily="var(--font-country-display, var(--font-serif))">98</text>
                  <text x="92" y={cy + 14} textAnchor="middle" fill="var(--tex-muted)" fontSize="8" fontFamily="JetBrains Mono, monospace">MÄJILIS</text>

                  {/* Confluence bridge arrow */}
                  <line x1="166" y1={cy} x2="200" y2={cy} stroke="var(--tex-accent)" strokeDasharray="3 4" strokeWidth="1.2" />
                  <circle cx="183" cy={cy} r="3" fill="var(--tex-secondary)" />

                  {/* Senate ring (50) */}
                  <circle cx="258" cy={cy} r="54" fill="none" stroke="var(--tex-secondary)" strokeOpacity="0.32" strokeWidth="1" />
                  <circle cx="258" cy={cy} r="31" fill="color-mix(in srgb, var(--tex-secondary) 10%, transparent)" stroke="var(--tex-secondary)" strokeOpacity="0.55" strokeWidth="1" />
                  {senateNodes.map((n, i) => (
                    <circle key={`s-${i}`} cx={n.x} cy={n.y} r="2.8" fill="var(--tex-secondary)" />
                  ))}
                  <text x="258" y={cy - 2} textAnchor="middle" fill="var(--tex-ink)" fontSize="22" fontWeight="600" fontFamily="var(--font-country-display, var(--font-serif))">50</text>
                  <text x="258" y={cy + 13} textAnchor="middle" fill="var(--tex-muted)" fontSize="7.5" fontFamily="JetBrains Mono, monospace">SENATE</text>
                  <text x="180" y="232" textAnchor="middle" fill="var(--tex-muted)" fontSize="9" fontFamily="JetBrains Mono, monospace" letterSpacing="1.2">148 STATUTORY SEATS · BICAMERAL</text>
                </g>
              ) : (
                <g className="ci-morph-group">
                  <circle cx={cx} cy={cy} r="96" fill="none" stroke="var(--tex-accent)" strokeOpacity="0.32" strokeWidth="1.2" />
                  <circle cx={cx} cy={cy} r="80" fill="none" stroke="var(--tex-secondary)" strokeOpacity="0.26" strokeWidth="0.9" strokeDasharray="4 4" />
                  <circle cx={cx} cy={cy} r="58" fill="color-mix(in srgb, var(--tex-accent) 11%, transparent)" stroke="var(--tex-accent)" strokeOpacity="0.65" strokeWidth="1.4" />
                  {unifiedNodes.map((n, i) => (
                    <circle
                      key={`u-${i}`}
                      cx={n.x}
                      cy={n.y}
                      r="3.2"
                      fill={i < Math.round(unifiedNodes.length * 0.51) ? 'var(--tex-accent)' : 'var(--tex-secondary)'}
                    />
                  ))}
                  <text x={cx} y={cy - 4} textAnchor="middle" fill="var(--tex-ink)" fontSize="38" fontWeight="600" fontFamily="var(--font-country-display, var(--font-serif))">145</text>
                  <text x={cx} y={cy + 17} textAnchor="middle" fill="var(--tex-muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1.4">KURULTAI · UNICAMERAL</text>
                  <text x={cx} y="238" textAnchor="middle" fill="var(--tex-accent)" fontSize="8.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1.2">UNIFIED SINGLE RING (−3 SEATS)</text>
                </g>
              )}
            </svg>
          ) : (
            <svg viewBox="0 0 360 212" className="ci-sculpt-svg" role="img" aria-label={`Curved chamber amphitheater representing ${seats} seats`}>
              {[72, 96, 120, 144].map((r) => (
                <path key={r} d={arcPath(180, 178, r, 186, 354)} fill="none" stroke="var(--tex-border)" strokeWidth="0.8" strokeOpacity="0.65" />
              ))}
              {arcNodes.map((n, i) => (
                <circle
                  key={i}
                  cx={n.x}
                  cy={n.y}
                  r={n.r}
                  fill={showThresholds ? (i < majCount ? 'var(--tex-accent)' : i < supCount ? 'var(--tex-secondary)' : 'var(--tex-border)') : 'var(--tex-accent)'}
                />
              ))}
              <text x="180" y="160" textAnchor="middle" fill="var(--tex-ink)" fontSize="34" fontWeight="500" fontFamily="var(--font-country-display, var(--font-serif))">
                {seats > 0 ? seats : '—'}
              </text>
              <text x="180" y="178" textAnchor="middle" fill="var(--tex-muted)" fontSize="8" fontFamily="JetBrains Mono, monospace" letterSpacing="1.4">
                {showThresholds ? fullLabel.toUpperCase().slice(0, 18) : 'CONSULTATIVE'}
              </text>
            </svg>
          )}
        </div>

        {isKazakhstan && (
          <p className="fm-muted-copy">
            {kzAfter
              ? 'After Aug 2026: One unified 145-seat unicameral Kurultai (−3 statutory seats).'
              : 'Before Aug 2026: Two separate chambers totaling 148 seats (98 Mäjilis + 50 Senate).'}
          </p>
        )}
        {showThresholds ? (
          <div className="ci-sculpt-legend">
            <div><span className="ci-gem is-accent" /><strong className="tabular-nums">{simpleMaj}</strong><small>{simpleLabel}</small></div>
            <div><span className="ci-gem is-secondary" /><strong className="tabular-nums">{superMaj}</strong><small>{superLabel}</small></div>
            <div><span className="ci-gem is-muted" /><strong className="tabular-nums">{seats}</strong><small>{fullLabel}</small></div>
          </div>
        ) : (
          <p className="fm-muted-copy">{nonElectoralBadge} — {nonElectoralNote}</p>
        )}
      </div>
    )
  }

  // ── 3. PRECISION ILLUMINATED ROTUNDA RING (SG, IL, TR, CY, GE, AM, MY) ──
  if (variant === 'rotunda_ring') {
    const cx = 132
    const cy = 132
    const ringNodes = buildArcSeats(cx, cy, [82, 98], Math.min(64, Math.max(20, Math.round((seats || 60) * 0.65))), 135, 405)
    const majIdx = Math.round(ringNodes.length * majFrac)
    const supIdx = Math.round(ringNodes.length * supFrac)
    const majAngle = 135 + 270 * majFrac
    const supAngle = 135 + 270 * supFrac
    const [m1x, m1y] = polar(cx, cy, 66, majAngle)
    const [m2x, m2y] = polar(cx, cy, 110, majAngle)
    const [s1x, s1y] = polar(cx, cy, 68, supAngle)
    const [s2x, s2y] = polar(cx, cy, 110, supAngle)

    return (
      <div className="ci-root ci-rotunda" data-chamber-instrument="rotunda_ring">
        <div className="ci-arch-canvas-wrap" dir="ltr">
          <svg viewBox="0 0 264 252" className="ci-sculpt-svg" role="img" aria-label={`Illuminated rotunda seating ring for ${seats} seats`}>
            <path d={arcPath(cx, cy, 108, 135, 405)} fill="none" stroke="var(--tex-border)" strokeWidth="1" />
            <path d={arcPath(cx, cy, 66, 135, 405)} fill="none" stroke="var(--tex-accent)" strokeOpacity="0.35" strokeWidth="1.2" />
            {showThresholds && (
              <>
                <line x1={m1x} y1={m1y} x2={m2x} y2={m2y} stroke="var(--tex-accent)" strokeWidth="2" />
                <line x1={s1x} y1={s1y} x2={s2x} y2={s2y} stroke="var(--tex-secondary)" strokeWidth="1.6" strokeDasharray="3 2" />
              </>
            )}
            {ringNodes.map((n, i) => (
              <circle
                key={i}
                cx={n.x}
                cy={n.y}
                r={n.r}
                fill={showThresholds ? (i < majIdx ? 'var(--tex-accent)' : i < supIdx ? 'var(--tex-secondary)' : 'var(--tex-border)') : 'var(--tex-accent)'}
                fillOpacity={showThresholds && i >= supIdx ? 0.5 : 0.94}
              />
            ))}
            <circle cx={cx} cy={cy} r="50" fill="color-mix(in srgb, var(--tex-accent) 8%, transparent)" stroke="var(--tex-border)" strokeWidth="0.9" />
            <text x={cx} y={cy - 2} textAnchor="middle" fill="var(--tex-ink)" fontSize="34" fontWeight="600" fontFamily="var(--font-country-display, var(--font-serif))">
              {seats > 0 ? seats : '—'}
            </text>
            <text x={cx} y={cy + 16} textAnchor="middle" fill="var(--tex-muted)" fontSize="7.5" fontFamily="JetBrains Mono, monospace" letterSpacing="1.4">
              ROTUNDA PLAN
            </text>
          </svg>
        </div>
        {showThresholds ? (
          <div className="ci-sculpt-legend">
            <div><span className="ci-gem is-accent" /><strong className="tabular-nums">{simpleMaj}</strong><small>{simpleLabel}</small></div>
            <div><span className="ci-gem is-secondary" /><strong className="tabular-nums">{superMaj}</strong><small>{superLabel}</small></div>
          </div>
        ) : (
          <div className="ci-consult-block">
            <span className="fm-kicker">{nonElectoralBadge}</span>
            <p className="fm-muted-copy">{nonElectoralNote}</p>
          </div>
        )}
      </div>
    )
  }

  // ── 4. DUAL-HOUSE CONCENTRIC BICAMERAL AMPHITHEATER (IN, ID, PH, BD, VN, TH, JO, JP, KR, BT, IR, PK…) ──
  // Shared high-craft sculptural semicircular jewel-constellation with distinct architectural framing per variant!
  const isOctagonal = variant === 'iwan_dome_plan'
  const isStepped = variant === 'stepped_amphitheater'
  const isShoji = variant === 'shoji_chamber'
  const cx = 190
  const cy = 196
  const innerRadii = isStepped ? [74, 96, 118] : isShoji ? [78, 100, 122, 144] : [76, 98, 120, 142]
  const outerHouseRadius = 166
  const seatNodes = buildArcSeats(
    cx,
    cy,
    innerRadii,
    Math.min(126, Math.max(28, Math.round((seats || 60) * (seats > 250 ? 0.24 : 0.72)))),
    186,
    354
  )
  const upperNodes = secondaryChamber && secondaryChamber.seats > 0
    ? buildArcSeats(cx, cy, [outerHouseRadius], Math.min(44, Math.max(12, Math.round(secondaryChamber.seats * 0.22))), 192, 348)
    : []

  const majNodeCutoff = Math.round(seatNodes.length * majFrac)
  const supNodeCutoff = Math.round(seatNodes.length * supFrac)
  const majDeg = 186 + (354 - 186) * majFrac
  const supDeg = 186 + (354 - 186) * supFrac
  const [m1x, m1y] = polar(cx, cy, 56, majDeg)
  const [m2x, m2y] = polar(cx, cy, 152, majDeg)
  const [s1x, s1y] = polar(cx, cy, 56, supDeg)
  const [s2x, s2y] = polar(cx, cy, 152, supDeg)

  return (
    <div className={`ci-root ci-amphitheater is-${variant}`} data-chamber-instrument={variant}>
      <div className="ci-arch-canvas-wrap is-wide" dir="ltr">
        <svg
          viewBox="0 0 380 232"
          className="ci-sculpt-svg"
          role="img"
          aria-label={`Architectural amphitheater chamber visualization for ${seats} seats`}
        >
          {/* Optional subtle architectural frame outline matching chamber family */}
          {isOctagonal && (
            <polygon
              points="190,12 316,58 366,196 14,196 64,58"
              fill="none"
              stroke="var(--tex-accent)"
              strokeOpacity="0.24"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          )}

          {/* Concentric sculpted gallery tier arcs */}
          {innerRadii.map((r) => (
            <path
              key={r}
              d={arcPath(cx, cy, r, 184, 356)}
              fill="none"
              stroke={isStepped ? 'var(--tex-accent)' : 'var(--tex-border)'}
              strokeOpacity={isStepped ? 0.34 : 0.72}
              strokeWidth={isStepped ? 1.05 : 0.85}
            />
          ))}

          {/* Outer concentric upper-chamber gallery for bicameral parliaments */}
          {upperNodes.length > 0 && (
            <>
              <path
                d={arcPath(cx, cy, outerHouseRadius, 190, 350)}
                fill="none"
                stroke="var(--tex-secondary)"
                strokeOpacity="0.28"
                strokeWidth="0.9"
                strokeDasharray="3 4"
              />
              {upperNodes.map((n, idx) => (
                <circle
                  key={`up-${idx}`}
                  cx={n.x}
                  cy={n.y}
                  r="2.2"
                  fill="var(--tex-secondary)"
                  fillOpacity="0.58"
                />
              ))}
            </>
          )}

          {/* Threshold radial sightline rays (Simple Majority & Two-Thirds) */}
          {showThresholds && (
            <>
              <line x1={m1x} y1={m1y} x2={m2x} y2={m2y} stroke="var(--tex-accent)" strokeWidth="1.6" strokeDasharray="3 2" opacity="0.88" />
              <line x1={s1x} y1={s1y} x2={s2x} y2={s2y} stroke="var(--tex-secondary)" strokeWidth="1.5" strokeDasharray="2 3" opacity="0.82" />
            </>
          )}

          {/* Sculpted glowing architectural seat-jewel constellation */}
          {seatNodes.map((n, idx) => {
            const fill = !showThresholds
              ? 'var(--tex-accent)'
              : idx < majNodeCutoff
                ? 'var(--tex-accent)'
                : idx < supNodeCutoff
                  ? 'var(--tex-secondary)'
                  : 'var(--tex-border)'
            const op = !showThresholds ? 0.82 : idx < supNodeCutoff ? 0.94 : 0.45
            return (
              <circle
                key={idx}
                cx={n.x}
                cy={n.y}
                r={isShoji ? n.r * 0.95 : n.r}
                fill={fill}
                fillOpacity={op}
              />
            )
          })}

          {/* Central Brass Speaker / Podium Plinth */}
          <path
            d={arcPath(cx, cy, 52, 180, 360)}
            fill="color-mix(in srgb, var(--tex-accent) 10%, transparent)"
            stroke="var(--tex-accent)"
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
          <line x1={cx - 148} y1={cy} x2={cx + 148} y2={cy} stroke="var(--tex-border)" strokeWidth="1" />

          <text
            x={cx}
            y={cy - 14}
            textAnchor="middle"
            fill="var(--tex-ink)"
            fontSize="36"
            fontWeight="500"
            fontFamily="var(--font-country-display, var(--font-serif))"
          >
            {seats > 0 ? seats : '—'}
          </text>
          <text
            x={cx}
            y={cy + 16}
            textAnchor="middle"
            fill="var(--tex-muted)"
            fontSize="8.5"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.6"
          >
            {secondaryChamber
              ? `${chambers[0]?.seats ?? seats} · ${secondaryChamber.seats} BICAMERAL`
              : showThresholds
                ? fullLabel.toUpperCase().slice(0, 22)
                : 'CONSULTATIVE CHAMBER'}
          </text>
        </svg>
      </div>

      {showThresholds ? (
        <div className="ci-sculpt-legend">
          <div><span className="ci-gem is-accent" /><strong className="tabular-nums">{simpleMaj}</strong><small>{simpleLabel}</small></div>
          <div><span className="ci-gem is-secondary" /><strong className="tabular-nums">{superMaj}</strong><small>{superLabel}</small></div>
          <div><span className="ci-gem is-muted" /><strong className="tabular-nums">{seats}</strong><small>{fullLabel}</small></div>
        </div>
      ) : (
        <div className="ci-consult-block">
          <span className="fm-kicker">{nonElectoralBadge}</span>
          <p className="fm-muted-copy">{nonElectoralNote}</p>
        </div>
      )}
    </div>
  )
}
