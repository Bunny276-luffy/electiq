import { useMemo } from 'react'
import { Calendar, CheckCircle2, Scale, ShieldCheck, Vote } from 'lucide-react'
import {
  ALL_COUNTRIES,
  formatCompulsory,
  formatFoundedYear,
  formatTermYears,
  formatVotingAge,
} from '../data/electoralData'
import { getCountryIdentity } from '../data/countryIdentity'
import { LiquidWaveGauge } from './physics/LiquidWaveGauge'
import { ViscousMetaballStage } from './physics/ViscousMetaballStage'
import { TectonicSlabCard } from './physics/TectonicSlabCard'
import type { CountryRecord } from '../types/electiq'

interface ConstitutionalPulseBoardProps {
  country: CountryRecord
}

/**
 * Chapter I Visual Infographic Board uniting ALL 4 physical states of motion:
 * - LIQUID: Dual-sine fluid sloshing Assembly Scale & Elected Ratio tanks
 * - SEMI-LIQUID: Gooey metaball Governance Autonomy Core (Executive vs EMB coupling)
 * - SOLID: Weighted 3D Tectonic Statutory Pillar slabs (Voting Age, Term, Obligation, Tech)
 */
export function ConstitutionalPulseBoard({ country }: ConstitutionalPulseBoardProps) {
  const identity = getCountryIdentity(country)
  const asiaMaxSeats = useMemo(
    () =>
      Math.max(
        1,
        ...ALL_COUNTRIES.map((c) => c.legislature.elected_seats ?? c.legislature.ipu_raw_seats ?? 0)
      ),
    []
  )

  const primarySeats = country.legislature.elected_seats ?? country.legislature.ipu_raw_seats ?? 0
  const cap = country.legislature.ipu_raw_seats ?? primarySeats
  const logScalePct =
    primarySeats > 0
      ? Math.round((Math.log10(primarySeats + 10) / Math.log10(asiaMaxSeats + 10)) * 100)
      : 8
  const electedPct = cap > 0 && primarySeats > 0 ? Math.round((primarySeats / cap) * 100) : 0

  const couplingFactor =
    country.emb.emb_model === 'Independent Commission'
      ? 0.12
      : country.emb.emb_model === 'Mixed Supervisory'
        ? 0.48
        : country.emb.emb_model === 'Governmental / Ministry'
          ? 0.82
          : 0.94

  const pillars = [
    { icon: Vote, label: 'Voting Age', val: formatVotingAge(country) },
    { icon: Calendar, label: 'Term Length', val: formatTermYears(country.legislature.term_years) },
    { icon: CheckCircle2, label: 'Obligation', val: formatCompulsory(country.legislature.compulsory_voting) },
    { icon: Scale, label: 'Founded', val: formatFoundedYear(country.emb.founded_year) },
  ]

  return (
    <section
      className="pulse-board"
      aria-label={`${country.name} constitutional pulse board`}
    >
      <div className="pulse-board-head">
        <div>
          <div className="eyebrow-ink" style={{ color: 'var(--country-glow)' }}>
            Constitutional Pulse Board · 4-State Physical Infographics
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.6rem, 2.6vw, 2.15rem)', fontWeight: 500, marginTop: 4 }}>
            Scale, Autonomy &amp; Statutory Pillars
          </h3>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={14} style={{ color: 'var(--country-primary)' }} aria-hidden="true" />
          Liquid · Semi-Liquid · Solid · Gas
        </span>
      </div>

      <div className="pulse-board-grid">
        {/* LIQUID: Dual-sine fluid sloshing wave tanks */}
        <div className="pulse-module">
          <div className="pulse-module-tag">LIQUID · ASSEMBLY TANKS</div>
          <div className="pulse-tanks-row">
            <LiquidWaveGauge
              label="Assembly Scale"
              valueLabel={primarySeats > 0 ? String(primarySeats) : 'N/A'}
              sublabel={`of ${asiaMaxSeats.toLocaleString()} max`}
              fillPct={logScalePct}
              color={identity.glow}
              secondaryColor={identity.secondary}
            />
            <LiquidWaveGauge
              label="Elected Ratio"
              valueLabel={cap > 0 ? `${electedPct}%` : 'N/A'}
              sublabel={`${primarySeats}/${cap || '—'}`}
              fillPct={electedPct || 8}
              color={identity.secondary}
              secondaryColor={identity.glow}
            />
          </div>
        </div>

        {/* SEMI-LIQUID: True gooey metaball Governance Autonomy Core */}
        <div className="pulse-module">
          <div className="pulse-module-tag">SEMI-LIQUID · AUTONOMY CORE</div>
          <ViscousMetaballStage
            id={country.iso2}
            couplingFactor={couplingFactor}
            label={country.emb.emb_model}
            modelTitle={country.emb.name}
            primaryColor={identity.glow}
            secondaryColor={identity.secondary}
          />
        </div>

        {/* SOLID: Weighted 3D Tectonic Statutory Pillars */}
        <div className="pulse-module">
          <div className="pulse-module-tag">SOLID · STATUTORY PILLARS</div>
          <div className="pulse-pillars-grid">
            {pillars.map((p) => {
              const Icon = p.icon
              return (
                <TectonicSlabCard key={p.label} className="pulse-pillar-slab">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--country-primary)', fontSize: '0.75rem', fontWeight: 600 }}>
                    <Icon size={13} aria-hidden="true" />
                    {p.label}
                  </div>
                  <div className="pulse-pillar-val tabular-nums">{p.val}</div>
                </TectonicSlabCard>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
