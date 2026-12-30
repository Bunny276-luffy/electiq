import { ExternalLink } from 'lucide-react'
import { CountryLanguageBar } from '../CountryLanguageBar'
import { CulturalMaterialSwatch, CulturalTextureLayer } from '../CulturalTextureLayer'
import { ChamberInstrument } from '../instruments/ChamberInstruments'
import { StyledTerritoryMap } from '../instruments/CartographyStyles'
import {
  FormationFooterSources,
  ReplayPortalButton,
  VaultPlatesGallery,
  useFormationData,
  type FormationProps,
} from './formationShared'

/**
 * FORMATION 06 — TerracedSanctuaryCascadeLayout (BT, NP, LK, KH, LA, MM, MV, TL)
 * Staggered Z-Depth Sanctuary Cards:
 * - Fraunces sculptural serif, NO repeated dividers, NO "ACT 02/03/04" labels!
 * - Topographic double-contour echo map + 3-tier Stepped Temple Pyramid Plinth!
 */
export function TerracedSanctuaryCascadeLayout({
  country,
  texture,
  surfaceMode,
  blueprint,
  ipuSnapshotDate,
  onReplayCurtain,
}: FormationProps) {
  const f = useFormationData(country, texture, surfaceMode)
  const terraceA = f.landmark.url
  const terraceB = f.spec?.photo_url ?? f.vault[0]?.url ?? f.landmark.url
  const terraceC = f.vault[0]?.url ?? f.vault[1]?.url ?? f.landmark.url
  const chamberMetrics = f.chambers.map((ch, idx) => ({
    label: idx === 0 ? f.loc.chamber_name : ch.name,
    seats: idx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : (ch.statutory_seats ?? f.seats),
  }))

  return (
    <div
      className="fm-root fm06-terraced"
      data-formation-id="6"
      data-formation-component="TerracedSanctuaryCascadeLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* OPENING: Cascading 3-Photo Terraced Collage Hero */}
      <section id="overview" data-chapter="overview" className="fm06-hero fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f6-hero" intensity={0.85} />
        <div className="fm-inner fm06-hero-grid">
          <div className="fm06-title-col">
            <div className="fm-hero-meta-row">
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
              <CulturalMaterialSwatch texture={texture} mode={surfaceMode} size={22} instanceId="f6-sw" />
              <span className="fm-kicker">{f.formatSubregion(country.subregion)}</span>
            </div>
            <div className="fm06-native">{country.native_name}</div>
            <h1 className="fm06-title">{f.loc.name}</h1>
            <p className="fm-muted-copy">{f.loc.emb_name} · {f.t('est')} {f.founded} · {f.loc.capital}</p>
            <div className="fm-lang-wrap">
              <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
              <ReplayPortalButton onClick={onReplayCurtain} />
            </div>
          </div>

          <div className="fm06-terrace-collage" aria-label={`Three architectural scenes of ${f.loc.name}`}>
            <figure className="fm06-terrace-step step-low mv-thumb-wrap">
              <img src={terraceA} alt={f.landmark.label ?? f.loc.name} loading="eager" />
            </figure>
            <figure className="fm06-terrace-step step-mid mv-thumb-wrap">
              <img src={terraceB} alt={f.spec?.title ?? f.loc.name} loading="eager" />
            </figure>
            <figure className="fm06-terrace-step step-high mv-thumb-wrap">
              <img src={terraceC} alt={f.vault[0]?.title ?? f.loc.capital} loading="eager" />
            </figure>
          </div>
        </div>
      </section>

      {/* SANCTUARY PLINTH & VERTICAL TIMELINE */}
      <section id="formation" data-chapter="formation" className="fm06-mandate fm-tex-section">
        <div className="fm-inner fm06-sanctuary-grid">
          <article className="fm06-plinth-card">
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>
            <div className="fm-kicker" style={{ marginTop: 14 }}>{f.t('field_legal_citation')}</div>
            <strong className="fm-lead-line">{f.loc.legal_citation}</strong>
            <p className="fm-body-copy">{f.loc.legal_summary}</p>
            <div className="fm06-plinth-sub">
              <div>
                <div className="fm-kicker">{f.t('field_leadership')}</div>
                <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
              </div>
              <div>
                <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
                <p className="fm-body-copy">{f.loc.elections_conducted}</p>
              </div>
            </div>
            <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
              {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
            </a>
          </article>

          <aside className="fm06-timeline-col">
            <div className="fm-kicker">{f.t('tab_timeline')}</div>
            <div className="fm-timeline-list">
              {f.milestones.slice(0, 4).map((m, i) => (
                <div key={`${m.year}-${i}`} className="fm-timeline-item">
                  <span className="fm-tl-year tabular-nums">{m.year}</span>
                  <div>
                    <strong>{m.title}</strong>
                    <p className="fm-muted-copy">{m.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* CONTOUR-RING MAP + 3-TIER STEPPED TEMPLE PYRAMID PLINTH */}
      <section id="divisions" data-chapter="divisions" className="fm06-territory fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f6-act3" intensity={0.7} />
        <div className="fm-inner">
          <div className="fm06-split-header">
            <div>
              <h2 className="fm-section-heading">{f.loc.chamber_name}</h2>
              <p className="fm-muted-copy">{f.adminSentence} · {country.legislature.structure} · {f.termText}</p>
            </div>
          </div>

          <div className="fm06-dual-plates">
            <article className="fm06-framed-plate">
              <StyledTerritoryMap
                styleVariant="contour_rings"
                iso2={country.iso2}
                countryName={f.loc.name}
                capitalLabel={f.loc.capital}
                coords={country.capital_coords}
                proj={f.proj}
              />
            </article>
            <article className="fm06-framed-plate">
              <ChamberInstrument
                variant="stepped_amphitheater"
                seats={f.seats}
                simpleMaj={f.simpleMaj}
                superMaj={f.superMaj}
                showThresholds={f.showThresholds}
                chambers={chamberMetrics}
                simpleLabel={f.t('field_simple_majority')}
                superLabel={f.t('field_two_thirds')}
                fullLabel={f.t('field_full_chamber')}
                nonElectoralBadge={f.t('non_electoral_badge')}
                nonElectoralNote={f.t('non_electoral_note')}
              />
              <div className="fm-kicker" style={{ marginTop: 18 }}>{f.t('field_voter_registry')}</div>
              <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
            </article>
          </div>
        </div>
      </section>

      {/* 4 ASCENDING ARCHITECTURAL STEPS */}
      <section id="rules" data-chapter="rules" className="fm06-rules fm-tex-section">
        <div className="fm-inner">
          <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>

          <div className="fm06-ascending-steps" role="list">
            {f.frames.map((fr, idx) => (
              <article key={fr.roman} role="listitem" className={`fm06-step-col rise-${idx + 1}`}>
                <span className="fm-roman">{fr.roman}</span>
                <div className="fm-kicker">{fr.kicker}</div>
                <h3>{fr.title}</h3>
                <p className="fm-muted-copy">{fr.body}</p>
              </article>
            ))}
          </div>

          <VaultPlatesGallery vault={f.vault} arrangement="courtyard_mosaic" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
          <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
        </div>
      </section>
    </div>
  )
}
