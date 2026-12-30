import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { formatFoundedYear } from '../../data/electoralData'
import { getCountryArt } from '../../data/countryArtManifest'
import { getCountryTexture, type SurfaceMode } from '../../data/countryCulturalTextures'
import { CulturalMaterialSwatch, CulturalTextureLayer } from '../CulturalTextureLayer'
import { useMotion } from '../../context/MotionContext'
import { useI18n } from '../../i18n/I18nContext'
import { CountryLanguageBar } from '../CountryLanguageBar'
import type { CountryRecord } from '../../types/electiq'

interface CulturalMandateBackdropProps {
  country: CountryRecord
  surfaceMode?: SurfaceMode
}

type DossierTab = 'charter' | 'powers' | 'timeline'

/**
 * Option-A Act 02: "Statutory Dossier & Constitutional Referee"
 * Full-bleed 100vw parallax Cultural Monument backdrop paired with a
 * non-overflowing 3-Tab Statutory Dossier Switcher (dynamic `height: auto`)
 * and per-country Official Native Script <-> UI Locale toggle.
 * ZERO invented numeric scores, ZERO battery bars, ZERO animal photos.
 */
export function CulturalMandateBackdrop({ country, surfaceMode }: CulturalMandateBackdropProps) {
  const { reduced } = useMotion()
  const { t, formatModel, tCountry, getEntityLabels } = useI18n()
  const art = getCountryArt(country)
  const texture = getCountryTexture(country.iso2)
  const effMode = surfaceMode ?? texture.surfaceMode
  const stageRef = useRef<HTMLElement>(null)
  const [tab, setTab] = useState<DossierTab>('charter')

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  })

  const imgY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.03, 1.0])

  const spec = country.specialty
  const vaultHero = country.media_vault?.[0]
  const bgUrl = vaultHero?.url ?? spec?.photo_url ?? country.images.landmark.url
  const bgTitle = vaultHero?.title ?? spec?.title ?? country.images.landmark.label ?? country.name
  const bgCredit = vaultHero?.author ?? spec?.author ?? country.images.landmark.photographer_or_author
  const bgLicense = vaultHero?.license ?? spec?.license ?? country.images.landmark.license

  const dossier = country.emb_dossier
  const founded = formatFoundedYear(country.emb.founded_year)
  const entity = getEntityLabels(country.iso2)
  const loc = tCountry(country)

  const displayEmbTitle = loc.emb_name
  const displayCountryTitle = loc.name
  const displayCapital = loc.capital

  const legalSourceUrl = dossier?.legal_instrument.source_url ?? country.emb.official_website_url ?? 'https://data.ipu.org/'
  const milestones = loc.timeline.length > 0 ? loc.timeline : (dossier?.constitutional_timeline ?? [])

  return (
    <section
      ref={stageRef}
      className="cmb-stage"
      aria-label={`${loc.emb_name} — ${loc.name}`}
    >
      <div className="cmb-bg-wrap" aria-hidden="true">
        <motion.img
          src={bgUrl}
          alt=""
          className="cmb-bg-photo"
          loading="lazy"
          decoding="async"
          style={reduced ? undefined : { y: imgY, scale: imgScale }}
        />
        <div
          className="cmb-bg-tint"
          style={{
            background: `linear-gradient(135deg, ${texture.dark.surfaceBg}d9 0%, ${texture.dark.surfaceElevated}a8 52%, ${texture.dark.surfaceBg}f0 100%)`,
          }}
        />
        <CulturalTextureLayer
          texture={texture}
          mode="dark"
          instanceId="act02"
          intensity={1.25}
        />
        <div className="cmb-bg-vignette" />
      </div>

      <div className="cmb-content">
        <div className="cmb-top-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div className="cmb-eyebrow">{t('act02_eyebrow')}</div>
            <span
              className="cmb-material-pill"
              style={{
                borderColor: `${texture.dark.accentPrimary}66`,
                color: texture.dark.inkPrimary,
                background: `${texture.dark.surfaceElevated}cc`,
              }}
              title={texture.originNote}
            >
              <CulturalMaterialSwatch
                texture={texture}
                mode={effMode}
                size={18}
                instanceId="act02-pill"
              />
              <span>{texture.craftName}</span>
            </span>
          </div>

          {/* Prominent Per-Country English <-> National & Regional Language Bar */}
          <CountryLanguageBar iso2={country.iso2} countryName={loc.name} variant="dossier" />
        </div>

        {/* Balanced Statutory Authority Header */}
        <div className="cmb-header-block">
          <span className="cmb-num-kicker" style={{ color: art.accentDark }}>
            {founded === 'Not applicable' || founded === 'Not documented'
              ? formatModel(country.emb.emb_model)
              : `${t('est')} ${founded} · ${formatModel(country.emb.emb_model)}`}
          </span>
          <h2 className="cmb-display-line">
            {displayEmbTitle}
          </h2>
          <p className="cmb-editorial-note">
            {displayCountryTitle} · {displayCapital} — {loc.legal_citation}
          </p>
        </div>

        {/* 3-Tab Statutory Dossier Switcher (Dynamic height, zero clipping!) */}
        <div className="cmb-dossier-tabs" role="tablist" aria-label={t('act02_eyebrow')}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'charter'}
            className={`cmb-tab-btn ${tab === 'charter' ? 'is-active' : ''}`}
            onClick={() => setTab('charter')}
          >
            {t('tab_charter')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'powers'}
            className={`cmb-tab-btn ${tab === 'powers' ? 'is-active' : ''}`}
            onClick={() => setTab('powers')}
          >
            {t('tab_powers')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'timeline'}
            className={`cmb-tab-btn ${tab === 'timeline' ? 'is-active' : ''}`}
            onClick={() => setTab('timeline')}
          >
            {t('tab_timeline')}
          </button>
        </div>

        <div className="cmb-tab-panel-wrap">
          <AnimatePresence mode="wait">
            {tab === 'charter' && (
              <motion.div
                key="charter"
                className="cmb-panel"
                initial={reduced ? undefined : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.28 }}
              >
                <div className="cmb-spec-grid">
                  <div className="cmb-spec-item">
                    <div className="cmb-node-kicker">{t('field_legal_citation')}</div>
                    <div className="cmb-spec-lead">{loc.legal_citation}</div>
                    <p className="cmb-spec-body">{loc.legal_summary}</p>
                    <a
                      href={legalSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cmb-source-chip"
                    >
                      {t('source_reference')} <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  </div>
                  <div className="cmb-spec-item">
                    <div className="cmb-node-kicker">{t('field_leadership')}</div>
                    <p className="cmb-spec-body">{loc.leadership_and_tenure}</p>
                    {loc.emb_native && (
                      <div className="cmb-native-meta">
                        <span dir={entity?.is_rtl ? 'rtl' : 'ltr'} style={{ unicodeBidi: 'isolate' }}>
                          {loc.emb_native}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'powers' && (
              <motion.div
                key="powers"
                className="cmb-panel"
                initial={reduced ? undefined : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.28 }}
              >
                <div className="cmb-spec-grid is-2x2">
                  <div className="cmb-spec-item">
                    <div className="cmb-node-kicker">{t('field_elections_conducted')}</div>
                    <p className="cmb-spec-body">{loc.elections_conducted}</p>
                  </div>
                  <div className="cmb-spec-item">
                    <div className="cmb-node-kicker">{t('field_voter_registry')}</div>
                    <p className="cmb-spec-body">{loc.voter_registry_model}</p>
                  </div>
                  <div className="cmb-spec-item">
                    <div className="cmb-node-kicker">{t('field_leadership')}</div>
                    <p className="cmb-spec-body">{loc.leadership_and_tenure}</p>
                  </div>
                  <div className="cmb-spec-item">
                    <div className="cmb-node-kicker">{t('field_dispute')}</div>
                    <p className="cmb-spec-body">{loc.dispute_adjudication}</p>
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'timeline' && (
              <motion.div
                key="timeline"
                className="cmb-panel"
                initial={reduced ? undefined : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.28 }}
              >
                <div className="cmb-timeline-list" role="list">
                  {milestones.map((m, i) => (
                    <div key={`${m.year}-${i}`} role="listitem" className="cmb-timeline-row">
                      <span className="cmb-tl-year tabular-nums" dir="ltr" style={{ color: art.accentDark }}>
                        {m.year}
                      </span>
                      <div>
                        <div className="cmb-tl-title">{m.title}</div>
                        <p className="cmb-spec-body">{m.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="cmb-footer-meta">
          <span>
            {t('world_heritage')}: <strong>{bgTitle}</strong> · {bgCredit} ({bgLicense})
          </span>
          {country.emb.official_website_url && (
            <a
              href={country.emb.official_website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="cmb-portal-link"
            >
              {t('official_portal_btn')} <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
