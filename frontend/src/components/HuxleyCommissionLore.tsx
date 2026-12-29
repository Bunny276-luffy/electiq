import { motion } from 'framer-motion'
import {
  ALL_COUNTRIES,
  formatCleanAdminSentence,
  formatCompulsory,
  formatFoundedYear,
  formatTermYears,
  formatVotingAge,
} from '../data/electoralData'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord } from '../types/electiq'

interface HuxleyCommissionLoreProps {
  country: CountryRecord
}

const NON_ELECTED = new Set(['SA', 'BN', 'QA', 'AF', 'PS', 'SY', 'MM', 'KW', 'YE'])

function buildLegislatureSummary(country: CountryRecord): string {
  const { chambers, structure, term_years, elected_seats, ipu_raw_seats } = country.legislature
  const adminClean = formatCleanAdminSentence(country)
  if (structure === 'not_applicable' || chambers.length === 0) {
    return `No active national legislative chamber is currently seated across ${adminClean}.`
  }

  const isNonElected =
    NON_ELECTED.has(country.iso2) ||
    country.emb.emb_model === 'Consultative / Municipal Framework'
  const parts = chambers.map((ch, idx) => {
    const label = isNonElected
      ? 'appointed/council'
      : country.iso2 === 'CN'
        ? 'indirectly elected'
        : 'elected'
    const count = idx === 0 && elected_seats ? `${elected_seats} ${label}` : ch.statutory_seats ? `${ch.statutory_seats}` : '—'
    const capNote = idx === 0 && ipu_raw_seats && elected_seats && ipu_raw_seats !== elected_seats ? ` (${ipu_raw_seats} statutory cap)` : ''
    const term = ch.term_years ?? term_years
    const termStr = term ? `, ${formatTermYears(term).replace(/years$/, 'year')} term` : ''
    const susp = ch.suspended ? ' [Suspended]' : ''
    return `${ch.name} (${count} seats${capNote}${termStr})${susp}`
  })

  return `${parts.join(' & ')} across ${adminClean}.`
}

/**
 * HuxleySaga.com (Studio Freight) Monumental Typographic Lore Act.
 * Row 1: Election Commission & Appointment
 * Row 2: National Legislature (Chambers, Seats, Term, Divisions)
 * Row 3: Citizen Franchise & Ballot Method
 */
export function HuxleyCommissionLore({ country }: HuxleyCommissionLoreProps) {
  const { reduced } = useMotion()
  const seats = country.legislature.elected_seats ?? country.legislature.ipu_raw_seats ?? 0
  const isElected =
    !NON_ELECTED.has(country.iso2) &&
    country.iso2 !== 'CN' &&
    country.emb.emb_model !== 'Consultative / Municipal Framework'
  const electedPool = ALL_COUNTRIES.filter(
    (c) =>
      !NON_ELECTED.has(c.iso2) &&
      c.iso2 !== 'CN' &&
      c.emb.emb_model !== 'Consultative / Municipal Framework'
  )
  const sortedSeats = electedPool
    .map((c) => c.legislature.elected_seats ?? c.legislature.ipu_raw_seats ?? 0)
    .sort((a, b) => b - a)
  const seatRank = isElected ? sortedSeats.indexOf(seats) + 1 : null

  const numericAge = typeof country.legislature.voting_age === 'number' ? `${country.legislature.voting_age}+` : '—'
  const lastVoteStr = country.legislature.last_election_date
    ? ` Last national poll: ${country.legislature.last_election_date}.`
    : ''

  const plates = [
    {
      index: '01',
      numeral: `# ${formatFoundedYear(country.emb.founded_year).replace('Not applicable', '—').replace('Not documented', '—')}`,
      kicker: `THE ELECTION COMMISSION · ${country.emb.emb_model.toUpperCase()}`,
      title: country.emb.name,
      body: `${country.emb.constitutional_basis}. Leadership selection: ${country.emb.commissioner_appointment}`,
    },
    {
      index: '02',
      numeral: `# ${seats > 0 ? seats : '—'}`,
      kicker: isElected && seatRank
        ? `NATIONAL LEGISLATURE · RANK #${seatRank} OF ${electedPool.length} IN ASIA`
        : 'NATIONAL LEGISLATURE / COUNCIL',
      title: `${country.legislature.structure === 'not_applicable' ? 'Inactive Assembly' : country.legislature.structure} · ${country.legislature.electoral_system_type}`,
      body: buildLegislatureSummary(country),
    },
    {
      index: '03',
      numeral: `# ${numericAge}`,
      kicker: `CITIZEN FRANCHISE & BALLOT · ${formatCompulsory(country.legislature.compulsory_voting).toUpperCase()}`,
      title: numericAge !== '—' ? `Minimum voting age ${formatVotingAge(country)}` : formatVotingAge(country),
      body: `Voting method: ${country.legislature.voting_method}. Formula: ${country.legislature.electoral_system_type}.${lastVoteStr}`,
    },
  ]

  return (
    <div className="huxley-lore-stage" aria-label={`How ${country.name} works in monumental typography`}>
      <div className="huxley-act-header">
        <span className="huxley-rail-index">ACT 02 · MANDATE &amp; SCALE</span>
        <h2 className="huxley-act-title">How {country.name} Governs</h2>
      </div>

      <div className="huxley-plates-list">
        {plates.map((p, idx) => (
          <motion.article
            key={p.index}
            className="huxley-lore-row"
            initial={reduced ? undefined : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reduced ? 0 : 0.55, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="huxley-lore-numeral tabular-nums">{p.numeral}</div>
            <div className="huxley-lore-copy">
              <div className="huxley-lore-kicker">{p.kicker}</div>
              <h3 className="huxley-lore-title">{p.title}</h3>
              <p className="huxley-lore-body">{p.body}</p>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  )
}
