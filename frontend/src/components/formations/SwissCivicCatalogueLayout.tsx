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
 * FORMATION 05 — SwissCivicCatalogueLayout (SG, IL, TR, CY, GE, AM, LB, MY)
 * TRUE 2-PANE PERSISTENT STICKY SPLIT PAGE on desktop:
 * - Left 38% sticky pane: Architectural photo, CAT. index, blueprint cadastre map, § 01–§ 04 index!
 * - Right 62% scrolling pane: Swiss Law Ledger, Radial Quorum Ring, Metro-Node Track, Contact Sheet!
 * - Plus Jakarta Sans clean Neo-Grotesque typography, ZERO repeated dividers, ZERO "ACT 02/03/04" labels!
 */
export function SwissCivicCatalogueLayout({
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
      className="fm-root fm05-swiss fm05-sticky-split-page"
      data-formation-id="5"
      data-formation-component="SwissCivicCatalogueLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* OPENING 50/50 UNOBSTRUCTED MUSEUM CATALOGUE SPLIT */}
      <section id="overview" data-chapter="overview" className="fm05-hero">
        <div className="fm05-spec-sheet fm-tex-section">
          <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f5-hero" intensity={0.45} />
          <div className="fm05-spec-inner">
            <div className="fm05-cat-num">
              {f.formatSubregion(country.subregion)} · {f.formatModel(country.emb.emb_model, true)}
            </div>
            <div className="fm-hero-meta-row">
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
              <CulturalMaterialSwatch texture={texture} mode={surfaceMode} size={22} instanceId="f5-sw" />
              <span className="fm-kicker">{f.loc.capital} · {f.t('est')} {f.founded}</span>
            </div>
            <h1 className="fm05-title">{f.loc.name}</h1>
            <div className="fm05-native">{country.native_name}</div>
            <dl className="fm05-spec-dl">
              <div><dt>{f.t('official_authority')}</dt><dd>{f.loc.emb_name}</dd></div>
              <div><dt>{f.t('est')}</dt><dd className="tabular-nums">{f.founded}</dd></div>
              <div><dt>{f.t('field_admin_territory')}</dt><dd>{f.adminSentence}</dd></div>
              <div><dt>{f.t('field_full_chamber')}</dt><dd className="tabular-nums">{f.seats > 0 ? f.seats : '—'} · {country.legislature.structure}</dd></div>
            </dl>
            <div className="fm-lang-wrap">
              <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
              <ReplayPortalButton onClick={onReplayCurtain} />
            </div>
          </div>
        </div>

        <div className="fm05-photo-pane">
          <img
            src={f.landmark.url}
            alt={f.landmark.label ?? f.loc.name}
            className="fm05-unobstructed-photo"
            loading="eager"
          />
        </div>
      </section>

      {/* PERSISTENT 2-PANE STICKY SPLIT BODY (38% sticky left rail / 62% scrolling right dossier) */}
      <div className="fm05-split-body" data-sticky-split="true">
        <aside className="fm05-sticky-rail">
          <div className="fm05-rail-inner">
            <div className="fm05-rail-head">
              <span className="fm05-cat-num">{f.formatSubregion(country.subregion)}</span>
              <strong className="fm05-rail-title">{f.loc.name}</strong>
            </div>

            <StyledTerritoryMap
              styleVariant="blueprint_cadastre"
              iso2={country.iso2}
              countryName={f.loc.name}
              capitalLabel={f.loc.capital}
              coords={country.capital_coords}
              proj={f.proj}
            />

            <nav className="fm05-rail-index" aria-label="Section index">
              <a href="#formation"><span>§ 01</span> {f.t('field_legal_citation')}</a>
              <a href="#divisions"><span>§ 02</span> {f.loc.chamber_name}</a>
              <a href="#rules"><span>§ 03</span> {f.t('act04_title')}</a>
              <a href="#archive"><span>§ 04</span> {f.t('archival_plates_title')}</a>
            </nav>
          </div>
        </aside>

        <main className="fm05-scroll-pane">
          {/* § 01 · Numbered Swiss Law Ledger Table */}
          <section id="formation" data-chapter="formation" className="fm05-pane-block">
            <div className="fm05-sec-marker tabular-nums">§ 01</div>
            <h2 className="fm-section-heading">{f.loc.emb_name}</h2>
            <div className="fm05-ledger-table">
              <div className="fm05-ledger-row">
                <div className="fm05-row-key">
                  <span className="tabular-nums">01</span>
                  <strong>{f.t('field_legal_citation')}</strong>
                </div>
                <div className="fm05-row-val">
                  <strong className="fm-lead-line">{f.loc.legal_citation}</strong>
                  <p className="fm-body-copy">{f.loc.legal_summary}</p>
                  <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
                    {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="fm05-ledger-row">
                <div className="fm05-row-key">
                  <span className="tabular-nums">02</span>
                  <strong>{f.t('tab_powers').replace(/^\d+\s*[·.]\s*/, '')}</strong>
                </div>
                <div className="fm05-row-val fm05-two-sub">
                  <div>
                    <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
                    <p className="fm-body-copy">{f.loc.elections_conducted}</p>
                  </div>
                  <div>
                    <div className="fm-kicker">{f.t('field_leadership')}</div>
                    <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
                  </div>
                </div>
              </div>

              <div className="fm05-ledger-row">
                <div className="fm05-row-key">
                  <span className="tabular-nums">03</span>
                  <strong>{f.t('tab_timeline').replace(/^\d+\s*[·.]\s*/, '')}</strong>
                </div>
                <div className="fm05-row-val fm05-tl-inline">
                  {f.milestones.slice(0, 4).map((m, i) => (
                    <div key={`${m.year}-${i}`} className="fm05-tl-chip">
                      <span className="fm-tl-year tabular-nums">{m.year}</span>
                      <strong>{m.title}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* § 02 · Radial Quorum Gauge + Specs */}
          <section id="divisions" data-chapter="divisions" className="fm05-pane-block">
            <div className="fm05-sec-marker tabular-nums">§ 02</div>
            <h2 className="fm-section-heading">{f.loc.chamber_name}</h2>
            <p className="fm-muted-copy">{country.legislature.structure} · {country.legislature.electoral_system_type} · {f.termText}</p>
            <div className="fm05-gauge-bento">
              <article className="fm05-bento-tile">
                <ChamberInstrument
                  variant="rotunda_ring"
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
              <article className="fm05-bento-tile">
                <div className="fm-kicker">{f.t('field_voter_registry')}</div>
                <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
                <div className="fm-kicker" style={{ marginTop: 16 }}>{f.t('field_dispute')}</div>
                <p className="fm-body-copy">{f.loc.dispute_adjudication}</p>
              </article>
            </div>
          </section>

          {/* § 03 · Connected Horizontal Metro-Node Track */}
          <section id="rules" data-chapter="rules" className="fm05-pane-block">
            <div className="fm05-sec-marker tabular-nums">§ 03</div>
            <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>
            <div className="fm05-metro-track" role="list">
              <div className="fm05-metro-rail" aria-hidden="true" />
              {f.frames.map((fr, idx) => (
                <article key={fr.roman} role="listitem" className="fm05-metro-node">
                  <span className="fm05-node-circle tabular-nums">{idx + 1}</span>
                  <div className="fm-kicker">{fr.kicker}</div>
                  <h3>{fr.title}</h3>
                  <p className="fm-muted-copy">{fr.body}</p>
                </article>
              ))}
            </div>
          </section>

          {/* § 04 · Contact Sheet & Sources */}
          <section id="archive" className="fm05-pane-block">
            <div className="fm05-sec-marker tabular-nums">§ 04</div>
            <VaultPlatesGallery vault={f.vault} arrangement="numbered_index" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
            <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
          </section>
        </main>
      </div>
    </div>
  )
}
