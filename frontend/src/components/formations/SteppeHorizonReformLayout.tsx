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
 * FORMATION 04 — SteppeHorizonReformLayout (KZ, UZ, KG, TJ, TM, AZ)
 * Panoramic Horizontal Ribbon & Bento:
 * - Space Grotesk geometric typography, NO repeated dividers, NO "ACT 02/03/04" labels!
 * - Top hairline progress ribbon, Steppe Meridian map, Dual-to-Single Fusion Track (`KZ` 98+50 -> 145!)
 */
export function SteppeHorizonReformLayout({
  country,
  texture,
  surfaceMode,
  blueprint,
  ipuSnapshotDate,
  onReplayCurtain,
}: FormationProps) {
  const f = useFormationData(country, texture, surfaceMode)
  const chamberMetrics = f.chambers.map((ch, idx) => ({
    label: f.locale === 'en' ? (ch.name || f.loc.chamber_name) : (idx === 0 ? f.loc.chamber_name : ch.name),
    seats: idx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : (ch.statutory_seats ?? f.seats),
  }))

  return (
    <div
      className="fm-root fm04-steppe"
      data-formation-id="4"
      data-formation-component="SteppeHorizonReformLayout"
      data-hero-variant={blueprint.heroFrameVariant}
      data-accent-rule={blueprint.accentRuleStyle}
    >
      {/* Masthead ABOVE 21:9 Cinema Letterbox */}
      <section id="overview" data-chapter="overview" className="fm04-hero fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f4-hero" intensity={0.7} />
        <div className="fm-inner fm04-masthead">
          <div className="fm04-mast-left">
            <div className="fm-hero-meta-row">
              <img src={f.flagUrl} alt={`Flag of ${f.loc.name}`} className="country-flag-img fm-flag-md" />
              <span className="fm-kicker">{f.formatSubregion(country.subregion)} · {f.loc.capital}</span>
            </div>
            <h1 className="fm04-title">
              {f.loc.name} <span className="fm04-native">{country.native_name}</span>
            </h1>
          </div>
          <div className="fm04-mast-right">
            <CountryLanguageBar iso2={country.iso2} countryName={f.loc.name} variant="dossier" />
            <ReplayPortalButton onClick={onReplayCurtain} />
          </div>
        </div>

        <div className="fm04-letterbox-wrap">
          <img src={f.landmark.url} alt={f.landmark.label ?? f.loc.name} className="fm04-letterbox-img" loading="eager" />
          <span className="fm04-letterbox-cap">{f.landmark.label ?? f.loc.capital}</span>
        </div>

        <div className="fm-inner fm04-telemetry-strip">
          <div><span className="fm-kicker">{f.t('est')}</span><strong className="tabular-nums">{f.founded}</strong></div>
          <div><span className="fm-kicker">{f.t('field_full_chamber')}</span><strong className="tabular-nums">{f.seats > 0 ? f.seats : '—'}</strong></div>
          <div><span className="fm-kicker">{f.t('age_label')}</span><strong className="tabular-nums">{f.votingAge}</strong></div>
          <div><span className="fm-kicker">Capital</span><strong className="fm04-craft-val">{f.loc.capital}</strong></div>
        </div>
      </section>

      {/* HORIZONTAL CHRONICLE RIBBON & 3-TILE BENTO */}
      <section id="formation" data-chapter="formation" className="fm04-mandate fm-tex-section">
        <div className="fm-inner">
          <h2 className="fm-section-heading">{f.loc.emb_name}</h2>

          <div className="fm04-chronicle-ribbon" role="list">
            {f.milestones.slice(0, 4).map((m, i) => (
              <div key={`${m.year}-${i}`} role="listitem" className="fm04-ribbon-node">
                <span className="fm-tl-year tabular-nums">{m.year}</span>
                <strong>{m.title}</strong>
                <small className="fm-muted-copy">{m.detail}</small>
              </div>
            ))}
          </div>

          <div className="fm04-mosaic-trio">
            <article className="fm04-mosaic-panel">
              <div className="fm-kicker">{f.t('field_legal_citation')}</div>
              <strong className="fm-lead-line">{f.loc.legal_citation}</strong>
              <p className="fm-body-copy">{f.loc.legal_summary}</p>
              <a href={f.legalSourceUrl} target="_blank" rel="noopener noreferrer" className="fm-inline-link">
                {f.t('source_reference')} <ExternalLink size={12} aria-hidden="true" />
              </a>
            </article>
            <article className="fm04-mosaic-panel">
              <div className="fm-kicker">{f.t('field_elections_conducted')}</div>
              <p className="fm-body-copy">{f.loc.elections_conducted}</p>
              <div className="fm-kicker" style={{ marginTop: 10 }}>{f.t('field_leadership')}</div>
              <p className="fm-body-copy">{f.loc.leadership_and_tenure}</p>
            </article>
            <article className="fm04-mosaic-panel">
              <div className="fm-kicker">{f.t('field_voter_registry')}</div>
              <p className="fm-body-copy">{f.loc.voter_registry_model}</p>
              <div className="fm-kicker" style={{ marginTop: 10 }}>{f.t('field_dispute')}</div>
              <p className="fm-body-copy">{f.loc.dispute_adjudication}</p>
            </article>
          </div>
        </div>
      </section>

      {/* INVERTED SPATIAL SPLIT: Fusion Track on START, Steppe Meridian Map on END */}
      <section id="divisions" data-chapter="divisions" className="fm04-territory fm-tex-section">
        <CulturalTextureLayer texture={texture} mode={surfaceMode} instanceId="f4-act3" intensity={0.6} />
        <div className="fm-inner fm04-inverted-split">
          <div className="fm04-scale-start">
            <div className="fm-kicker">{country.legislature.structure} · {country.legislature.electoral_system_type} · {f.termText}</div>
            <h2 className="fm-section-heading">{f.locale === 'en' ? (f.activeChamber?.name || f.loc.chamber_name) : (f.safeIdx === 0 ? f.loc.chamber_name : (f.activeChamber?.name ?? f.loc.chamber_name))}</h2>
            <p className="fm-muted-copy" style={{ marginBottom: 16 }}>{f.adminSentence}</p>
            <ChamberInstrument
              variant="kurultai_morph"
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
              isKazakhstan={country.iso2 === 'KZ'}
              kzAfter={f.kzAfter}
              onToggleKz={f.setKzAfter}
            />
          </div>

          <div className="fm04-map-end mv-thumb-wrap">
            <StyledTerritoryMap
              styleVariant="steppe_meridian"
              iso2={country.iso2}
              countryName={f.loc.name}
              capitalLabel={f.loc.capital}
              coords={country.capital_coords}
              proj={f.proj}
            />
          </div>
        </div>
      </section>

      {/* INTERLOCKING 2-TRACK RAIL + PANORAMIC STRIP */}
      <section id="rules" data-chapter="rules" className="fm04-rules fm-tex-section">
        <div className="fm-inner">
          <h2 className="fm-section-heading">{f.isConsultative ? f.t('act04_title_consult') : f.t('act04_title')}</h2>

          <div className="fm04-dual-tracks" role="list">
            <div className="fm04-track is-upper">
              {f.frames.slice(0, 2).map((fr) => (
                <article key={fr.roman} role="listitem" className="fm04-track-card">
                  <span className="fm-roman">{fr.roman}</span>
                  <div>
                    <div className="fm-kicker">{fr.kicker}</div>
                    <h3>{fr.title}</h3>
                    <p className="fm-muted-copy">{fr.body}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="fm04-track is-lower">
              {f.frames.slice(2, 4).map((fr) => (
                <article key={fr.roman} role="listitem" className="fm04-track-card">
                  <span className="fm-roman">{fr.roman}</span>
                  <div>
                    <div className="fm-kicker">{fr.kicker}</div>
                    <h3>{fr.title}</h3>
                    <p className="fm-muted-copy">{fr.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <VaultPlatesGallery vault={f.vault} arrangement="panoramic_strip" lightboxIdx={f.lightboxIdx} setLightboxIdx={f.setLightboxIdx} />
          <FormationFooterSources country={country} ipuSnapshotDate={ipuSnapshotDate} portalUrl={f.portalUrl} embName={f.loc.emb_name} />
        </div>
      </section>
    </div>
  )
}
