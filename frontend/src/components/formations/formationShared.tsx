import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ExternalLink, FileCheck2, Play, Scale, Users, Vote, X } from 'lucide-react'
import { ASIA_GEO } from '../../data/asiaGeoData'
import {
  formatCleanAdminSentence,
  formatFoundedYear,
  formatTermYears,
  formatVerifiedDate,
} from '../../data/electoralData'
import type { CountryCulturalTexture, SurfaceMode, SurfacePalette } from '../../data/countryCulturalTextures'
import type { CountryPageBlueprint, GalleryArrangement } from '../../data/countryPageFormations'
import { useI18n } from '../../i18n/I18nContext'
import { useMotion } from '../../context/MotionContext'
import { SourcesList } from '../SourcesList'
import type { CountryRecord, MediaVaultAsset } from '../../types/electiq'

export const NON_ELECTORAL_OR_SUSPENDED = new Set([
  'SA', 'AE', 'BN', 'QA', 'OM', 'KW', 'CN', 'KP', 'AF', 'MM', 'SY', 'LA', 'VN', 'TM', 'YE',
])
export const APPOINTED_UPPER_ISOS = new Set(['BH', 'JO', 'OM', 'KH', 'TH', 'AF', 'MM', 'YE'])
export const CONSULTATIVE_ISOS = new Set(['SA', 'AE', 'BN', 'QA', 'AF'])

export interface FormationProps {
  country: CountryRecord
  texture: CountryCulturalTexture
  surfaceMode: SurfaceMode
  blueprint: CountryPageBlueprint
  ipuSnapshotDate: string | null
  onReplayCurtain?: () => void
}

type LonLat = [number, number]

export function buildCountryProjection(iso2: string, capitalCoords?: { lat: number; lon: number } | null) {
  const feat = ASIA_GEO.features.find((f) => f.id === iso2)
  if (!feat) return null

  const rings: LonLat[][] = []
  const geom = feat.geometry
  if (geom.type === 'Polygon') {
    for (const r of geom.coordinates as LonLat[][]) rings.push(r)
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates as LonLat[][][]) {
      for (const r of poly) rings.push(r)
    }
  }
  if (rings.length === 0) return null

  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const r of rings) {
    for (const [lon, lat] of r) {
      if (lon < minLon) minLon = lon
      if (lon > maxLon) maxLon = lon
      if (lat < minLat) minLat = lat
      if (lat > maxLat) maxLat = lat
    }
  }

  const spanLon = Math.max(0.4, maxLon - minLon)
  const spanLat = Math.max(0.4, maxLat - minLat)
  const cosLat = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const effSpanLon = spanLon * Math.max(0.32, cosLat)

  const W = 520
  const H = 400
  const PAD = 48
  const scale = Math.min((W - PAD * 2) / effSpanLon, (H - PAD * 2) / spanLat)
  const cx = (minLon + maxLon) / 2
  const cy = (minLat + maxLat) / 2

  const project = (lon: number, lat: number): [number, number] => [
    W / 2 + (lon - cx) * Math.max(0.32, cosLat) * scale,
    H / 2 - (lat - cy) * scale,
  ]

  const pathD = rings
    .map((r) => {
      if (r.length < 4) return ''
      // Filter degenerate sliver rings with negligible projected bounding area
      let rx0 = Infinity, rx1 = -Infinity, ry0 = Infinity, ry1 = -Infinity
      const pts = r.map(([lon, lat]) => {
        const p = project(lon, lat)
        if (p[0] < rx0) rx0 = p[0]
        if (p[0] > rx1) rx1 = p[0]
        if (p[1] < ry0) ry0 = p[1]
        if (p[1] > ry1) ry1 = p[1]
        return p
      })
      if ((rx1 - rx0) * (ry1 - ry0) < 0.8) return ''
      return (
        pts
          .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
          .join('') + 'Z'
      )
    })
    .filter(Boolean)
    .join(' ')

  const [capX, capY] = capitalCoords
    ? project(capitalCoords.lon, capitalCoords.lat)
    : feat.properties?.centroid
      ? project(feat.properties.centroid[0], feat.properties.centroid[1])
      : [W / 2, H / 2]

  return {
    pathD,
    W,
    H,
    capX: Math.max(36, Math.min(W - 36, capX)),
    capY: Math.max(36, Math.min(H - 36, capY)),
    isMicro: Boolean(feat.properties?.is_micro) || spanLon < 1.2,
  }
}

export function useFormationData(
  country: CountryRecord,
  texture: CountryCulturalTexture,
  surfaceMode: SurfaceMode
) {
  const { t, tCountry, formatModel, formatSubregion, getEntityLabels, locale, dir } = useI18n()
  const { reduced } = useMotion()
  const [chamberIdx, setChamberIdx] = useState(0)
  const [dossierTab, setDossierTab] = useState<'charter' | 'powers' | 'timeline'>('charter')
  const [kzAfter, setKzAfter] = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  useEffect(() => {
    setChamberIdx(0)
    setDossierTab('charter')
    setKzAfter(false)
    setLightboxIdx(null)
  }, [country.iso2])

  const loc = tCountry(country)
  const pal: SurfacePalette = surfaceMode === 'dark' ? texture.dark : texture.light
  const founded = formatFoundedYear(country.emb.founded_year)
  const entity = getEntityLabels(country.iso2)
  const adminSentence = formatCleanAdminSentence(country)
  const dossier = country.emb_dossier

  const chambers = useMemo(() => {
    const raw = country.legislature.chambers
    if (country.legislature.structure === 'Unicameral') {
      const active = raw.filter((ch) => !ch.suspended)
      return active.length > 0 ? active : raw
    }
    return raw
  }, [country])

  const safeIdx = chamberIdx < chambers.length ? chamberIdx : 0
  const activeChamber = chambers[safeIdx] ?? chambers[0] ?? null
  const rawSeats =
    activeChamber?.statutory_seats ??
    country.legislature.ipu_raw_seats ??
    country.legislature.elected_seats ??
    0
  const seats =
    safeIdx === 0 && country.legislature.elected_seats && country.legislature.elected_seats > 0
      ? country.legislature.elected_seats
      : rawSeats

  const simpleMaj = seats > 0 ? Math.floor(seats / 2) + 1 : 0
  const superMaj = seats > 0 ? Math.ceil((seats * 2) / 3) : 0
  const isConsultative =
    country.emb.emb_model === 'Consultative / Municipal Framework' ||
    CONSULTATIVE_ISOS.has(country.iso2)
  const isAppointedUpper = activeChamber?.role === 'upper_chamber' && APPOINTED_UPPER_ISOS.has(country.iso2)
  const showThresholds =
    seats >= 10 &&
    !activeChamber?.suspended &&
    !NON_ELECTORAL_OR_SUSPENDED.has(country.iso2) &&
    !isAppointedUpper

  const termText = formatTermYears(activeChamber?.term_years ?? country.legislature.term_years)
  const proj = useMemo(
    () => buildCountryProjection(country.iso2, country.capital_coords),
    [country.iso2, country.capital_coords]
  )

  const votingAge =
    typeof country.legislature.voting_age === 'number'
      ? `${country.legislature.voting_age}`
      : country.legislature.voting_age === 'not_applicable'
        ? t('non_electoral_badge')
        : '—'

  const icons = [Users, Vote, Scale, FileCheck2]
  const romans = ['I', 'II', 'III', 'IV']
  const frames =
    loc.frames && loc.frames.length >= 4
      ? loc.frames.slice(0, 4).map((fr, idx) => ({
          roman: romans[idx],
          icon: icons[idx],
          kicker: fr.kicker,
          title: fr.title,
          body: fr.body,
        }))
      : [
          { roman: 'I', icon: Users, kicker: t('field_voter_registry'), title: `${votingAge}`, body: loc.voter_registry_model },
          { roman: 'II', icon: Vote, kicker: t('field_elections_conducted'), title: country.legislature.voting_method, body: loc.elections_conducted },
          { roman: 'III', icon: Scale, kicker: t('field_admin_territory'), title: country.legislature.electoral_system_type, body: `${country.legislature.structure} · ${adminSentence}` },
          { roman: 'IV', icon: FileCheck2, kicker: t('official_authority'), title: loc.emb_name, body: `${loc.capital} · ${formatVerifiedDate()}` },
        ]

  const milestones = loc.timeline.length > 0 ? loc.timeline : (dossier?.constitutional_timeline ?? [])
  const legalSourceUrl = dossier?.legal_instrument.source_url ?? country.emb.official_website_url ?? 'https://data.ipu.org/'
  const portalUrl =
    country.emb.official_website_url ||
    country.legislature.official_parliament_url ||
    country.legislature.official_government_or_emb_url
  const vault: MediaVaultAsset[] = country.media_vault ?? []

  return {
    t,
    tCountry,
    locale,
    dir,
    reduced,
    loc,
    pal,
    entity,
    formatModel,
    formatSubregion,
    founded,
    adminSentence,
    termText,
    chambers,
    safeIdx,
    setChamberIdx,
    activeChamber,
    seats,
    simpleMaj,
    superMaj,
    showThresholds,
    isConsultative,
    proj,
    votingAge,
    frames,
    milestones,
    legalSourceUrl,
    portalUrl,
    vault,
    spec: country.specialty,
    landmark: country.images.landmark,
    flagUrl: country.images.flag.url,
    dossierTab,
    setDossierTab,
    kzAfter,
    setKzAfter,
    lightboxIdx,
    setLightboxIdx,
  }
}

/**
 * Strictly LTR-isolated GeoJSON country silhouette so RTL locales never mirror geography.
 */
export function TerritoryBorderSvg({
  proj,
  countryName,
  capitalLabel,
  medallion = false,
  panoramic = false,
}: {
  proj: ReturnType<typeof buildCountryProjection>
  countryName: string
  capitalLabel: string
  medallion?: boolean
  panoramic?: boolean
}) {
  if (!proj) return null
  return (
    <div
      dir="ltr"
      className={`fm-geo-wrap sgs-geo-ltr-wrap ${medallion ? 'is-medallion' : ''} ${panoramic ? 'is-panoramic' : ''}`}
      style={{ unicodeBidi: 'isolate' }}
    >
      <svg
        viewBox={`0 0 ${proj.W} ${proj.H}`}
        className="fm-geo-svg sgs-geo-svg"
        style={{ direction: 'ltr', unicodeBidi: 'isolate' }}
        role="img"
        aria-label={`Vector border silhouette of ${countryName} marking capital ${capitalLabel}`}
      >
        {(medallion || proj.isMicro) && (
          <circle
            cx={proj.W / 2}
            cy={proj.H / 2}
            r={medallion ? 172 : 76}
            fill="none"
            stroke="var(--tex-accent)"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeDasharray="4 7"
          />
        )}
        <path
          d={proj.pathD}
          fill="color-mix(in srgb, var(--tex-accent) 13%, transparent)"
          stroke="var(--tex-accent)"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <g>
          <circle cx={proj.capX} cy={proj.capY} r="12" fill="none" stroke="var(--tex-secondary)" strokeOpacity="0.7" strokeWidth="1.1" />
          <circle cx={proj.capX} cy={proj.capY} r="4.5" fill="var(--tex-accent)" />
          <line
            x1={proj.capX}
            y1={proj.capY}
            x2={Math.min(proj.W - 140, proj.capX + 52)}
            y2={Math.max(42, proj.capY - 34)}
            stroke="var(--tex-muted)"
            strokeWidth="1"
          />
          <text
            x={Math.min(proj.W - 134, proj.capX + 58)}
            y={Math.max(38, proj.capY - 30)}
            fill="var(--tex-ink)"
            fontSize="12"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.2"
          >
            {capitalLabel.toUpperCase()}
          </text>
        </g>
      </svg>
    </div>
  )
}

export function KazakhstanReformSwitch({
  kzAfter,
  setKzAfter,
}: {
  kzAfter: boolean
  setKzAfter: (v: boolean) => void
}) {
  return (
    <div className="fm-kz-switch" aria-label="Kazakhstan 2026 Kurultai constitutional reform">
      <div className="fm-kz-btns" role="group" aria-label="Kazakhstan before and after August 2026">
        <button
          type="button"
          className={`fm-tab-btn ${!kzAfter ? 'is-active' : ''}`}
          aria-pressed={!kzAfter}
          onClick={() => setKzAfter(false)}
        >
          Before Aug 2026 (148)
        </button>
        <button
          type="button"
          className={`fm-tab-btn ${kzAfter ? 'is-active' : ''}`}
          aria-pressed={kzAfter}
          onClick={() => setKzAfter(true)}
        >
          After Aug 2026 (145)
        </button>
      </div>
      <div className="fm-kz-morph-copy" aria-live="polite">
        <strong className="ci-kin-inline-fig tabular-nums">{kzAfter ? '145' : '148'}</strong>{' '}
        <span className="ci-kin-italic-role">
          {kzAfter ? 'Kurultai (Unicameral)' : '98 Mäjilis (Lower) + 50 Senate (Upper)'}
        </span>
      </div>
      <p className="fm-muted-copy">
        {kzAfter
          ? 'After Aug 2026: One unified 145-seat unicameral Kurultai (−3 statutory seats).'
          : 'Before Aug 2026: Two separate chambers totaling 148 seats (98 Mäjilis + 50 Senate).'}
      </p>
    </div>
  )
}

export function QuorumOrConsultative({
  seats,
  simpleMaj,
  superMaj,
  showThresholds,
  t,
}: {
  seats: number
  simpleMaj: number
  superMaj: number
  showThresholds: boolean
  t: (k: 'field_simple_majority' | 'field_two_thirds' | 'field_full_chamber' | 'non_electoral_badge' | 'non_electoral_note') => string
}) {
  if (seats <= 0) return null
  if (!showThresholds) {
    return (
      <div className="fm-consultative-note">
        <span className="fm-kicker">{t('non_electoral_badge')}</span>
        <p className="fm-muted-copy">{t('non_electoral_note')}</p>
      </div>
    )
  }
  return (
    <div className="fm-quorum-wrap ci-kin-thresholds" aria-label="Constitutional majority thresholds">
      <p className="ci-kin-prose-line">
        <strong className="ci-kin-inline-fig tabular-nums">{simpleMaj}</strong>{' '}
        <span className="ci-kin-italic-role">{t('field_simple_majority')}</span> (50% + 1)
      </p>
      <p className="ci-kin-prose-line">
        <strong className="ci-kin-inline-fig is-secondary tabular-nums">{superMaj}</strong>{' '}
        <span className="ci-kin-italic-role">{t('field_two_thirds')}</span> (2/3)
      </p>
      <p className="ci-kin-prose-line">
        <strong className="ci-kin-inline-fig is-muted tabular-nums">{seats}</strong>{' '}
        <span className="ci-kin-italic-role">{t('field_full_chamber')}</span>
      </p>
    </div>
  )
}

export function FormationLightboxModal({
  vault,
  activeIdx,
  setActiveIdx,
}: {
  vault: MediaVaultAsset[]
  activeIdx: number | null
  setActiveIdx: (i: number | null) => void
}) {
  const { t } = useI18n()

  useEffect(() => {
    if (activeIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null)
      if (e.key === 'ArrowRight') setActiveIdx((activeIdx + 1) % vault.length)
      if (e.key === 'ArrowLeft') setActiveIdx((activeIdx - 1 + vault.length) % vault.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIdx, vault.length, setActiveIdx])

  const roleLabel = (role: MediaVaultAsset['role']) => {
    if (role === 'civic_seat') return t('role_civic_seat')
    if (role === 'judicial_or_chamber') return t('role_judicial_or_chamber')
    return t('role_cultural_monument')
  }

  const activeItem = activeIdx !== null ? vault[activeIdx] : null

  return (
    <AnimatePresence>
      {activeItem && (
        <motion.div
          className="mv-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setActiveIdx(null)}
        >
          <motion.div
            className="mv-lightbox-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mv-lb-topbar">
              <span className="mv-role-inline">{roleLabel(activeItem.role)}</span>
              <button type="button" className="mv-lb-close" onClick={() => setActiveIdx(null)} aria-label={t('close_lightbox')}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="mv-lb-stage">
              <img src={activeItem.url} alt={activeItem.title} className="mv-lb-img" />
              {vault.length > 1 && (
                <>
                  <button
                    type="button"
                    className="mv-lb-nav is-prev"
                    onClick={() => setActiveIdx(((activeIdx ?? 0) - 1 + vault.length) % vault.length)}
                    aria-label="Previous archive photo"
                  >
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="mv-lb-nav is-next"
                    onClick={() => setActiveIdx(((activeIdx ?? 0) + 1) % vault.length)}
                    aria-label="Next archive photo"
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            <div className="mv-lb-caption">
              <div>
                <h4 className="mv-lb-title">{activeItem.title}</h4>
                <p className="mv-lb-credit">
                  {activeItem.author} · {activeItem.license} · {activeItem.width}×{activeItem.height}
                </p>
              </div>
              <a href={activeItem.commons_page} target="_blank" rel="noopener noreferrer" className="mv-lb-link">
                Wikimedia Commons <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function VaultPlatesGallery({
  vault,
  arrangement,
  lightboxIdx,
  setLightboxIdx,
}: {
  vault: MediaVaultAsset[]
  arrangement: GalleryArrangement
  lightboxIdx: number | null
  setLightboxIdx: (i: number | null) => void
}) {
  const { t } = useI18n()
  if (vault.length === 0) return null

  const roleLabel = (role: MediaVaultAsset['role']) => {
    if (role === 'civic_seat') return t('role_civic_seat')
    if (role === 'judicial_or_chamber') return t('role_judicial_or_chamber')
    return t('role_cultural_monument')
  }

  return (
    <div className={`fm-vault-section is-${arrangement}`} aria-label={t('archival_plates_title')}>
      <div className="fm-vault-head">
        <h3 className="fm-vault-title">{t('archival_plates_title')}</h3>
        <p className="fm-muted-copy">{t('archival_plates_sub')}</p>
      </div>
      <div className={`fm-vault-grid is-${arrangement}`} role="list">
        {vault.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="listitem"
            className="fm-vault-card mv-card"
            onClick={() => setLightboxIdx(idx)}
            aria-label={`Inspect ${item.title} (${roleLabel(item.role)})`}
          >
            <div className="fm-vault-thumb-wrap mv-thumb-wrap">
              <img src={item.url} alt={item.title} className="fm-vault-thumb" loading="lazy" decoding="async" />
              <span className="mv-role-tag">{roleLabel(item.role)}</span>
            </div>
            <div className="fm-vault-meta">
              <span className="fm-vault-idx tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
              <div className="fm-vault-card-title">{item.title}</div>
              <div className="fm-vault-credit">{item.author} · {item.license}</div>
            </div>
          </button>
        ))}
      </div>
      <FormationLightboxModal vault={vault} activeIdx={lightboxIdx} setActiveIdx={setLightboxIdx} />
    </div>
  )
}

export function FormationFooterSources({
  country,
  ipuSnapshotDate,
  portalUrl,
  embName,
}: {
  country: CountryRecord
  ipuSnapshotDate: string | null
  portalUrl?: string | null
  embName: string
}) {
  const { t } = useI18n()
  return (
    <div className="fm-footer-sources">
      {portalUrl && (
        <div className="fm-portal-strip">
          <div>
            <div className="fm-kicker">{t('official_authority')}</div>
            <div className="fm-portal-name">{embName}</div>
          </div>
          <a href={portalUrl} target="_blank" rel="noopener noreferrer" className="fm-portal-btn">
            {t('official_portal_btn')} <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      )}
      <SourcesList sources={country.sources} dataNotes={country.data_notes} ipuSnapshotDate={ipuSnapshotDate} />
      <p className="fm-verified-note">{t('verified_label')}</p>
    </div>
  )
}

export function ReplayPortalButton({ onClick }: { onClick?: () => void }) {
  const { t } = useI18n()
  if (!onClick) return null
  return (
    <button type="button" className="fm-replay-btn" onClick={onClick}>
      <Play size={11} aria-hidden="true" />
      <span>{t('replay_intro')}</span>
    </button>
  )
}
