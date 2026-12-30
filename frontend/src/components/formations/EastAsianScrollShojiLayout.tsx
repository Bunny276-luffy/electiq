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
 * FORMATION 02 — EastAsianScrollShojiLayout (JP, KR, CN, MN, KP)
 * Vertical Folding Shoji Screen:
 * - Vertical chapter seals (一, 二, 三, 四) in the margin gutter (NO "ACT 02/03/04" labels, NO repeated dividers!)
 * - Shippori Mincho typography, Hanko ink-wash brush map, VERTICAL skyscraper proportion pillars!
 */
export function EastAsianScrollShojiLayout({
  country,
  texture,
  surfaceMode,
  blueprint,
  ipuSnapshotDate,
  onReplayCurtain,
}: FormationProps) {
  const f = useFormationData(country, texture, surfaceMode)
  const sidePhotoA = f.vault[0]?.url ?? f.landmark.url
  const sidePhotoB = f.vault[1]?.url ?? f.vault[0]?.url ?? f.landmark.url
  const chamberMetrics = f.chambers.map((ch, idx) => ({
    label: f.locale === 'en' ? (ch.name || f.loc.chamber_name) : (idx === 0 ? f.loc.chamber_name : ch.name),
    seats: idx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : (ch.statutory_seats ?? f.seats),
  }))

  return (
    <div
      className="fm-root fm02-shoji"
      data-formation-id="2"
      data-formation-component="EastAsianScrollShojiLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* 一 · 3-Panel Shoji Asymmetric Bento Screen */}
      <section id="overview" data-chapter="overview" className="fm02-hero fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f2-hero" intensity={0.8} />
        <div className="fm02-shoji-screen">
          <aside className="fm02-spine-col">
            <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-sm" />
            <div className="fm02-vertical-title" lang={f.locale}>
              {country.native_name}
            </div>
            <CulturalMaterialSwatch texture={texture} mode={surfaceMode} size={24} instanceId="f2-sw" />
            <span className="fm02-spine-iso">一 · {country.iso2}</span>
          </aside>

          <div className="fm02-center-panel">
            <div className="fm02-center-head">
              <div className="fm-kicker">{f.formatSubregion(country.subregion)} · {f.loc.capital}</div>
              <h1 className="fm02-title">{f.loc.name}</h1>
              <p className="fm-muted-copy">{f.loc.emb_name} · {f.t('est')} {f.founded}</p>
              <div className="fm-lang-wrap">
                <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
                <ReplayPortalButton onClick={onReplayCurtain} />
              </div>
            </div>
            <div className="fm02-main-frame mv-thumb-wrap">
              <img src={f.landmark.url} alt={f.landmark.label ?? f.loc.name} className="fm02-cover-img" loading="eager" />
              <span className="fm02-frame-caption">{f.landmark.label ?? f.loc.capital}</span>
            </div>
          </div>

          <div className="fm02-end-stack">
            <figure className="fm02-stack-plate mv-thumb-wrap">
              <img src={sidePhotoA} alt={f.vault[0]?.title ?? f.loc.capital} className="fm02-cover-img" loading="eager" />
              <figcaption>{f.vault[0]?.title ?? f.loc.capital}</figcaption>
            </figure>
            <figure className="fm02-stack-plate mv-thumb-wrap">
              <img src={sidePhotoB} alt={f.vault[1]?.title ?? f.loc.capital} className="fm02-cover-img" loading="eager" />
              <figcaption>{f.vault[1]?.title ?? f.loc.capital}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 二 · Open-Paper Staggered Reading Scroll with Vertical Margin Seal */}
      <section id="formation" data-chapter="formation" className="fm02-mandate fm-tex-section">
        <div className="fm-inner fm02-sealed-band">
          <div className="fm02-margin-seal" aria-hidden="true">二</div>
          <div>
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>
            <div className="fm02-scroll-row-a">
              <article className="fm02-paper-cell">
                <div className="fm-kicker">{f.t('field_legal_citation')}</div>
                <strong className="fm-lead-line">{f.loc.legal_citation}</strong>
                <p className="fm-body-copy">{f.loc.legal_summary}</p>
                <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
                  {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
                </a>
              </article>
              <article className="fm02-paper-cell">
                <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
                <p className="fm-body-copy">{f.loc.elections_conducted}</p>
                <div className="fm-kicker" style={{ marginTop: 12 }}>{f.t('field_leadership')}</div>
                <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
              </article>
            </div>

            <div className="fm02-scroll-row-b">
              <article className="fm02-paper-cell">
                <div className="fm-kicker">{f.t('field_voter_registry')}</div>
                <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
                <div className="fm-kicker" style={{ marginTop: 12 }}>{f.t('field_dispute')}</div>
                <p className="fm-body-copy">{f.loc.dispute_adjudication}</p>
              </article>
              <article className="fm02-paper-cell">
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
        </div>
      </section>

      {/* 三 · Hanko Ink-Wash Map Banner ABOVE Vertical Skyscraper Proportion Pillars */}
      <section id="divisions" data-chapter="divisions" className="fm02-territory fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f2-act3" intensity={0.65} />
        <div className="fm-inner fm02-sealed-band">
          <div className="fm02-margin-seal" aria-hidden="true">三</div>
          <div>
            <div className="fm02-pano-map-banner">
              <div className="fm02-pano-meta">
                <h2 className="fm-section-heading">{f.adminSentence}</h2>
                <p className="fm-muted-copy">{f.loc.capital} · {country.legislature.structure} · {f.termText}</p>
              </div>
              <StyledTerritoryMap
                styleVariant="hanko_ink"
                iso2={country.iso2}
                countryName={f.loc.name}
                capitalLabel={f.loc.capital}
                coords={country.capital_coords}
                proj={f.proj}
              />
            </div>

            <div className="fm02-pillars-pair">
              <article className="fm02-pillar-card">
                <div className="fm-kicker">{country.legislature.electoral_system_type}</div>
                <h3 className="fm-chamber-heading">{f.loc.chamber_name}</h3>
                <ChamberInstrument
                  variant="shoji_chamber"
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
              </article>
              <article className="fm02-pillar-card is-meta-pillar">
                <div className="fm-kicker">{f.t('field_admin_territory')}</div>
                <div className="fm02-meta-big">{f.adminSentence}</div>
                <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
                <div className="fm-kicker" style={{ marginTop: 12 }}>{f.t('field_dispute')}</div>
                <p className="fm-muted-copy">{f.loc.dispute_adjudication}</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 四 · Descending Staggered Staircase + Asymmetric Plates */}
      <section id="rules" data-chapter="rules" className="fm02-rules fm-tex-section">
        <div className="fm-inner fm02-sealed-band">
          <div className="fm02-margin-seal" aria-hidden="true">四</div>
          <div>
            <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>

            <div className="fm02-staircase" role="list">
              {f.frames.map((fr, idx) => {
                const Icon = fr.icon
                return (
                  <article key={fr.roman} role="listitem" className={`fm02-stair-step step-${idx + 1}`}>
                    <span className="fm-roman">{fr.roman}</span>
                    <div className="fm02-stair-body">
                      <div className="fm-kicker" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Icon size={13} aria-hidden="true" /> {fr.kicker}
                      </div>
                      <h3>{fr.title}</h3>
                      <p className="fm-muted-copy">{fr.body}</p>
                    </div>
                  </article>
                )
              })}
            </div>

            <VaultPlatesGallery vault={f.vault} arrangement="asymmetric_pair" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
            <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
          </div>
        </div>
      </section>
    </div>
  )
}
