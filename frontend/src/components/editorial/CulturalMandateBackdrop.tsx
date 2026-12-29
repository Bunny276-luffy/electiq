import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { formatFoundedYear } from '../../data/electoralData'
import { getCountryArt } from '../../data/countryArtManifest'
import { useMotion } from '../../context/MotionContext'
import type { CountryRecord } from '../../types/electiq'

interface CulturalMandateBackdropProps {
  country: CountryRecord
}

function getGovernanceExplanation(country: CountryRecord): { label: string; summary: string } {
  switch (country.emb.emb_model) {
    case 'Independent Commission':
      return {
        label: 'Independent Constitutional Referee',
        summary: `Headquartered in ${country.capital}, the authority administers voter rolls, polling stations, and certified results outside executive ministries.`,
      }
    case 'Mixed Supervisory':
      return {
        label: 'Mixed Judicial–Ministry Board',
        summary: `Operating from ${country.capital}, ministry election logistics are paired with judicial or independent supervisory oversight.`,
      }
    case 'Governmental / Ministry':
      return {
        label: 'Executive Ministry Directorate',
        summary: `Electoral administration runs through national ministries or legislative bodies headquartered in ${country.capital} under codified statutory law.`,
      }
    case 'Consultative / Municipal Framework':
      return {
        label: 'Consultative / Municipal Framework',
        summary: `Coordinated through ${country.capital} institutions with advisory or municipal representation rather than a direct national party ballot.`,
      }
  }
}

/**
 * Option-A Act 02: "Architectural Soul & Constitutional Referee"
 * Full-bleed 100vw parallax Cultural Monument backdrop emerging behind
 * 3 oversized masked Cormorant Garamond editorial reveals.
 * ZERO invented percentages, ZERO battery bars, ZERO animal photos.
 */
export function CulturalMandateBackdrop({ country }: CulturalMandateBackdropProps) {
  const { reduced } = useMotion()
  const art = getCountryArt(country)
  const stageRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  })

  const imgY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.03, 1.0])

  const spec = country.specialty
  const bgUrl = spec?.photo_url ?? country.images.landmark.url
  const bgTitle = spec?.title ?? country.images.landmark.label ?? country.name
  const bgCredit = spec?.author ?? country.images.landmark.photographer_or_author
  const bgLicense = spec?.license ?? country.images.landmark.license

  const founded = formatFoundedYear(country.emb.founded_year)
  const constAnchor = country.emb.constitutional_basis.split(';')[0].trim()
  const govInfo = getGovernanceExplanation(country)

  return (
    <section
      ref={stageRef}
      className="cmb-stage"
      aria-label={`Architectural Soul and Constitutional Referee of ${country.name}`}
    >
      {/* Full-bleed uncovered parallax Heritage Monument photography */}
      <div className="cmb-bg-wrap" aria-hidden="true">
        <motion.img
          src={bgUrl}
          alt=""
          className="cmb-bg-photo"
          loading="lazy"
          style={reduced ? undefined : { y: imgY, scale: imgScale }}
        />
        <div className="cmb-bg-flutes" />
        <div className="cmb-bg-vignette" />
      </div>

      {/* Foreground open-canvas editorial typography (3 masked reveals) */}
      <div className="cmb-content">
        <div className="cmb-eyebrow">
          ACT 02 · ARCHITECTURAL SOUL &amp; CONSTITUTIONAL REFEREE
        </div>

        {/* Reveal 1: Founding Epoch & Constitutional Anchor (100% verified fields) */}
        <motion.div
          className="cmb-reveal-block"
          initial={reduced ? undefined : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: reduced ? 0 : 0.68, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="cmb-num-kicker" style={{ color: art.accentDark }}>
            {founded === 'Not applicable' || founded === 'Not documented'
              ? 'CONSTITUTIONAL MANDATE'
              : `EST. ${founded}`}
          </span>
          <h2 className="cmb-display-line">{constAnchor}</h2>
          <p className="cmb-editorial-note">
            Founding legal foundation cited in {country.name}&rsquo;s constitutional record ({country.official_name}).
          </p>
        </motion.div>

        <div className="cmb-hairline" aria-hidden="true" />

        {/* Reveal 2: Official Election Authority & Governance Model */}
        <motion.div
          className="cmb-reveal-block"
          initial={reduced ? undefined : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: reduced ? 0 : 0.68, delay: reduced ? 0 : 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="cmb-num-kicker" style={{ color: art.accentDark }}>
            {govInfo.label.toUpperCase()}
          </span>
          <h3 className="cmb-display-line">{country.emb.name}</h3>
          <p className="cmb-editorial-note">{govInfo.summary}</p>
        </motion.div>

        <div className="cmb-hairline" aria-hidden="true" />

        {/* Reveal 3: Clean 3-Node Open-Canvas Leadership Appointment Line */}
        <motion.div
          className="cmb-reveal-block"
          initial={reduced ? undefined : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="cmb-num-kicker" style={{ color: art.accentDark }}>
            LEADERSHIP APPOINTMENT ARCHITECTURE
          </span>
          <div className="cmb-appointment-line">
            <div className="cmb-node">
              <span className="cmb-node-dot" style={{ background: art.accentDark }} />
              <div className="cmb-node-kicker">Constitutional Source</div>
              <div className="cmb-node-text">{constAnchor}</div>
            </div>
            <div className="cmb-node-connector" aria-hidden="true" />
            <div className="cmb-node">
              <span className="cmb-node-dot" style={{ background: art.secondaryHex }} />
              <div className="cmb-node-kicker">Appointing Authority</div>
              <div className="cmb-node-text">{country.emb.commissioner_appointment}</div>
            </div>
            <div className="cmb-node-connector" aria-hidden="true" />
            <div className="cmb-node">
              <span className="cmb-node-dot" style={{ background: art.accentDark }} />
              <div className="cmb-node-kicker">Official Mandate</div>
              <div className="cmb-node-text">{country.emb.emb_model} · {country.capital}</div>
            </div>
          </div>
        </motion.div>

        {/* Bottom quiet architectural photo attribution & portal link */}
        <div className="cmb-footer-meta">
          <span>
            {spec?.category ?? 'Heritage Architecture'}: <strong>{bgTitle}</strong> · Photo: {bgCredit} ({bgLicense})
          </span>
          {country.emb.official_website_url && (
            <a
              href={country.emb.official_website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="cmb-portal-link"
            >
              Official Commission Portal <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
