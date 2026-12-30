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
 * FORMATION 07 — PersianIwanChronicleLayout (IR, IQ, SY, YE, PS, AF)
 * Sticky Dual-Column Photo-Essay & Octagonal Iwan:
 * - NO repeated dividers, NO "ACT 02/03/04" labels, NO uniform right-edge rail!
 * - Dotted-matrix map + Vaulted Dual-Tower Arch Meters + 4-Gate Arcade!
 */
export function PersianIwanChronicleLayout({
  country,
  texture,
  surfaceMode,
  blueprint,
  ipuSnapshotDate,
  onReplayCurtain,
}: FormationProps) {
  const f = useFormationData(country, texture, surfaceMode)
  const chamberMetrics = f.chambers.map((ch, idx) => ({
    label: idx === 0 ? f.loc.chamber_name : ch.name,
    seats: idx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : (ch.statutory_seats ?? f.seats),
  }))

  return (
    <div
      className="fm-root fm07-iwan"
      data-formation-id="7"
      data-formation-component="PersianIwanChronicleLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* OPENING: Chamfered Octagonal Iwan Frame */}
      <section id="overview" data-chapter="overview" className="fm07-hero fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f7-hero" intensity={0.95} />
        <div className="fm-inner fm07-iwan-grid">
          <div className="fm07-iwan-frame-outer">
            <div className="fm07-iwan-frame">
              <img src={f.landmark.url} alt={f.landmark.label ?? f.loc.name} className="fm07-iwan-img" loading="eager" />
            </div>
          </div>

          <div className="fm07-hero-copy">
            <div className="fm-hero-meta-row">
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
              <CulturalMaterialSwatch texture={texture} mode={surfaceMode} size={24} instanceId="f7-sw" />
              <span className="fm-kicker">{f.formatSubregion(country.subregion)}</span>
            </div>
            <div className="fm07-native" dir={f.dir}>{country.native_name}</div>
            <h1 className="fm07-title">{f.loc.name}</h1>
            <p className="fm-muted-copy">{f.loc.emb_name} · {f.loc.capital} · {f.t('est')} {f.founded}</p>
            <div className="fm-lang-wrap">
              <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
              <ReplayPortalButton onClick={onReplayCurtain} />
            </div>
          </div>
        </div>
      </section>

      {/* STICKY DUAL-COLUMN MAGAZINE CHRONICLE */}
      <section id="formation" data-chapter="formation" className="fm07-mandate fm-tex-section">
        <div className="fm-inner fm07-chronicle-grid">
          <aside className="fm07-sticky-plates">
            <figure className="fm07-sticky-card mv-thumb-wrap">
              <img src={f.spec?.photo_url ?? f.landmark.url} alt={f.spec?.title ?? f.loc.name} loading="lazy" />
              <figcaption>{f.spec?.title ?? f.t('world_heritage')}</figcaption>
            </figure>
            {f.vault[1] && (
              <figure className="fm07-sticky-card mv-thumb-wrap">
                <img src={f.vault[1].url} alt={f.vault[1].title} loading="lazy" />
                <figcaption>{f.vault[1].title}</figcaption>
              </figure>
            )}
          </aside>

          <div className="fm07-scrolling-prose">
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>

            <article className="fm07-prose-block">
              <div className="fm-kicker">{f.t('field_legal_citation')}</div>
              <strong className="fm-lead-line">{f.loc.legal_citation}</strong>
              <p className="fm-body-copy">{f.loc.legal_summary}</p>
              <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
                {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
              </a>
            </article>

            <article className="fm07-prose-block">
              <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
              <p className="fm-body-copy">{f.loc.elections_conducted}</p>
              <div className="fm-kicker" style={{ marginTop: 12 }}>{f.t('field_leadership')}</div>
              <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
            </article>

            <article className="fm07-prose-block">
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
            </article>
          </div>
        </div>
      </section>

      {/* VAULTED DUAL-TOWER METERS & DOTTED-MATRIX MAP */}
      <section id="divisions" data-chapter="divisions" className="fm07-territory fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f7-act3" intensity={0.75} />
        <div className="fm-inner">
          <div className="fm07-chamber-banner">
            <h2 className="fm-section-heading">{f.loc.chamber_name}</h2>
            <p className="fm-muted-copy">{country.legislature.structure} · {country.legislature.electoral_system_type} · {f.termText}</p>
          </div>

          <div className="fm07-split-ledger">
            <article className="fm07-ledger-panel">
              <div className="fm-kicker">{f.t('field_admin_territory')} · {f.adminSentence}</div>
              <ChamberInstrument
                variant="iwan_dome_plan"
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
            <div className="fm07-map-plate">
              <StyledTerritoryMap
                styleVariant="dotted_matrix"
                iso2={country.iso2}
                countryName={f.loc.name}
                capitalLabel={f.loc.capital}
                coords={country.capital_coords}
                proj={f.proj}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4-GATE FRAMED ARCHWAY ARCADE */}
      <section id="rules" data-chapter="rules" className="fm07-rules fm-tex-section">
        <div className="fm-inner">
          <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>

          <div className="fm07-arcade-gates" role="list">
            {f.frames.map((fr) => (
              <article key={fr.roman} role="listitem" className="fm07-gate-card">
                <span className="fm-roman">{fr.roman}</span>
                <div className="fm-kicker">{fr.kicker}</div>
                <h3>{fr.title}</h3>
                <p className="fm-muted-copy">{fr.body}</p>
              </article>
            ))}
          </div>

          <VaultPlatesGallery vault={f.vault} arrangement="arched_trio" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
          <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
        </div>
      </section>
    </div>
  )
}
