import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import {
  EMB_MODELS,
  getGovernanceCounts,
} from '../data/electoralData'
import { EMB_MODEL_COLORS } from '../data/asiaGeoData'
import { useI18n } from '../i18n/I18nContext'
import { AsiaGlobe3D } from './AsiaGlobe3D'
import type { CountryRecord, EmbModel } from '../types/electiq'

interface SharedAtlasState {
  activeModel: EmbModel | 'ALL'
  setActiveModel: (m: EmbModel | 'ALL') => void
  selectedIso: string
  setSelectedIso: (iso: string) => void
  onTapPreview: (c: CountryRecord | null) => void
  onEnterCountry: (iso2: string) => void
}

export function useSharedAsiaAtlas() {
  const navigate = useNavigate()
  const [activeModel, setActiveModel] = useState<EmbModel | 'ALL'>('ALL')
  const [selectedIso, setSelectedIso] = useState<string>('IN')
  const [tapPreview, setTapPreview] = useState<CountryRecord | null>(null)
  const onEnterCountry = (iso2: string) => navigate(`/country/${iso2}`)
  return {
    activeModel,
    setActiveModel,
    selectedIso,
    setSelectedIso,
    tapPreview,
    onTapPreview: setTapPreview,
    onEnterCountry,
  }
}

export function GovernanceLegendBar({
  activeModel,
  setActiveModel,
}: {
  activeModel: EmbModel | 'ALL'
  setActiveModel: (m: EmbModel | 'ALL') => void
}) {
  const counts = useMemo(() => getGovernanceCounts(), [])
  const { t, formatModel } = useI18n()
  return (
    <div className="asia-map-legend" role="group" aria-label="4-Governance-Model Color Key">
      <button
        type="button"
        className={`legend-pill ${activeModel === 'ALL' ? 'active' : ''}`}
        onClick={() => setActiveModel('ALL')}
      >
        {t('legend_all')}
      </button>
      {EMB_MODELS.map((m) => (
        <button
          key={m}
          type="button"
          className={`legend-pill ${activeModel === m ? 'active' : ''}`}
          data-model-color={EMB_MODEL_COLORS[m]}
          style={
            activeModel === m
              ? { borderColor: EMB_MODEL_COLORS[m], color: EMB_MODEL_COLORS[m] }
              : undefined
          }
          onClick={() => setActiveModel(activeModel === m ? 'ALL' : m)}
        >
          <span className="legend-dot" style={{ background: EMB_MODEL_COLORS[m] }} />
          {formatModel(m, true)} <strong className="tabular-nums">{counts[m]}</strong>
        </button>
      ))}
    </div>
  )
}

/**
 * Top Hero 3D Golden-Boundary Globe (always visible at the top of `/`).
 */
export function HeroGlobeTop({
  activeModel,
  setActiveModel,
  selectedIso,
  setSelectedIso,
  onTapPreview,
}: SharedAtlasState) {
  return (
    <div className="unified-atlas-stage" id="atlas-globe-top">
      <div style={{ marginBottom: 12 }}>
        <GovernanceLegendBar activeModel={activeModel} setActiveModel={setActiveModel} />
      </div>
      <AsiaGlobe3D
        activeModel={activeModel}
        selectedIso2={selectedIso}
        onSelectCountry={setSelectedIso}
        onTapPreview={(c) => onTapPreview(c)}
      />
    </div>
  )
}

import { AsiaVectorMapSection } from './AsiaVectorMapSection'

export { AsiaVectorMapSection as AsiaFlatMapSection }

export function MobileTapPreviewSheet({
  tapPreview,
  onClose,
  onEnter,
}: {
  tapPreview: CountryRecord | null
  onClose: () => void
  onEnter: (iso2: string) => void
}) {
  return (
    <AnimatePresence>
      {tapPreview && (
        <motion.div
          key={`tap-sheet-${tapPreview.iso2}`}
          role="dialog"
          aria-label={`${tapPreview.name} quick preview`}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.2 }}
          className="mobile-tap-sheet"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <img
              src={tapPreview.images.flag.url}
              alt={`${tapPreview.name} flag`}
              className="country-flag-img"
              loading="eager"
              decoding="sync"
              style={{ width: 48, minWidth: 48, height: 32, background: 'rgba(255,255,255,0.08)' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 600, lineHeight: 1.05 }}>
                {tapPreview.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--atlas-gold)', fontStyle: 'italic' }}>
                {tapPreview.native_name} · {tapPreview.emb.emb_model}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--atlas-ivory-muted)', marginTop: 4 }}>
                {tapPreview.emb.name}
              </div>
            </div>
            <button
              type="button"
              aria-label="Close country preview"
              onClick={onClose}
              style={{
                border: '1px solid rgba(246,243,235,0.2)',
                background: 'transparent',
                color: 'var(--atlas-ivory)',
                width: 30,
                height: 30,
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={14} />
            </button>
          </div>
          <button
            type="button"
            className="btn btn-gold"
            style={{ width: '100%', marginTop: 14 }}
            onClick={() => onEnter(tapPreview.iso2)}
          >
            Explore {tapPreview.name} <ArrowRight size={14} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
