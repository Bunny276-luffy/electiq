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
 * FORMATION 08 — ArtisanDiptychCourtyardLayout (PK)
 * 60/40 Multan Cobalt & Ajrak Crafted Diptych:
 * - NO repeated dividers, NO "ACT 02/03/04" labels, NO uniform right-edge rail!
 * - Dual-Tower Vaulted Arch Meters + Dotted-Matrix Medallion Map + 2x2 Artisan Courtyard!
 */
export function ArtisanDiptychCourtyardLayout({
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
      className="fm-root fm08-diptych"
      data-formation-id="8"
      data-formation-component="ArtisanDiptychCourtyardLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* OPENING: 60/40 Crafted Diptych */}
      <section id="overview" data-chapter="overview" className="fm08-hero fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f8-hero" intensity={0.95} />
        <div className="fm-inner fm08-diptych-grid">
          <div className="fm08-left-60">
            <div className="fm08-double-frame">
              <img src={f.landmark.url} alt={f.landmark.label ?? f.loc.name} className="fm08-hero-img" loading="eager" />
            </div>
            <div className="fm08-title-bar">
              <div>
                <div className="fm08-native" dir={f.dir}>{country.native_name}</div>
                <h1 className="fm08-title">{f.loc.name}</h1>
              </div>
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
            </div>
          </div>

          <aside className="fm08-right-40">
            <div className="fm08-seal-card">
              <div className="fm-hero-meta-row">
                <CulturalMaterialSwatch texture={texture} mode={surfaceMode} size={28} instanceId="f8-sw" />
                <span className="fm-kicker">{f.formatSubregion(country.subregion)} · {f.loc.capital}</span>
              </div>
              <p className="fm-muted-copy">{f.loc.emb_name} · {f.t('est')} {f.founded}</p>
              <div className="fm-lang-wrap">
                <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
                <ReplayPortalButton onClick={onReplayCurtain} />
              </div>
            </div>
            {f.spec?.photo_url && (
              <figure className="fm08-portrait-frame">
                <img src={f.spec.photo_url} alt={f.spec.title ?? f.loc.name} className="fm08-portrait-img" loading="eager" />
                <figcaption>
                  <span className="fm-kicker">{f.t('world_heritage')}</span>
                  <strong>{f.spec.title}</strong>
                </figcaption>
              </figure>
            )}
          </aside>
        </div>
      </section>

      {/* ASYMMETRIC 1/3 + 2/3 EDITORIAL LEDGER */}
      <section id="formation" data-chapter="formation" className="fm08-mandate fm-tex-section">
        <div className="fm-inner fm08-ledger-split">
          <aside className="fm08-ledger-third">
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>
            <p className="fm08-origin">{f.loc.capital} · {f.t('est')} {f.founded} · {country.legislature.structure}</p>
            <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
              {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
            </a>
          </aside>

          <div className="fm08-ledger-two-thirds">
            <article className="fm08-ledger-block">
              <div className="fm-kicker">{f.t('field_legal_citation')}</div>
              <strong className="fm-lead-line">{f.loc.legal_citation}</strong>
              <p className="fm-body-copy">{f.loc.legal_summary}</p>
            </article>
            <article className="fm08-ledger-block">
              <div className="fm-kicker">{f.t('field_leadership')}</div>
              <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
              <div className="fm-kicker" style={{ marginTop: 12 }}>{f.t('field_elections_conducted')}</div>
              <p className="fm-body-copy">{f.loc.elections_conducted}</p>
            </article>
            <article className="fm08-ledger-block">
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

      {/* DUAL-TOWER VAULTED ARCH METERS + DOTTED-MATRIX MAP */}
      <section id="divisions" data-chapter="divisions" className="fm08-territory fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f8-act3" intensity={0.75} />
        <div className="fm-inner fm08-dual-tower-split">
          <div className="fm08-towers-col">
            <div className="fm-kicker">{f.adminSentence} · {f.termText}</div>
            <h2 className="fm-section-heading">{f.loc.chamber_name}</h2>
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
          </div>

          <div className="fm08-map-col">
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
      </section>

      {/* 2x2 ARTISAN COURTYARD */}
      <section id="rules" data-chapter="rules" className="fm08-rules fm-tex-section">
        <div className="fm-inner">
          <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>

          <div className="fm08-courtyard-2x2" role="list">
            {f.frames.map((fr) => (
              <article key={fr.roman} role="listitem" className="fm08-court-card">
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
