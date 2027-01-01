import { motion } from 'framer-motion'
import type { ResolvedPhoto } from '../countries/countryMediaResolver'
import { KineticDisplayTitle, KineticEditorialProse } from '../KineticTypography'

export interface SplitHorizonPanoramaStageProps {
  capital: string
  capitalStory: string
  overview: string
  scripts: string
  languagesLabel: string
  bestSeason: string
  leadPhoto: ResolvedPhoto
  videoUrl?: string
  archetype: string
  countryIso2: string
  reduced?: boolean
}

/**
 * Exhibition Engine 8 — SplitHorizonPanoramaStage (Dedicated Page 02 Capital Stage)
 * Varies architectural composition distinctly per country archetype:
 *   - horizon: Top full-width panorama + bottom 2-column masthead
 *   - mandala: Arched lotus portal left + copy right
 *   - emakimono: Vertical Byobu split (copy left + crimson spine + sharp frame right)
 *   - steppe: Diagonal offset copy left + wide frame right
 *   - monolith: Chamfered canyon monolith left + copy right
 */
export function SplitHorizonPanoramaStage({
  capital,
  capitalStory,
  overview,
  scripts,
  languagesLabel,
  bestSeason,
  leadPhoto,
  videoUrl,
  archetype,
  countryIso2,
  reduced = false,
}: SplitHorizonPanoramaStageProps) {
  return (
    <div
      className={`as-s2-grid as-s2-layout-${archetype}`}
      data-exhibition-method="split_horizon"
    >
      <div className="as-s2-visual">
        <motion.figure
          className="as-s2-frame-main"
          data-capital-photo={countryIso2}
          initial={reduced ? undefined : { opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src={leadPhoto.url}
            alt={leadPhoto.title}
            className={`as-cover-img ${!reduced ? 'is-slow-drift' : ''}`}
            loading="eager"
            decoding="async"
          />
          {videoUrl && !reduced && (
            <video
              src={videoUrl}
              poster={leadPhoto.url}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="as-s2-video-overlay"
              data-ambient-video-stage2={countryIso2}
            />
          )}
        </motion.figure>
        <span className="as-credit-mini">{leadPhoto.title}</span>
      </div>

      <div className="as-s2-copy">
        <span className="as-kicker">02 · Capital &amp; Civilizational Soul</span>
        <KineticDisplayTitle as="h2" immediate className="as-stage-title">
          {capital}
        </KineticDisplayTitle>
        <KineticEditorialProse as="p" className="as-lead-prose" delay={0.08}>
          {capitalStory}
        </KineticEditorialProse>
        <p className="as-body-prose">{overview}</p>

        <div className="as-s2-facts">
          <div>
            <span className="as-kicker">Scripts</span>
            <strong>{scripts}</strong>
          </div>
          <div>
            <span className="as-kicker">Languages</span>
            <strong>{languagesLabel}</strong>
          </div>
          <div>
            <span className="as-kicker">Best Season</span>
            <strong>{bestSeason}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}
