import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, Plus, X } from 'lucide-react'
import {
  formatCompulsory,
  formatFoundedYear,
  formatPrimarySeats,
  formatTermYears,
  formatVotingAge,
} from '../data/electoralData'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord } from '../types/electiq'

interface PastToPresentTimelineProps {
  country: CountryRecord
}

/**
 * Scroll-driven kinetic Past -> Present 3D Timeline Tunnel with Framer Motion
 * shared-layout morphing milestone cards: clicking any card smoothly morphs it
 * open in-place across the rail to reveal statutory details & primary citations.
 */
export function PastToPresentTimeline({ country }: PastToPresentTimelineProps) {
  const { reduced } = useMotion()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    setExpandedId(null)
  }, [country.iso2])

  const primarySource = country.sources[0] ?? null
  const cleanNote =
    country.data_notes.find((n) => !/wikidata p150/i.test(n)) ??
    `Verified active framework seated in ${country.capital} across ${country.admin_divisions_count}.`

  const milestones = [
    {
      id: 'origin',
      era: 'PAST · FOUNDING CHARTER',
      year: formatFoundedYear(country.emb.founded_year),
      title: 'Constitutional & Statutory Origin',
      summary: country.emb.constitutional_basis.split(';')[0],
      body: country.emb.constitutional_basis,
      facts: [
        { k: 'Official Name', v: country.official_name },
        { k: 'Capital', v: country.capital },
        { k: 'Founded', v: formatFoundedYear(country.emb.founded_year) },
      ],
    },
    {
      id: 'model',
      era: 'EVOLUTION · INSTITUTIONAL MODEL',
      year: country.emb.emb_model.split(' ')[0].toUpperCase(),
      title: country.emb.name,
      summary: country.emb.emb_model,
      body: country.emb.commissioner_appointment,
      facts: [
        { k: 'Governance Model', v: country.emb.emb_model },
        { k: 'Sub-Region', v: country.subregion },
        { k: 'Admin Units', v: country.admin_divisions_count },
      ],
    },
    {
      id: 'franchise',
      era: 'FRANCHISE · PARTICIPATION RULE',
      year: formatVotingAge(country),
      title: country.legislature.electoral_system_type,
      summary: `${formatCompulsory(country.legislature.compulsory_voting)} · ${formatTermYears(country.legislature.term_years)}`,
      body: `Voting method documented: ${country.legislature.voting_method}. Last recorded election date: ${country.legislature.last_election_date ?? 'Pending / not applicable'}.`,
      facts: [
        { k: 'Voting Age', v: formatVotingAge(country) },
        { k: 'Obligation', v: formatCompulsory(country.legislature.compulsory_voting) },
        { k: 'Term Length', v: formatTermYears(country.legislature.term_years) },
      ],
    },
    {
      id: 'present',
      era: 'PRESENT · 2026 ASSEMBLY',
      year: formatPrimarySeats(country),
      title: `${country.legislature.structure} Legislative Structure`,
      summary: `${country.legislature.chambers.length} active ${country.legislature.chambers.length === 1 ? 'chamber' : 'chambers'} tracked`,
      body: cleanNote,
      facts: [
        { k: 'Structure', v: country.legislature.structure },
        { k: 'Primary Seats', v: formatPrimarySeats(country) },
        { k: 'Last Election', v: country.legislature.last_election_date ?? 'N/A' },
      ],
    },
  ]

  return (
    <section
      className="ptp-tunnel"
      aria-label={`${country.name} past-to-present constitutional evolution timeline`}
    >
      <div className="ptp-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div className="eyebrow-ink" style={{ color: 'var(--country-glow)' }}>
            Past → Present · 3D Constitutional Evolution Rail
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.6rem, 2.7vw, 2.2rem)', fontWeight: 500, marginTop: 4 }}>
            From Founding Decree to 2026 Governance
          </h3>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Click any milestone card to expand in-place
        </span>
      </div>

      <motion.div layout className="ptp-rail-grid">
        <div className="ptp-beam" aria-hidden="true" />
        {milestones.map((m, idx) => {
          const isOpen = expandedId === m.id
          return (
            <motion.article
              key={m.id}
              layout
              layoutId={`ptp-milestone-${country.iso2}-${m.id}`}
              className={`ptp-card ptp-interactive ${isOpen ? 'is-expanded' : ''}`}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              aria-label={`${m.title} milestone (${m.year})`}
              onClick={() => setExpandedId(isOpen ? null : m.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setExpandedId(isOpen ? null : m.id)
                } else if (e.key === 'Escape' && isOpen) {
                  setExpandedId(null)
                }
              }}
              initial={reduced ? undefined : { opacity: 0.45, y: 20, rotateX: 12, scale: 0.97 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                layout: { type: 'spring', stiffness: 360, damping: 32 },
                duration: reduced ? 0 : 0.48,
                delay: reduced ? 0 : idx * 0.06,
              }}
              style={{ transformPerspective: 900 }}
            >
              <div className="ptp-node-dot" aria-hidden="true" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div className="ptp-era">{m.era}</div>
                <span className="ptp-expand-icon" aria-hidden="true">
                  {isOpen ? <X size={14} /> : <Plus size={14} />}
                </span>
              </div>
              <div className="ptp-year tabular-nums">{m.year}</div>
              <h4 className="ptp-title">{m.title}</h4>
              <p className="ptp-body">{isOpen ? m.body : m.summary}</p>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    key={`facts-${m.id}`}
                    initial={reduced ? undefined : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: reduced ? 0 : 0.22 }}
                    className="ptp-expanded-details"
                  >
                    <dl className="ptp-facts-row">
                      {m.facts.map((f) => (
                        <div key={f.k}>
                          <dt>{f.k}</dt>
                          <dd>{f.v}</dd>
                        </div>
                      ))}
                    </dl>
                    {primarySource && (
                      <a
                        href={primarySource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ptp-source-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Source: {primarySource.label} <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          )
        })}
      </motion.div>
    </section>
  )
}
