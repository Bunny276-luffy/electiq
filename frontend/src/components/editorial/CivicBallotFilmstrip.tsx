import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ExternalLink, FileCheck2, Scale, Users, Vote } from 'lucide-react'
import { formatVerifiedDate } from '../../data/electoralData'
import { getCountryArt } from '../../data/countryArtManifest'
import { useMotion } from '../../context/MotionContext'
import { useI18n } from '../../i18n/I18nContext'
import { MediaVaultLightbox } from './MediaVaultLightbox'
import type { CountryRecord } from '../../types/electiq'

interface CivicBallotFilmstripProps {
  country: CountryRecord
}

const CONSULTATIVE_ISOS = new Set(['SA', 'AE', 'BN', 'QA', 'AF'])
const TRANSITIONAL_ISOS = new Set(['SY', 'MM'])

/**
 * Option-A Act 04: "The Citizen Franchise — 4-Frame Cinema Story"
 * Magazine-grade 4-column borderless architectural storyboard separated only
 * by 1px vertical hairlines, oversized Roman numerals (I–IV), and top scroll progress beam.
 * ZERO sci-fi hologram / fire pulse / white demo ballot boxes!
 */
export function CivicBallotFilmstrip({ country }: CivicBallotFilmstripProps) {
  const { reduced } = useMotion()
  const { t, tCountry } = useI18n()
  const loc = tCountry(country)
  const art = getCountryArt(country)
  const wrapRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  })
  const beamScale = useTransform(scrollYProgress, [0.1, 0.85], [0, 1])

  const isConsultative =
    country.emb.emb_model === 'Consultative / Municipal Framework' ||
    CONSULTATIVE_ISOS.has(country.iso2)
  const isTransitional = TRANSITIONAL_ISOS.has(country.iso2)
  const isIndirect = country.iso2 === 'CN'

  const votingAge =
    typeof country.legislature.voting_age === 'number'
      ? `${country.legislature.voting_age} years`
      : country.legislature.voting_age === 'not_applicable'
        ? 'Not applicable'
        : 'Not verified'

  const compulsoryLabel =
    country.legislature.compulsory_voting === true
      ? 'Compulsory participation'
      : country.legislature.compulsory_voting === false
        ? 'Voluntary participation'
        : 'No national ballot requirement'

  const icons = [Users, Vote, Scale, FileCheck2]
  const romans = ['I', 'II', 'III', 'IV']
  const frames =
    loc.frames && loc.frames.length >= 4
      ? loc.frames.slice(0, 4).map((fr, idx) => ({
          roman: romans[idx],
          icon: icons[idx],
          kicker: fr.kicker,
          title: fr.title,
          body: fr.body,
        }))
      : isConsultative
        ? [
            {
              roman: 'I',
              icon: Users,
              kicker: 'Citizen Status',
              title: 'Franchise & Participation',
              body: `${loc.name} — ${votingAge}.`,
            },
            {
              roman: 'II',
              icon: Vote,
              kicker: 'Selection Process',
              title: 'How Members Are Chosen',
              body: loc.leadership_and_tenure,
            },
            {
              roman: 'III',
              icon: Scale,
              kicker: 'Council Structure',
              title: 'Advisory & Legal Mandate',
              body: loc.legal_citation,
            },
            {
              roman: 'IV',
              icon: FileCheck2,
              kicker: 'Official Record',
              title: 'Certification & Portal',
              body: `${loc.emb_name} · ${loc.capital}.`,
            },
          ]
        : isTransitional
          ? [
              {
                roman: 'I',
                icon: Users,
                kicker: 'Franchise Status',
                title: 'Electoral Roll & Age',
                body: `${votingAge} (${compulsoryLabel})`,
              },
              {
                roman: 'II',
                icon: Vote,
                kicker: 'Polling Framework',
                title: 'Inside the Polling Place',
                body: country.legislature.voting_method,
              },
              {
                roman: 'III',
                icon: Scale,
                kicker: 'Seat Formula',
                title: country.legislature.electoral_system_type,
                body: `${country.legislature.structure} · ${loc.capital}`,
              },
              {
                roman: 'IV',
                icon: FileCheck2,
                kicker: 'Official Record',
                title: 'Verification & Portal',
                body: `${formatVerifiedDate()} · ${loc.emb_name}`,
              },
            ]
          : isIndirect
            ? [
                {
                  roman: 'I',
                  icon: Users,
                  kicker: 'Franchise & Roll',
                  title: `${votingAge}`,
                  body: `${votingAge} (${compulsoryLabel})`,
                },
                {
                  roman: 'II',
                  icon: Vote,
                  kicker: 'Indirect Tiers',
                  title: 'Multi-Tier Delegation',
                  body: loc.elections_conducted,
                },
                {
                  roman: 'III',
                  icon: Scale,
                  kicker: 'Seat Architecture',
                  title: country.legislature.electoral_system_type,
                  body: loc.legal_citation,
                },
                {
                  roman: 'IV',
                  icon: FileCheck2,
                  kicker: 'Official Record',
                  title: 'Certification & Portal',
                  body: `${loc.emb_name} · ${loc.capital}`,
                },
              ]
            : [
                {
                  roman: 'I',
                  icon: Users,
                  kicker: 'Franchise & Roll',
                  title: `${votingAge}`,
                  body: loc.voter_registry_model,
                },
                {
                  roman: 'II',
                  icon: Vote,
                  kicker: 'Inside the Polling Place',
                  title: country.legislature.voting_method,
                  body: loc.elections_conducted,
                },
                {
                  roman: 'III',
                  icon: Scale,
                  kicker: 'Seat Formula',
                  title: country.legislature.electoral_system_type,
                  body: `${country.legislature.structure} · ${country.admin_divisions_count}`,
                },
                {
                  roman: 'IV',
                  icon: FileCheck2,
                  kicker: 'Certification & Portal',
                  title: loc.emb_name,
                  body: `${loc.emb_name} · ${loc.capital} · ${formatVerifiedDate()}`,
                },
              ]

  const portalUrl =
    country.emb.official_website_url ||
    country.legislature.official_parliament_url ||
    country.legislature.official_government_or_emb_url

  return (
    <section
      ref={wrapRef}
      className="cbf-section"
      aria-label={`The Citizen Franchise 4-Frame Story for ${country.name}`}
    >
      <div className="cbf-header">
        <span className="cin-eyebrow">{t('act04_eyebrow')}</span>
        <h2 className="cin-heading">
          {isConsultative ? t('act04_title_consult') : t('act04_title')}
        </h2>
      </div>

      {/* Top Scroll-Driven Optical Progress Beam */}
      <div className="cbf-progress-track" aria-hidden="true">
        <motion.div
          className="cbf-progress-fill"
          style={{
            background: `linear-gradient(90deg, ${art.accentDark}, ${art.secondaryHex})`,
            scaleX: reduced ? 1 : beamScale,
          }}
        />
      </div>

      {/* 4-Frame Magazine Hairline Storyboard */}
      <div className="cbf-storyboard" role="list" aria-label="Four-stage civic process">
        {frames.map((frame) => {
          const Icon = frame.icon
          return (
            <article key={frame.roman} role="listitem" className="cbf-frame">
              <div className="cbf-frame-top">
                <span className="cbf-roman" style={{ color: art.accentDark }}>
                  {frame.roman}
                </span>
                <Icon size={18} className="cbf-icon" style={{ color: art.accentDark }} aria-hidden="true" />
              </div>
              <div className="cbf-frame-kicker">{frame.kicker}</div>
              <h3 className="cbf-frame-title">{frame.title}</h3>
              <p className="cbf-frame-body">{frame.body}</p>
            </article>
          )
        })}
      </div>

      {/* Archival Civic & Heritage Plates (media_vault 3-photo strip + keyboard Lightbox) */}
      <MediaVaultLightbox country={country} />

      {portalUrl && (
        <div className="cbf-portal-row">
          <div>
            <div className="cbf-frame-kicker">{t('official_authority')}</div>
            <div className="cbf-portal-name">{loc.emb_name}</div>
          </div>
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cbf-portal-btn"
            style={{ borderColor: art.accentDark, color: art.accentDark }}
          >
            {t('official_portal_btn')} <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  )
}
