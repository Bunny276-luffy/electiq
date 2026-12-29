import { useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatPrimarySeats, formatVotingAge } from '../../data/electoralData'
import { getCountryArt } from '../../data/countryArtManifest'
import { SubregionBackdrop } from '../SubregionBackdrop'
import type { CountryRecord } from '../../types/electiq'

interface MeridianSplitComparatorProps {
  left: CountryRecord
  right: CountryRecord
}

function MiniHemicycle({ seats, color }: { seats: number; color: string }) {
  const n = Math.max(12, Math.min(72, Math.round(seats / 8) || 24))
  const dots = Array.from({ length: n }, (_, i) => {
    const row = i % 3
    const col = Math.floor(i / 3)
    const cols = Math.ceil(n / 3)
    const angle = cols <= 1 ? Math.PI / 2 : Math.PI - (col / (cols - 1)) * Math.PI
    const r = 24 + row * 11
    return {
      x: 68 + r * Math.cos(angle),
      y: 62 - r * Math.sin(angle),
    }
  })

  return (
    <svg viewBox="0 0 136 70" className="meridian-mini-hemi" aria-hidden="true">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="2.6" fill={color} opacity="0.92" />
      ))}
    </svg>
  )
}

function logSeatPct(country: CountryRecord): number {
  const seats = country.legislature.elected_seats ?? country.legislature.ipu_raw_seats ?? 0
  if (seats <= 0) return 0
  return Math.max(8, Math.min(100, Math.round((Math.log10(seats + 1) / Math.log10(3001)) * 100)))
}

/**
 * Dual-Viewport Meridian Split Comparator.
 * Drag the vertical Center Meridian Handle to collide and compare two nations'
 * architectural material worlds, hemicycle schematics, and log seat scales.
 */
export function MeridianSplitComparator({ left, right }: MeridianSplitComparatorProps) {
  const [splitPct, setSplitPct] = useState(50)
  const boxRef = useRef<HTMLDivElement>(null)
  const leftArt = getCountryArt(left)
  const rightArt = getCountryArt(right)

  const handlePointerDrag = (clientX: number) => {
    if (!boxRef.current) return
    const rect = boxRef.current.getBoundingClientRect()
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100
    setSplitPct(Math.max(18, Math.min(82, Math.round(pct))))
  }

  return (
    <div
      ref={boxRef}
      className="meridian-stage"
      aria-label={`Meridian split comparator: ${left.name} vs ${right.name}`}
      onPointerMove={(e) => {
        if (e.buttons === 1) handlePointerDrag(e.clientX)
      }}
    >
      {/* RIGHT WORLD (Base layer) */}
      <div
        className="meridian-pane is-right"
        style={{ background: rightArt.heroGradient }}
      >
        <SubregionBackdrop
          engine={rightArt.shaderEngine}
          primaryColor={rightArt.accentDark}
          secondaryColor={rightArt.secondaryHex}
        />
        <div className="meridian-pane-inner is-align-right">
          <div className="meridian-country-row">
            <span className="meridian-kicker">{right.subregion} · {right.emb.emb_model}</span>
            <img src={right.images.flag.url} alt="" className="meridian-flag" />
          </div>
          <Link to={`/country/${right.iso2}`} className="meridian-title" style={{ fontFamily: rightArt.displayFont }}>
            {right.name}
          </Link>
          <div className="meridian-material">{right.emb.name}</div>

          <MiniHemicycle
            seats={right.legislature.elected_seats ?? right.legislature.ipu_raw_seats ?? 0}
            color={rightArt.accentDark}
          />

          <div className="meridian-stats">
            <div>
              <span>Seats</span>
              <strong className="tabular-nums">{formatPrimarySeats(right)}</strong>
            </div>
            <div>
              <span>Voting Age</span>
              <strong className="tabular-nums">{formatVotingAge(right)}</strong>
            </div>
            <div className="meridian-log-bar">
              <span>Log Seat Scale</span>
              <div className="meridian-bar-track">
                <div style={{ width: `${logSeatPct(right)}%`, background: rightArt.accentDark }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LEFT WORLD (Clipped overlay driven by Center Meridian Handle) */}
      <div
        className="meridian-pane is-left"
        style={{
          background: leftArt.heroGradient,
          clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
        }}
      >
        <SubregionBackdrop
          engine={leftArt.shaderEngine}
          primaryColor={leftArt.accentDark}
          secondaryColor={leftArt.secondaryHex}
        />
        <div className="meridian-pane-inner">
          <div className="meridian-country-row">
            <img src={left.images.flag.url} alt="" className="meridian-flag" />
            <span className="meridian-kicker">{left.subregion} · {left.emb.emb_model}</span>
          </div>
          <Link to={`/country/${left.iso2}`} className="meridian-title" style={{ fontFamily: leftArt.displayFont }}>
            {left.name}
          </Link>
          <div className="meridian-material">{left.emb.name}</div>

          <MiniHemicycle
            seats={left.legislature.elected_seats ?? left.legislature.ipu_raw_seats ?? 0}
            color={leftArt.accentDark}
          />

          <div className="meridian-stats">
            <div>
              <span>Seats</span>
              <strong className="tabular-nums">{formatPrimarySeats(left)}</strong>
            </div>
            <div>
              <span>Voting Age</span>
              <strong className="tabular-nums">{formatVotingAge(left)}</strong>
            </div>
            <div className="meridian-log-bar">
              <span>Log Seat Scale</span>
              <div className="meridian-bar-track">
                <div style={{ width: `${logSeatPct(left)}%`, background: leftArt.accentDark }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vertical Center Meridian Divider Handle */}
      <div className="meridian-divider" style={{ left: `${splitPct}%` }} aria-hidden="true">
        <div className="meridian-handle-knob">
          <MoveHorizontal size={15} />
        </div>
      </div>

      {/* Accessible Keyboard & Touch Range Overlay */}
      <input
        type="range"
        min={18}
        max={82}
        value={splitPct}
        onChange={(e) => setSplitPct(Number(e.target.value))}
        className="meridian-range-overlay"
        aria-label="Drag center meridian handle to compare material worlds"
      />
    </div>
  )
}
