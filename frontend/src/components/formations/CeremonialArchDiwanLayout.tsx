import { ExternalLink, Sparkles } from 'lucide-react'
import { CountryLanguageBar } from '../CountryLanguageBar'
import { CulturalTextureLayer } from '../CulturalTextureLayer'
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
 * FORMATION 03 — CeremonialArchDiwanLayout (SA, AE, QA, OM, KW, BH, BN)
 * Najdi Open-Horizon Desert Limestone & Royal Majlis Medallion:
 * - NO arched window-hole cutout box! Wide sweeping open-horizon architectural panorama.
 * - Unbroken 360° Royal Majlis Star-Rosette chamber constellation.
 * - Clean civic/historical metadata only (zero internal texture prompt subtitles).
 */
export function CeremonialArchDiwanLayout({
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
      className="fm-root fm03-diwan fm03-open-horizon"
      data-formation-id="3"
      data-formation-component="CeremonialArchDiwanLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* OPENING STAGE: Wide Open-Horizon Desert Limestone Panorama (ZERO window-hole cutout box!) */}
      <section id="overview" data-chapter="overview" className="fm03-hero fm03-horizon-hero fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f3-hero" intensity={0.7} />
        <div className="fm03-horizon-stage">
          <div className="fm03-horizon-panorama">
            <img
              src={f.landmark.url}
              alt={f.landmark.label ?? f.loc.name}
              className="fm03-horizon-img"
              loading="eager"
            />
            <div className="fm03-horizon-rule" aria-hidden="true" />
            <span className="fm03-horizon-caption">{f.landmark.label ?? f.loc.capital}</span>
          </div>

          <div className="fm03-ceremonial-head">
            <div className="fm03-crest-line">
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
              <span className="fm-kicker">{f.formatSubregion(country.subregion)} · {f.formatModel(country.emb.emb_model, true)}</span>
            </div>
            <div className="fm03-native" dir={f.dir}>{country.native_name}</div>
            <h1 className="fm03-title">{f.loc.name}</h1>
            <p className="fm-muted-copy">{f.loc.emb_name} · {f.loc.capital} · {f.t('est')} {f.founded}</p>
            <div className="fm-lang-wrap is-center">
              <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
              <ReplayPortalButton onClick={onReplayCurtain} />
            </div>
          </div>
        </div>
      </section>

      {/* DIWAN DECREE PLAQUE */}
      <section id="formation" data-chapter="formation" className="fm03-mandate fm-tex-section">
        <div className="fm-inner fm03-diwan-scroll">
          <header className="fm03-scroll-banner">
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>
            <p className="fm03-lead-citation">{f.loc.legal_citation}</p>
            <p className="fm-body-copy fm03-summary">{f.loc.legal_summary}</p>
            <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
              {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
            </a>
          </header>

          <div className="fm03-spec-trio">
            <article className="fm03-spec-col">
              <div className="fm-kicker">{f.t('field_leadership')}</div>
              <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
            </article>
            <article className="fm03-spec-col">
              <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
              <p className="fm-body-copy">{f.loc.elections_conducted}</p>
            </article>
            <article className="fm03-spec-col">
              <div className="fm-kicker">{f.t('field_dispute')}</div>
              <p className="fm-body-copy">{f.loc.dispute_adjudication}</p>
            </article>
          </div>
        </div>
      </section>

      {/* 3-COLUMN TRIPTYCH: Admin Ledger | Compass-Rose Medallion Map | 360° Royal Majlis Star-Rosette */}
      <section id="divisions" data-chapter="divisions" className="fm03-territory fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f3-act3" intensity={0.65} />
        <div className="fm-inner">
          <div className="fm03-triptych">
            <aside className="fm03-triptych-col">
              <div className="fm-kicker">{f.t('field_admin_territory')}</div>
              <h3 className="fm03-subhead tabular-nums">{f.adminSentence}</h3>
              <p className="fm-muted-copy">{f.loc.capital} · {f.formatSubregion(country.subregion)}</p>
              <div className="fm-kicker" style={{ marginTop: 18 }}>{f.t('field_voter_registry')}</div>
              <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
            </aside>

            <div className="fm03-medallion-center">
              <StyledTerritoryMap
                styleVariant="compass_medallion"
                iso2={country.iso2}
                countryName={f.loc.name}
                capitalLabel={f.loc.capital}
                coords={country.capital_coords}
                proj={f.proj}
              />
            </div>

            <aside className="fm03-triptych-col">
              <div className="fm-kicker">{country.legislature.structure} · {f.termText}</div>
              <h3 className="fm03-subhead">{f.safeIdx === 0 ? f.loc.chamber_name : (f.activeChamber?.name ?? f.loc.chamber_name)}</h3>
              <ChamberInstrument
                variant="majlis_rosette"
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
            </aside>
          </div>
        </div>
      </section>

      {/* 2x2 COURTYARD QUADRANT GRID + Heritage Plates */}
      <section id="rules" data-chapter="rules" className="fm03-rules fm-tex-section">
        <div className="fm-inner">
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>
          </div>

          <div className="fm03-courtyard-wrap">
            <div className="fm03-courtyard-star" aria-hidden="true">
              <Sparkles size={20} />
            </div>
            <div className="fm03-quadrant-grid" role="list">
              {f.frames.map((fr) => {
                const Icon = fr.icon
                return (
                  <article key={fr.roman} role="listitem" className="fm03-quadrant-card">
                    <div className="fm01-story-top">
                      <span className="fm-roman">{fr.roman}</span>
                      <Icon size={16} aria-hidden="true" />
                    </div>
                    <div className="fm-kicker">{fr.kicker}</div>
                    <h3>{fr.title}</h3>
                    <p className="fm-muted-copy">{fr.body}</p>
                  </article>
                )
              })}
            </div>
          </div>

          <VaultPlatesGallery vault={f.vault} arrangement="horizontal_sheet" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
          <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
        </div>
      </section>
    </div>
  )
}
