import { Image as ImageIcon, Film, Volume2 } from 'lucide-react'

export type MediaSlotKind = 'image' | 'video' | 'audio'
export type MediaSlotAspect = '16/10' | '3/2' | 'audio-bar' | 'global-audio'

export interface MediaSlotPlaceholderProps {
  /** Deterministic unique slot ID, e.g. IN-HERO-IMAGE-01, IN-VISITED-01, GLOBAL-AUDIO-00 */
  slotId: string
  /** Slot media kind */
  kind: MediaSlotKind
  /** Clean short badge label shown inside placeholder; defaults to slotId */
  badgeLabel?: string
  /** Short descriptive caption for Stage 4D/4E curators */
  label: string
  /** Optional secondary technical hint (e.g. "Sitar · Ambient Soundbar") */
  meta?: string
  /** Dimension-locked aspect ratio so zero CLS occurs in Stage 4E */
  aspect?: MediaSlotAspect
  /** Optional rank or Roman numeral stamp (e.g. "#01", "I") */
  stamp?: string
  /** Optional extra CSS class */
  className?: string
  /** Visual variant for global header/hub pill */
  compact?: boolean
}

/**
 * Deterministic, dimension-locked architectural blueprint placeholder slot
 * for Stage 4C skeletons. Guarantees zero layout shift (CLS = 0) when Stage 4E
 * mounts real photography, ambient video plates, and cultural audio playback.
 *
 * Exposes `data-slot-id` and `data-slot-kind="image|video|audio"`.
 */
export function MediaSlotPlaceholder({
  slotId,
  kind,
  badgeLabel,
  label,
  meta,
  aspect = kind === 'audio' ? 'audio-bar' : '16/10',
  stamp,
  className = '',
  compact = false,
}: MediaSlotPlaceholderProps) {
  const Icon = kind === 'video' ? Film : kind === 'audio' ? Volume2 : ImageIcon
  const kindText = kind === 'video' ? 'MOTION PLATE' : kind === 'audio' ? 'AUDIO SOUNDBAR' : 'ARCHIVAL PLATE'
  const aspectRatioCss =
    aspect === '3/2' ? '3 / 2' : aspect === '16/10' ? '16 / 10' : undefined

  if (kind === 'audio') {
    return (
      <div
        className={`msp-root msp-audio ${compact ? 'is-compact' : ''} ${className}`.trim()}
        data-slot-id={slotId}
        data-slot-kind="audio"
        data-slot-aspect={aspect}
        data-target-label={label}
        role="region"
        aria-label={`${label} (${slotId})`}
      >
        <div className="msp-audio-icon" aria-hidden="true">
          <Volume2 size={compact ? 14 : 16} />
        </div>

        <div className="msp-audio-copy">
          <div className="msp-audio-top">
            <span className="msp-badge">{badgeLabel ?? slotId}</span>
            {!compact && <span className="msp-kind-pill">AUDIO</span>}
          </div>
          <div className="msp-audio-label">{label}</div>
          {!compact && meta && <div className="msp-audio-meta">{meta}</div>}
        </div>

        {/* Deterministic static waveform blueprint bars (zero live audio playback in Stage 4C) */}
        <div className="msp-waveform" aria-hidden="true">
          {[32, 68, 46, 92, 58, 76, 38, 84, 52, 64, 42, 72].map((h, i) => (
            <span key={i} className="msp-wave-bar" style={{ height: `${h}%` }} />
          ))}
        </div>

        <span className="msp-audio-stage-tag">{compact ? '4E' : 'STAGE 4E'}</span>
      </div>
    )
  }

  return (
    <div
      className={`msp-root msp-frame is-${kind} ${className}`.trim()}
      data-slot-id={slotId}
      data-slot-kind={kind}
      data-slot-aspect={aspect}
      data-target-label={label}
      style={aspectRatioCss ? { aspectRatio: aspectRatioCss } : undefined}
      role="img"
      aria-label={`${label} — placeholder slot ${slotId}`}
    >
      {/* Subtle architectural drafting crosshairs & corner brackets */}
      <span className="msp-corner is-tl" aria-hidden="true" />
      <span className="msp-corner is-tr" aria-hidden="true" />
      <span className="msp-corner is-bl" aria-hidden="true" />
      <span className="msp-corner is-br" aria-hidden="true" />

      <div className="msp-frame-header">
        <span className="msp-badge">{badgeLabel ?? slotId}</span>
        {stamp ? (
          <span className="msp-stamp tabular-nums">{stamp}</span>
        ) : (
          <span className="msp-kind-pill">{kindText}</span>
        )}
      </div>

      <div className="msp-frame-center">
        <div className="msp-icon-ring" aria-hidden="true">
          <Icon size={kind === 'video' ? 22 : 20} strokeWidth={1.5} />
        </div>
        <div className="msp-frame-title">{label}</div>
        {meta && <div className="msp-frame-meta">{meta}</div>}
      </div>

      <div className="msp-frame-footer">
        <span className="msp-dim-tag tabular-nums">{aspect === '3/2' ? 'RATIO 3:2' : 'RATIO 16:10'}</span>
        <span className="msp-stage-tag">{kind === 'video' ? 'LOOP CLIP · 4E' : 'STILL PLATE · 4E'}</span>
      </div>
    </div>
  )
}
