import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { VideoClipMeta } from '../countries/countryMediaResolver'

export interface LivingMotionFilmStageProps {
  iso2: string
  countryName: string
  clip?: VideoClipMeta
  fallbackImageUrl: string
  fallbackTitle: string
  fallbackCredit?: string
  accentHex: string
  reduced?: boolean
}

/**
 * Prominent un-dimmed 16:9 Living Motion Film Stage (max-width: 1080px).
 * - If `clip.isVerifiedScenic === true`, plays the verified local `.webm` loop.
 * - Otherwise renders a living multi-layer Optical Cinema Motion Stage
 *   (parallax Ken-Burns pan/zoom + drifting atmospheric light rays over the
 *   country's 1080p architectural/landscape plate) so ZERO off-topic videos
 *   ever appear on any of the 48 country pages.
 */
export function LivingMotionFilmStage({
  iso2,
  countryName,
  clip,
  fallbackImageUrl,
  fallbackTitle,
  fallbackCredit,
  accentHex,
  reduced = false,
}: LivingMotionFilmStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [paused, setPaused] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)

  useEffect(() => {
    setPaused(false)
    setVideoFailed(false)
  }, [iso2])

  const useRealVideo = Boolean(clip && clip.isVerifiedScenic && clip.fileUrl && !videoFailed)
  const isAnimating = !paused && !reduced

  useEffect(() => {
    const el = videoRef.current
    if (!el || !useRealVideo) return
    if (paused || reduced) {
      el.pause()
    } else {
      const p = el.play()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    }
  }, [paused, reduced, useRealVideo])

  const captionTitle = useRealVideo && clip?.title ? clip.title : fallbackTitle
  const captionCredit = useRealVideo && clip
    ? `${clip.author} · ${clip.license}`
    : fallbackCredit || 'Wikimedia Commons'

  return (
    <div
      className="lmf-root"
      data-living-motion-film={iso2}
      data-film-mode={useRealVideo ? 'verified-video' : 'optical-cinema-stage'}
      data-film-paused={paused ? 'true' : 'false'}
    >
      <div className="lmf-frame">
        {useRealVideo && clip ? (
          <video
            ref={videoRef}
            src={clip.fileUrl}
            poster={fallbackImageUrl}
            autoPlay={!reduced}
            muted
            loop
            playsInline
            preload="metadata"
            className="lmf-video"
            data-verified-video={iso2}
            onError={() => setVideoFailed(true)}
          />
        ) : (
          <div className={`lmf-optical ${isAnimating ? 'is-playing' : 'is-paused'}`} aria-label={captionTitle}>
            <img
              src={fallbackImageUrl}
              alt={captionTitle}
              className="lmf-optical-base"
              loading="eager"
              decoding="async"
            />
            <div className="lmf-optical-depth" aria-hidden="true">
              <img src={fallbackImageUrl} alt="" className="lmf-optical-echo" aria-hidden="true" />
            </div>
            <div
              className="lmf-light-rays"
              aria-hidden="true"
              style={{
                background: `linear-gradient(118deg, transparent 15%, ${accentHex}28 42%, rgba(255,255,255,0.22) 50%, ${accentHex}18 58%, transparent 82%)`,
              }}
            />
            <div className="lmf-sheen" aria-hidden="true" />
          </div>
        )}

        <div className="lmf-topbar">
          <span className="lmf-badge">
            <span
              className={`lmf-badge-dot ${isAnimating ? 'is-live' : ''}`}
              style={{ background: accentHex }}
              aria-hidden="true"
            />
            <span>LIVING MOTION FILM</span>
          </span>

          <button
            type="button"
            className="lmf-toggle"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? `Play ${countryName} motion film` : `Pause ${countryName} motion film`}
            aria-pressed={paused}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            <span>{paused ? 'Play' : 'Pause'}</span>
          </button>
        </div>
      </div>

      <figcaption className="lmf-caption">
        <div className="lmf-caption-main">
          <span className="lmf-caption-title">{captionTitle}</span>
          <span className="lmf-caption-meta">
            {useRealVideo && clip
              ? `${clip.width}×${clip.height} · ${Math.round(clip.durationSec)}s loop`
              : `Optical Cinema Stage · 16:9 Parallax Motion`}
          </span>
        </div>
        <span className="as-credit-mini">{captionCredit}</span>
      </figcaption>
    </div>
  )
}
