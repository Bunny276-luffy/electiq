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
 * FORMATION 01 — AxialColonnadeLayout (IN, ID, PH, BD, VN, TH)
 * Contemporary Sovereign Architectural Monograph on India (IN):
 * Deep Basalt-Slate (#0C1017), Dholpur Sandstone Ivory (#F3ECE1), Muted Terracotta-Copper (#C87D55),
 * borderless museum whitespace, clean 1px neutral stone hairlines, full uncropped photography.
 * Zero wedding-card L-corners, zero maroon/plum boxes, zero gold filigree borders!
 */
export function AxialColonnadeLayout({
  country,
  texture,
  surfaceMode,
  blueprint,
  ipuSnapshotDate,
  onReplayCurtain,
}: FormationProps) {
  const f = useFormationData(country, texture, surfaceMode)
  const isMonographIndia = country.iso2 === 'IN'
  const chamberMetrics = f.chambers.map((ch, idx) => ({
    label: f.locale === 'en' ? (ch.name || f.loc.chamber_name) : (idx === 0 ? f.loc.chamber_name : ch.name),
    seats: idx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : (ch.statutory_seats ?? f.seats),
  }))
  const activeChamberDisplayName = f.locale === 'en'
    ? (f.activeChamber?.name || f.loc.chamber_name)
    : (f.safeIdx === 0 ? f.loc.chamber_name : (f.activeChamber?.name ?? f.loc.chamber_name))

  return (
    <div
      className={`fm-root fm01-axial ${isMonographIndia ? 'is-monograph-india' : ''}`}
      data-formation-id="1"
      data-formation-component="AxialColonnadeLayout"
      data-monograph-style={isMonographIndia ? 'basalt-slate' : undefined}
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* OPENING STAGE: Unobstructed Sovereign Parliament / Civic Landmark Hero */}
      <section id="overview" data-chapter="overview" className="fm01-hero">
        <img
          src={f.landmark.url}
          alt={f.landmark.label ?? f.loc.name}
          className="fm01-hero-bg"
          loading="eager"
          decoding="async"
        />
        <div className="fm01-hero-scrim" aria-hidden="true" />

        <aside className="fm01-colonnade-rail" aria-hidden="true">
          <CulturalMaterialSwatch texture={texture} mode={surfaceMode} size={26} instanceId="f1-rail" />
          <span className="fm01-rail-rule" />
          <span className="fm01-rail-iso">{country.iso2}</span>
          <span className="fm01-rail-rule" />
          <span className="fm01-rail-craft">{f.loc.capital}</span>
        </aside>

        <div className="fm01-hero-grid is-clean-single">
          <div className="fm01-hero-title-col">
            <div className="fm-hero-meta-row">
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
              <span className="fm-kicker-light">{f.formatSubregion(country.subregion)} · {f.formatModel(country.emb.emb_model, true)}</span>
            </div>
            <div className="fm01-native">{country.native_name}</div>
            <h1 className="fm01-title">{f.loc.name}</h1>
            <p className="fm01-sub">{f.loc.emb_name} · {f.t('est')} {f.founded}</p>
            <div className="fm-lang-wrap">
              <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="hero" />
              <ReplayPortalButton onClick={onReplayCurtain} />
            </div>
          </div>
        </div>
      </section>

      {/* Gazette Top Index Bar */}
      <nav className="fm01-gazette-nav" aria-label="Gazette sections">
        <a href="#formation">{f.t('field_legal_citation')}</a>
        <a href="#divisions">{f.t('field_admin_territory')}</a>
        <a href="#rules">{f.t('act04_title')}</a>
      </nav>

      {/* MANDATE: Borderless Museum Whitespace & Full Uncropped Photography */}
      <section id="formation" data-chapter="formation" className="fm01-mandate fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f1-act2" intensity={isMonographIndia ? 0.45 : 0.7} />
        <div className="fm-inner fm01-mandate-split">
          <div className="fm01-mandate-photo-wrap mv-thumb-wrap">
            <img
              src={f.spec?.photo_url ?? f.vault[0]?.url ?? f.landmark.url}
              alt={f.spec?.title ?? f.loc.name}
              className="fm01-mandate-photo"
              loading="lazy"
            />
          </div>

          <div className="fm01-mandate-body">
            <div className="fm-kicker">{f.loc.capital} · {f.t('est')} {f.founded}</div>
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>
            <p className="fm-muted-copy">{f.loc.legal_citation}</p>

            <div className="fm-tabs-row" role="tablist" aria-label={f.loc.emb_name}>
              <button type="button" role="tab" aria-selected={f.dossierTab === 'charter'} className={`fm-tab-btn ${f.dossierTab === 'charter' ? 'is-active' : ''}`} onClick={() => f.setDossierTab('charter')}>
                {f.t('tab_charter')}
              </button>
              <button type="button" role="tab" aria-selected={f.dossierTab === 'powers'} className={`fm-tab-btn ${f.dossierTab === 'powers' ? 'is-active' : ''}`} onClick={() => f.setDossierTab('powers')}>
                {f.t('tab_powers')}
              </button>
              <button type="button" role="tab" aria-selected={f.dossierTab === 'timeline'} className={`fm-tab-btn ${f.dossierTab === 'timeline' ? 'is-active' : ''}`} onClick={() => f.setDossierTab('timeline')}>
                {f.t('tab_timeline')}
              </button>
            </div>

            {f.dossierTab === 'charter' && (
              <div className="fm-panel-stack">
                <div className="fm-kicker">{f.t('field_legal_citation')}</div>
                <strong className="fm-lead-line">{f.loc.legal_citation}</strong>
                <p className="fm-body-copy">{f.loc.legal_summary}</p>
                <div className="fm-kicker" style={{ marginTop: 12 }}>{f.t('field_leadership')}</div>
                <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
                <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
                  {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            )}
            {f.dossierTab === 'powers' && (
              <div className="fm-panel-stack">
                <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
                <p className="fm-body-copy">{f.loc.elections_conducted}</p>
                <div className="fm-kicker" style={{ marginTop: 10 }}>{f.t('field_voter_registry')}</div>
                <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
                <div className="fm-kicker" style={{ marginTop: 10 }}>{f.t('field_dispute')}</div>
                <p className="fm-body-copy">{f.loc.dispute_adjudication}</p>
              </div>
            )}
            {f.dossierTab === 'timeline' && (
              <div className="fm-timeline-list">
                {f.milestones.map((m, i) => (
                  <div key={`${m.year}-${i}`} className="fm-timeline-item">
                    <span className="fm-tl-year tabular-nums">{m.year}</span>
                    <div>
                      <strong>{m.title}</strong>
                      <p className="fm-muted-copy">{m.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* TERRITORY & DIGNIFIED EDITORIAL CONSTITUTIONAL LEDGER */}
      <section id="divisions" data-chapter="divisions" className="fm01-territory fm-gazette-band fm-tex-section">
        <div className="fm-inner fm01-territory-grid">
          <div className="fm01-map-side">
            <StyledTerritoryMap
              styleVariant="dotted_matrix"
              iso2={country.iso2}
              countryName={f.loc.name}
              capitalLabel={f.loc.capital}
              coords={country.capital_coords}
              proj={f.proj}
            />
            <div className="fm-admin-block">
              <div className="fm-kicker">{f.t('field_admin_territory')}</div>
              <div className="fm-admin-val tabular-nums">{f.adminSentence}</div>
            </div>
          </div>

          <div className="fm01-scale-side">
            <div className="fm-kicker">{country.legislature.structure} · {country.legislature.electoral_system_type} · {f.termText}</div>
            {f.chambers.length > 1 && (
              <div className="fm-tabs-row" role="tablist">
                {f.chambers.map((ch, idx) => (
                  <button key={ch.chamber_code || ch.name} type="button" role="tab" aria-selected={f.safeIdx === idx} className={`fm-tab-btn ${f.safeIdx === idx ? 'is-active' : ''}`} onClick={() => f.setChamberIdx(idx)}>
                    {idx === 0 ? f.t('lower_chamber') : f.t('upper_chamber')}
                  </button>
                ))}
              </div>
            )}
            <ChamberInstrument
              variant="bicameral_amphitheater"
              chamberName={activeChamberDisplayName}
              chamberSubtitle={f.loc.chamber_sub || f.formatSubregion(country.subregion)}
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
        </div>
      </section>

      {/* MULTI-COLUMN BROADSHEET STORY & CONTACT SHEET */}
      <section id="rules" data-chapter="rules" className="fm01-rules fm-tex-section">
        <div className="fm-inner">
          <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>

          <div className="fm01-storyboard" role="list">
            {f.frames.map((fr) => {
              const Icon = fr.icon
              return (
                <article key={fr.roman} role="listitem" className="fm01-story-card">
                  <div className="fm01-story-top">
                    <span className="fm-roman">{fr.roman}</span>
                    <Icon size={17} aria-hidden="true" />
                  </div>
                  <div className="fm-kicker">{fr.kicker}</div>
                  <h3>{fr.title}</h3>
                  <p className="fm-muted-copy">{fr.body}</p>
                </article>
              )
            })}
          </div>

          <VaultPlatesGallery vault={f.vault} arrangement="horizontal_sheet" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
          <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
        </div>
      </section>
    </div>
  )
}
