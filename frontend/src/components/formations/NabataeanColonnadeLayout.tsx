import { ExternalLink } from 'lucide-react'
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
 * FORMATION 09 — NabataeanColonnadeLayout (Dedicated for Jordan / JO)
 * Warm Petra Rose-Sandstone surface, asymmetric rock-cut canyon façade split,
 * vertical classical colonnade timeline, and sculpted amphitheater constellation.
 * 100% distinct from Saudi Arabia's (SA) Open-Horizon Desert Limestone Majlis layout!
 */
export function NabataeanColonnadeLayout({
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
      className="fm-root fm09-nabataean"
      data-formation-id="9"
      data-formation-component="NabataeanColonnadeLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* ASYMMETRIC CARVED-FAÇADE SPLIT HERO (Rose-Sandstone Canyon + Full Unclipped Monument) */}
      <section id="overview" data-chapter="overview" className="fm09-hero fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f9-hero" intensity={0.55} />
        <div className="fm09-canyon-split">
          <div className="fm09-canyon-prose">
            <div className="fm-hero-meta-row">
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
              <span className="fm-kicker">{f.formatSubregion(country.subregion)} · {f.loc.capital}</span>
            </div>
            <div className="fm09-native" dir={f.dir}>{country.native_name}</div>
            <h1 className="fm09-title">{f.loc.name}</h1>
            <p className="fm09-authority-line">
              {f.loc.emb_name} · {f.t('est')} {f.founded}
            </p>
            <div className="fm09-stat-pillars">
              <div className="fm09-pillar-stat">
                <span className="fm-kicker">{country.legislature.structure}</span>
                <strong className="tabular-nums">{f.seats > 0 ? f.seats : '—'}</strong>
              </div>
              <div className="fm09-pillar-stat">
                <span className="fm-kicker">{f.t('age_label')}</span>
                <strong className="tabular-nums">{f.votingAge}</strong>
              </div>
              <div className="fm09-pillar-stat">
                <span className="fm-kicker">{f.t('field_full_chamber')}</span>
                <strong className="tabular-nums">{f.termText}</strong>
              </div>
            </div>
            <div className="fm-lang-wrap">
              <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
              <ReplayPortalButton onClick={onReplayCurtain} />
            </div>
          </div>

          <figure className="fm09-facade-bleed">
            <img
              src={f.spec?.photo_url ?? f.landmark.url}
              alt={f.spec?.title ?? f.loc.name}
              className="fm09-facade-img"
              loading="eager"
            />
            <figcaption className="fm09-facade-cap">
              <span className="fm-kicker">{f.t('world_heritage')}</span>
              <span>{f.spec?.title ?? f.loc.capital}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* VERTICAL CLASSICAL COLONNADE TIMELINE & CHARTER */}
      <section id="formation" data-chapter="formation" className="fm09-colonnade-band fm-tex-section">
        <div className="fm-inner fm09-colonnade-grid">
          <div className="fm09-charter-column">
            <div className="fm-kicker">{f.t('field_legal_citation')}</div>
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>
            <p className="fm09-citation">{f.loc.legal_citation}</p>
            <p className="fm-body-copy">{f.loc.legal_summary}</p>
            <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
              {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
            </a>

            <div className="fm09-entablature-pair">
              <article className="fm09-entablature-cell">
                <div className="fm-kicker">{f.t('field_leadership')}</div>
                <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
              </article>
              <article className="fm09-entablature-cell">
                <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
                <p className="fm-body-copy">{f.loc.elections_conducted}</p>
              </article>
            </div>
          </div>

          <aside className="fm09-vertical-colonnade" aria-label={f.t('tab_timeline')}>
            <div className="fm09-flute-shaft" aria-hidden="true" />
            <div className="fm09-colonnade-list">
              <div className="fm-kicker" style={{ marginBottom: 8 }}>{f.t('tab_timeline')}</div>
              {f.milestones.slice(0, 5).map((m, i) => (
                <article key={`${m.year}-${i}`} className="fm09-column-drum">
                  <span className="fm09-drum-capital tabular-nums">{m.year}</span>
                  <div>
                    <strong>{m.title}</strong>
                    <p className="fm-muted-copy">{m.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* CLASSICAL AMPHITHEATER CHAMBER & CONTOUR TERRITORY */}
      <section id="divisions" data-chapter="divisions" className="fm09-amphitheater-band fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f9-act3" intensity={0.45} />
        <div className="fm-inner">
          <div className="fm09-amphi-head">
            <div>
              <div className="fm-kicker">{country.legislature.structure} · {country.legislature.electoral_system_type} · {f.termText}</div>
              <h2 className="fm-section-heading">{f.loc.chamber_name}</h2>
              <p className="fm-muted-copy">{f.adminSentence} · {f.loc.capital}</p>
            </div>
            {f.chambers.length > 1 && (
              <div className="fm-tabs-row" role="tablist">
                {f.chambers.map((ch, idx) => (
                  <button
                    key={ch.chamber_code || ch.name}
                    type="button"
                    role="tab"
                    aria-selected={f.safeIdx === idx}
                    className={`fm-tab-btn ${f.safeIdx === idx ? 'is-active' : ''}`}
                    onClick={() => f.setChamberIdx(idx)}
                  >
                    {idx === 0 ? f.t('lower_chamber') : f.t('upper_chamber')}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="fm09-chamber-split">
            <div className="fm09-chamber-stage">
              <ChamberInstrument
                variant="bicameral_amphitheater"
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

            <div className="fm09-map-stage">
              <StyledTerritoryMap
                styleVariant="contour_rings"
                iso2={country.iso2}
                countryName={f.loc.name}
                capitalLabel={f.loc.capital}
                coords={country.capital_coords}
                proj={f.proj}
              />
              <div className="fm09-registry-note">
                <div className="fm-kicker">{f.t('field_voter_registry')}</div>
                <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 CARVED COLONNADE STATIONS + ARCHIVAL PLATES */}
      <section id="rules" data-chapter="rules" className="fm09-rules fm-tex-section">
        <div className="fm-inner">
          <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>

          <div className="fm09-stoa-row" role="list">
            {f.frames.map((fr) => {
              const Icon = fr.icon
              return (
                <article key={fr.roman} role="listitem" className="fm09-stoa-bay">
                  <div className="fm01-story-top">
                    <span className="fm-roman">{fr.roman}</span>
                    <Icon size={15} aria-hidden="true" />
                  </div>
                  <div className="fm-kicker">{fr.kicker}</div>
                  <h3>{fr.title}</h3>
                  <p className="fm-muted-copy">{fr.body}</p>
                </article>
              )
            })}
          </div>

          <VaultPlatesGallery vault={f.vault} arrangement="panoramic_strip" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
          <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
        </div>
      </section>
    </div>
  )
}
