import { useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, FileText, UserCheck } from 'lucide-react'
import { formatFoundedYear, formatTermYears } from '../../data/electoralData'
import { useMotion } from '../../context/MotionContext'
import type { CountryRecord } from '../../types/electiq'

interface RefereeAndHistoryVisualProps {
  country: CountryRecord
}

/**
 * Brand-new 3-Step Power Chain:
 * 1. Legal Rule -> 2. Who Appoints Them -> 3. How Long They Serve
 * Plain everyday bullet chips + crisp gradient connector line — zero dense paragraphs.
 */
export function RefereeAndHistoryVisual({ country }: RefereeAndHistoryVisualProps) {
  const { reduced } = useMotion()
  const [active, setActive] = useState(0)

  const termLabel =
    country.legislature.term_years !== null
      ? `${formatTermYears(country.legislature.term_years).replace(/years$/, 'year')} cycle`
      : 'Term not fixed / transitional'
  const termDetail =
    country.legislature.term_years !== null
      ? `Elected or appointed members serve a ${formatTermYears(country.legislature.term_years).replace(/years$/, 'year')} term under ${country.legislature.electoral_system_type}.`
      : `Chamber term lengths are not currently fixed under ${country.legislature.electoral_system_type}.`

  const shortBasis = country.emb.constitutional_basis.split(';')[0].trim()
  const steps = [
    {
      num: '1',
      icon: FileText,
      label: 'Legal Rule',
      title: `Started ${formatFoundedYear(country.emb.founded_year)}`,
      chips: [shortBasis, country.emb.emb_model],
      detail: country.emb.constitutional_basis,
    },
    {
      num: '2',
      icon: UserCheck,
      label: 'Who Appoints Them',
      title: country.emb.name,
      chips: [`Based in ${country.capital}`, 'Official election authority'],
      detail: country.emb.commissioner_appointment,
    },
    {
      num: '3',
      icon: Clock,
      label: 'Oversight & Election Cycle',
      title: termLabel,
      chips: [
        country.legislature.last_election_date ? `Last vote: ${country.legislature.last_election_date}` : 'No scheduled vote',
        country.legislature.structure === 'not_applicable' ? 'Dissolved / Inactive' : country.legislature.structure,
      ],
      detail: termDetail,
    },
  ]

  return (
    <div className="story-stack" aria-label={`How ${country.emb.name} started and who picks its leaders`}>
      <div>
        <div className="story-kicker">3-Step Power Chain</div>
        <h2 className="story-heading">How the Election Body Started &amp; Who Picks Its Leaders</h2>
      </div>

      <div className="power-chain-wrap">
        <div className="power-chain-line" aria-hidden="true">
          {!reduced && (
            <motion.div
              className="power-chain-line-fill"
              animate={{ scaleX: (active + 1) / 3 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </div>

        <div className="story-three-grid">
          {steps.map((s, idx) => {
            const Icon = s.icon
            const isAct = active === idx
            return (
              <button
                key={s.num}
                type="button"
                className={`story-step-card ${isAct ? 'is-open' : ''}`}
                aria-pressed={isAct}
                onClick={() => setActive(idx)}
              >
                <div className="story-step-head">
                  <span className="story-step-badge">{s.num}</span>
                  <span className="story-kicker" style={{ margin: 0 }}>{s.label}</span>
                  <Icon size={16} style={{ marginLeft: 'auto', color: 'var(--country-primary)' }} aria-hidden="true" />
                </div>

                <div className="story-step-title">{s.title}</div>

                <div className="power-chip-list">
                  {s.chips.map((chip) => (
                    <span key={chip} className="power-chip">
                      {chip}
                    </span>
                  ))}
                </div>

                <p className="story-step-short">{s.detail}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
