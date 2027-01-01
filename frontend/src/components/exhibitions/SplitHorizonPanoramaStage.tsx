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
  archetype: string
  countryIso2: string
  reduced?: boolean
  onOpenCapitalLightbox?: () => void
}

/**
 * Clean unobstructed 16:10 / 3:2 Capital & Civilizational Soul introduction.
 * Videos live exclusively inside the dedicated un-dimmed 16:9 LivingMotionFilmStage below.
 */
export function SplitHorizonPanoramaStage({
  capital,
  capitalStory,
  overview,
  scripts,
  languagesLabel,
  bestSeason,
  leadPhoto,
  archetype,
  countryIso2,
  reduced = false,
  onOpenCapitalLightbox,
}: SplitHorizonPanoramaStageProps) {
  return (
    <div
      className={`as-s2-grid as-s2-layout-${archetype}`}
      data-exhibition-method="split_horizon"
    >
      <div className="as-s2-visual">
        <button
          type="button"
          className="ex-plate-btn"
          onClick={onOpenCapitalLightbox}
          aria-label={`View full photograph: ${leadPhoto.title}`}
        >
          <motion.figure
            className="as-s2-frame-main"
            data-capital-photo={countryIso2}
            initial={reduced ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              src={leadPhoto.url}
              alt={leadPhoto.title}
              className="as-cover-img"
              loading="eager"
              decoding="async"
            />
          </motion.figure>
        </button>
        <span className="as-s2-caption">{leadPhoto.title}</span>
      </div>

      <div className="as-s2-copy">
        <span className="as-kicker">01 · Capital &amp; Civilizational Soul</span>
        <KineticDisplayTitle as="h2" immediate className="as-stage-title">
          {capital}
        </KineticDisplayTitle>
        <KineticEditorialProse as="p" className="as-lead-prose" delay={0.06}>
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
