import { motion } from 'framer-motion'
import { CheckCircle2, ShieldCheck, Vote, XCircle } from 'lucide-react'
import {
  ALL_COUNTRIES,
  formatVotingAge,
} from '../../data/electoralData'
import { useMotion } from '../../context/MotionContext'
import type { CountryRecord } from '../../types/electiq'

interface AtAGlanceVisualGridProps {
  country: CountryRecord
}

function getRefereeInfo(model: CountryRecord['emb']['emb_model']): {
  label: string
  score: number
  summary: string
} {
  switch (model) {
    case 'Independent Commission':
      return {
        label: 'Fully Independent Referee',
        score: 96,
        summary: 'A separate team runs elections outside the control of the government in power.',
      }
    case 'Mixed Supervisory':
      return {
        label: 'Mixed Oversight Team',
        score: 64,
        summary: 'Judges, ministries, or mixed committees oversee voting together.',
      }
    case 'Governmental / Ministry':
      return {
        label: 'Run by Government Ministry',
        score: 40,
        summary: 'A national ministry or council organizes elections under national law.',
      }
    case 'Consultative / Municipal Framework':
      return {
        label: 'Appointed / Local Council',
        score: 18,
        summary: 'No direct national party ballot; seats are appointed or filled locally.',
      }
  }
}

const NON_ELECTED_OR_SUSPENDED = new Set(['SA', 'BN', 'QA', 'AF', 'PS', 'SY', 'MM', 'KW', 'YE'])

function getVotingParticipationState(country: CountryRecord): {
  tone: 'yes' | 'no' | 'na'
  label: string
} {
  if (country.legislature.compulsory_voting === true) {
    return { tone: 'yes', label: 'Yes (Required by Law)' }
  }
  if (country.iso2 === 'CN') {
    return { tone: 'na', label: 'Indirect National Congress (Local 18+)' }
  }
  if (country.iso2 === 'AE') {
    return { tone: 'na', label: 'Selected Electoral College (25+)' }
  }
  if (country.legislature.compulsory_voting === 'not_applicable' || NON_ELECTED_OR_SUSPENDED.has(country.iso2)) {
    const allSuspended =
      country.legislature.chambers.length > 0 &&
      country.legislature.chambers.every((ch) => ch.suspended)
    if (allSuspended) return { tone: 'na', label: 'Parliament Suspended (No Active Poll)' }
    if (country.iso2 === 'SY') return { tone: 'na', label: 'Transitional Selection Framework' }
    if (country.iso2 === 'YE') return { tone: 'na', label: 'No National Vote Since 2003' }
    return { tone: 'na', label: 'No Direct National Ballot' }
  }
  return { tone: 'no', label: 'No (Your Choice)' }
}

export function AtAGlanceVisualGrid({ country }: AtAGlanceVisualGridProps) {
  const { reduced } = useMotion()
  const refInfo = getRefereeInfo(country.emb.emb_model)
  const seats = country.legislature.elected_seats ?? country.legislature.ipu_raw_seats ?? 0
  const isElectedAssembly =
    !NON_ELECTED_OR_SUSPENDED.has(country.iso2) &&
    country.iso2 !== 'CN' &&
    country.emb.emb_model !== 'Consultative / Municipal Framework'
  const electedPool = ALL_COUNTRIES.filter(
    (c) =>
      !NON_ELECTED_OR_SUSPENDED.has(c.iso2) &&
      c.iso2 !== 'CN' &&
      c.emb.emb_model !== 'Consultative / Municipal Framework'
  )
  const maxElectedSeats = Math.max(
    1,
    ...electedPool.map((c) => c.legislature.elected_seats ?? c.legislature.ipu_raw_seats ?? 0)
  )
  const maxAllSeats = Math.max(
    1,
    ...ALL_COUNTRIES.map((c) => c.legislature.elected_seats ?? c.legislature.ipu_raw_seats ?? 0)
  )
  const scaleDenom = isElectedAssembly ? maxElectedSeats : maxAllSeats
  const sortedElectedSeats = electedPool
    .map((c) => c.legislature.elected_seats ?? c.legislature.ipu_raw_seats ?? 0)
    .sort((a, b) => b - a)
  const seatRank = isElectedAssembly ? sortedElectedSeats.indexOf(seats) + 1 : null
  const seatPct = seats > 0 ? Math.max(4, Math.min(100, (Math.sqrt(seats) / Math.sqrt(scaleDenom)) * 100)) : 0
  const numericAge = typeof country.legislature.voting_age === 'number' ? country.legislature.voting_age : null
  const agePct = numericAge ? Math.min(100, Math.max(0, ((numericAge - 16) / (21 - 16)) * 100)) : 0
  const participation = getVotingParticipationState(country)

  const tiers = [
    { name: 'Appointed', active: refInfo.score <= 25 },
    { name: 'Ministry', active: refInfo.score > 25 && refInfo.score <= 50 },
    { name: 'Mixed', active: refInfo.score > 50 && refInfo.score <= 78 },
    { name: 'Independent', active: refInfo.score > 78 },
  ]

  return (
    <div className="story-stack" aria-label={`How ${country.name} works in 10 seconds`}>
      <div>
        <div className="story-kicker">In 10 Seconds</div>
        <h2 className="story-heading">How This Country Works</h2>
      </div>

      <div className="story-three-grid">
        {/* Card 1: Who Runs Elections? */}
        <article className="story-card">
          <div className="story-card-icon">
            <ShieldCheck size={16} aria-hidden="true" />
          </div>
          <div className="story-kicker">Who Runs Elections?</div>
          <div className="story-card-headline">{refInfo.label}</div>

          <div className="ref-meter" aria-label={`Independence level: ${refInfo.label}`}>
            <div className="ref-meter-track">
              <motion.div
                className="ref-meter-fill"
                initial={reduced ? { scaleX: refInfo.score / 100 } : { scaleX: 0 }}
                whileInView={{ scaleX: refInfo.score / 100 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="ref-meter-labels">
              {tiers.map((t) => (
                <span key={t.name} className={t.active ? 'is-active' : ''}>
                  {t.name}
                </span>
              ))}
            </div>
          </div>

          <p className="story-card-body">{refInfo.summary}</p>
        </article>

        {/* Card 2: Is Voting Mandatory? */}
        <article className="story-card">
          <div className="story-card-icon">
            <Vote size={16} aria-hidden="true" />
          </div>
          <div className="story-kicker">Is Voting Mandatory?</div>
          <div className={`mandatory-badge is-${participation.tone}`}>
            {participation.tone === 'yes' ? (
              <>
                <CheckCircle2 size={15} aria-hidden="true" /> {participation.label}
              </>
            ) : participation.tone === 'na' ? (
              <>{participation.label}</>
            ) : (
              <>
                <XCircle size={15} aria-hidden="true" /> {participation.label}
              </>
            )}
          </div>

          <div className="quick-chip-row">
            <span className="story-pill-badge tabular-nums">
              {numericAge ? (country.iso2 === 'AE' ? `${numericAge}+ electoral college` : `${numericAge}+ to vote`) : formatVotingAge(country)}
            </span>
          </div>
          <p className="story-card-body">
            <strong>Ballot status:</strong> {country.legislature.voting_method}.
          </p>
        </article>

        {/* Card 3: Compared to the Rest of Asia */}
        <article className="story-card">
          <div className="story-kicker">Compared to the Rest of Asia</div>
          <div className="story-card-headline" style={{ marginBottom: 4 }}>
            Where {country.name} Sits
          </div>

          <div className="story-mini-bar">
            <div className="story-bar-top">
              <span>{isElectedAssembly ? 'Elected assembly size' : 'Council / assembly size'}</span>
              <strong className="tabular-nums">{seats > 0 ? `${seats} seats` : 'N/A'}</strong>
            </div>
            <div className="story-bar-track">
              <motion.div
                className="story-bar-fill"
                initial={reduced ? { scaleX: seatPct / 100 } : { scaleX: 0.15 }}
                animate={{ scaleX: seatPct / 100 }}
                transition={{ duration: reduced ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className="story-bar-note">
              {isElectedAssembly && seatRank !== null
                ? `Elected Assembly Rank #${seatRank} of ${electedPool.length} · √ scale (0–${maxElectedSeats})`
                : country.iso2 === 'CN'
                  ? 'Indirect congress (3,000 seats) · √ scale across Asia'
                  : 'Non-elected / suspended assembly (excluded from elected rank)'}
            </span>
          </div>

          <div className="story-mini-bar" style={{ marginTop: 6 }}>
            <div className="story-bar-top">
              <span>Minimum voting age</span>
              <strong className="tabular-nums">{numericAge ? `${numericAge}+` : formatVotingAge(country)}</strong>
            </div>
            <div className="story-bar-track">
              <motion.div
                className="story-bar-fill"
                initial={reduced ? { scaleX: agePct / 100 } : { scaleX: 0.15 }}
                animate={{ scaleX: agePct / 100 }}
                transition={{ duration: reduced ? 0 : 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className="story-bar-note">Most Asian nations use 18+</span>
          </div>
        </article>
      </div>
    </div>
  )
}
