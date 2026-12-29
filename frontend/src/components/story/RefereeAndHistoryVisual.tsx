import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ExternalLink } from 'lucide-react'
import { formatFoundedYear } from '../../data/electoralData'
import { useMotion } from '../../context/MotionContext'
import type { CountryRecord } from '../../types/electiq'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

interface RefereeAndHistoryVisualProps {
  country: CountryRecord
}

function describeMandateScope(country: CountryRecord): string {
  switch (country.emb.emb_model) {
    case 'Independent Commission':
      return `Operates as an independent constitutional/statutory referee headquartered in ${country.capital}, supervising voter rolls, candidate verification, polling logistics, and official certification outside executive ministries.`
    case 'Mixed Supervisory':
      return `Splits administration between central ministry logistics and independent or judicial supervisory oversight in ${country.capital}, auditing nominations, disputes, and final ballot counts.`
    case 'Governmental / Ministry':
      return `Administered through a central government ministry or state committee based in ${country.capital}, executing national statutory election rules, rolls, and ballot tabulation.`
    case 'Consultative / Municipal Framework':
      return `No direct national party ballot is active; municipal voting or appointed advisory-council selection is coordinated through ${country.capital} institutions under national law.`
  }
}

/**
 * Open-Canvas Hairline Constitutional Formation Circuit (NO rounded SaaS boxes!).
 * Column 3 strictly documents the Election Body's Independence & Mandate Scope (not MP terms!).
 */
export function RefereeAndHistoryVisual({ country }: RefereeAndHistoryVisualProps) {
  const { reduced } = useMotion()
  const [active, setActive] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const circuitPathRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    if (reduced || !containerRef.current || !circuitPathRef.current) return
    const path = circuitPathRef.current
    const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 780
    path.style.strokeDasharray = `${len}`
    path.style.strokeDashoffset = `${len * 0.65}`

    const ctx = gsap.context(() => {
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          end: 'bottom 45%',
          scrub: 0.6,
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [reduced, country.iso2])

  const steps = [
    {
      num: '01',
      label: 'Constitutional Mandate',
      title: `Established ${formatFoundedYear(country.emb.founded_year)}`,
      detail: country.emb.constitutional_basis,
      meta: `Legal foundation · ${country.subregion}`,
    },
    {
      num: '02',
      label: 'Commissioner Selection',
      title: country.emb.name,
      detail: country.emb.commissioner_appointment,
      meta: `Headquarters · ${country.capital}`,
    },
    {
      num: '03',
      label: 'Independence & Mandate Scope',
      title: country.emb.emb_model,
      detail: describeMandateScope(country),
      meta: country.emb.official_website_url ? 'Verified official portal active' : 'No standalone EMB portal recorded',
    },
  ]

  return (
    <div ref={containerRef} className="open-emb-circuit" aria-label={`How ${country.emb.name} started and who picks its leaders`}>
      <div className="open-circuit-head">
        <span className="huxley-rail-index">FORMATION &amp; OVERSIGHT</span>
        <h2 className="open-circuit-heading">How the Election Body Started &amp; Who Picks Its Leaders</h2>
      </div>

      {/* Minimal SVG Trace Conduit */}
      <svg viewBox="0 0 900 34" className="formation-circuit-svg" aria-hidden="true">
        <line x1="0" y1="17" x2="900" y2="17" stroke="var(--border)" strokeWidth="1" />
        <path
          ref={circuitPathRef}
          d="M0 17 L900 17"
          fill="none"
          stroke="var(--country-primary)"
          strokeWidth="2.5"
        />
        {[150, 450, 750].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy="17"
            r={active === i ? 6 : 4}
            fill={active === i ? 'var(--country-primary)' : 'var(--bg)'}
            stroke="var(--country-primary)"
            strokeWidth="2"
          />
        ))}
      </svg>

      {/* Open-Canvas Architectural Hairline 3-Column Ledger (ZERO rounded boxes!) */}
      <div className="open-hairline-three">
        {steps.map((s, idx) => {
          const isAct = active === idx
          return (
            <button
              key={s.num}
              type="button"
              className={`open-hairline-col ${isAct ? 'is-active' : ''}`}
              aria-pressed={isAct}
              onClick={() => setActive(idx)}
            >
              <div className="open-col-top">
                <span className="open-col-num tabular-nums">{s.num}</span>
                <span className="open-col-kicker">{s.label}</span>
              </div>
              <div className="open-col-title">{s.title}</div>
              <p className="open-col-body">{s.detail}</p>
              <div className="open-col-meta">{s.meta}</div>
            </button>
          )
        })}
      </div>

      {country.emb.official_website_url && (
        <div style={{ marginTop: 20 }}>
          <a
            href={country.emb.official_website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="huxley-ghost-link"
          >
            Visit Official Authority Website <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  )
}
