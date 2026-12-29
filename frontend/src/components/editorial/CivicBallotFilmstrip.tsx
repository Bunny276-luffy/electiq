import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ExternalLink, FileCheck2, Scale, Users, Vote } from 'lucide-react'
import { formatVerifiedDate } from '../../data/electoralData'
import { getCountryArt } from '../../data/countryArtManifest'
import { useMotion } from '../../context/MotionContext'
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

  const frames = isConsultative
    ? [
        {
          roman: 'I',
          icon: Users,
          kicker: 'Citizen Status',
          title: 'Franchise & Participation',
          body: `${country.name} operates a consultative or municipal framework without active direct national parliamentary voting. National council eligibility: ${votingAge}.`,
        },
        {
          roman: 'II',
          icon: Vote,
          kicker: 'Selection Process',
          title: 'How Members Are Chosen',
          body: country.emb.commissioner_appointment,
        },
        {
          roman: 'III',
          icon: Scale,
          kicker: 'Council Structure',
          title: 'Advisory & Legal Mandate',
          body: `${country.legislature.structure} council framework anchored in ${country.emb.constitutional_basis.split(';')[0].trim()}.`,
        },
        {
          roman: 'IV',
          icon: FileCheck2,
          kicker: 'Official Record',
          title: 'Certification & Portal',
          body: `Oversight records are maintained by ${country.emb.name} in ${country.capital}. Always verify current decrees with the official portal below.`,
        },
      ]
    : isTransitional
      ? [
          {
            roman: 'I',
            icon: Users,
            kicker: 'Franchise Status',
            title: 'Electoral Roll & Age',
            body: `Statutory franchise threshold recorded at ${votingAge} (${compulsoryLabel}). Current national arrangements remain under transitional governance.`,
          },
          {
            roman: 'II',
            icon: Vote,
            kicker: 'Polling Framework',
            title: 'Inside the Polling Place',
            body: `Recorded ballot method: ${country.legislature.voting_method}. Direct scheduling depends on constitutional transition milestones.`,
          },
          {
            roman: 'III',
            icon: Scale,
            kicker: 'Seat Formula',
            title: country.legislature.electoral_system_type,
            body: `Historical and statutory architecture records a ${country.legislature.structure} system supervised from ${country.capital}.`,
          },
          {
            roman: 'IV',
            icon: FileCheck2,
            kicker: 'Official Record',
            title: 'Verification & Portal',
            body: `Statutory records reflect ${formatVerifiedDate()} under ${country.emb.name}.`,
          },
        ]
      : isIndirect
        ? [
            {
              roman: 'I',
              icon: Users,
              kicker: 'Franchise & Roll',
              title: `Local Vote at ${votingAge}`,
              body: `Citizens aged ${votingAge} (${compulsoryLabel}) participate directly in local-level congress elections rather than a direct national ballot.`,
            },
            {
              roman: 'II',
              icon: Vote,
              kicker: 'Indirect Tiers',
              title: 'Multi-Tier Delegation',
              body: `Local people's congresses elect higher-tier delegates sequentially up to the provincial level before seating the national congress.`,
            },
            {
              roman: 'III',
              icon: Scale,
              kicker: 'Seat Architecture',
              title: country.legislature.electoral_system_type,
              body: `${country.legislature.structure} national congress governed under ${country.emb.constitutional_basis.split(';')[0].trim()}.`,
            },
            {
              roman: 'IV',
              icon: FileCheck2,
              kicker: 'Official Record',
              title: 'Certification & Portal',
              body: `Legislative credential supervision is administered in ${country.capital} through ${country.emb.name}.`,
            },
          ]
        : [
            {
              roman: 'I',
              icon: Users,
              kicker: 'Franchise & Roll',
              title: `Eligible at ${votingAge}`,
              body: `Citizens aged ${votingAge} participate under ${compulsoryLabel.toLowerCase()} rules on official electoral rolls maintained for ${country.name}.`,
            },
            {
              roman: 'II',
              icon: Vote,
              kicker: 'Inside the Polling Place',
              title: 'Ballot & Secret Casting',
              body: `Voting method: ${country.legislature.voting_method}. Polling stations verify voter eligibility and record ballots under secret-ballot safeguards.`,
            },
            {
              roman: 'III',
              icon: Scale,
              kicker: 'Seat Formula',
              title: country.legislature.electoral_system_type,
              body: `Validated votes are translated into ${country.legislature.structure} seats using ${country.legislature.electoral_system_type} rules across ${country.admin_divisions_count}.`,
            },
            {
              roman: 'IV',
              icon: FileCheck2,
              kicker: 'Certification & Portal',
              title: 'Final Count & Official Sources',
              body: `Final counts and winning credentials are certified by ${country.emb.name} in ${country.capital}. Verified snapshot: ${formatVerifiedDate()}.`,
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
        <span className="cin-eyebrow">ACT 04 · THE CITIZEN FRANCHISE</span>
        <h2 className="cin-heading">
          {isConsultative
            ? 'Institutional Representation in Four Frames'
            : 'From Voter Roll to Certified Seat'}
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

      {portalUrl && (
        <div className="cbf-portal-row">
          <div>
            <div className="cbf-frame-kicker">OFFICIAL NATIONAL AUTHORITY</div>
            <div className="cbf-portal-name">{country.emb.name}</div>
          </div>
          <a
            href={portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cbf-portal-btn"
            style={{ borderColor: art.accentDark, color: art.accentDark }}
          >
            Open Official Portal <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  )
}
