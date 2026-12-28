import { motion } from 'framer-motion'
import { formatFoundedYear, formatPrimarySeats, formatVotingAge } from '../data/electoralData'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord } from '../types/electiq'

interface PastToPresentTimelineProps {
  country: CountryRecord
}

/**
 * Scroll-driven kinetic Past -> Present 3D Timeline Tunnel for constitutional evolution.
 * Animates historical origins, founding decrees, appointment rules, and modern assembly
 * systems with 3D perspective depth (rotateX, scale) and a glowing energy rail.
 */
export function PastToPresentTimeline({ country }: PastToPresentTimelineProps) {
  const { reduced } = useMotion()

  const milestones = [
    {
      era: 'PAST · FOUNDING CHARTER',
      year: formatFoundedYear(country.emb.founded_year),
      title: 'Constitutional & Statutory Origin',
      body: country.emb.constitutional_basis,
    },
    {
      era: 'EVOLUTION · INSTITUTIONAL MODEL',
      year: country.emb.emb_model.split(' ')[0].toUpperCase(),
      title: country.emb.name,
      body: country.emb.commissioner_appointment,
    },
    {
      era: 'FRANCHISE · PARTICIPATION RULE',
      year: formatVotingAge(country),
      title: country.legislature.electoral_system_type,
      body: `Voting method documented: ${country.legislature.voting_method}. Last recorded election date: ${country.legislature.last_election_date ?? 'Pending / not applicable'}.`,
    },
    {
      era: 'PRESENT · 2026 ASSEMBLY',
      year: formatPrimarySeats(country),
      title: `${country.legislature.structure} Legislative Structure`,
      body:
        country.data_notes.find((n) => !/wikidata p150/i.test(n)) ??
        `Verified active framework seated in ${country.capital} across ${country.admin_divisions_count}.`,
    },
  ]

  return (
    <section
      className="ptp-tunnel"
      aria-label={`${country.name} past-to-present constitutional evolution timeline`}
    >
      <div className="ptp-head">
        <div className="eyebrow-ink" style={{ color: 'var(--country-glow)' }}>
          Past → Present · 3D Constitutional Evolution Rail
        </div>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.6rem, 2.7vw, 2.2rem)', fontWeight: 500, marginTop: 4 }}>
          From Founding Decree to 2026 Governance
        </h3>
      </div>

      <div className="ptp-rail-grid">
        <div className="ptp-beam" aria-hidden="true" />
        {milestones.map((m, idx) => (
          <motion.article
            key={m.era}
            className="ptp-card"
            initial={reduced ? undefined : { opacity: 0.4, y: 24, rotateX: 16, scale: 0.96 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 900 }}
          >
            <div className="ptp-node-dot" aria-hidden="true" />
            <div className="ptp-era">{m.era}</div>
            <div className="ptp-year tabular-nums">{m.year}</div>
            <h4 className="ptp-title">{m.title}</h4>
            <p className="ptp-body">{m.body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
