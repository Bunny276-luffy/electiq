import { AnimatePresence, motion } from 'framer-motion'
import type { CountryTechManifest } from '../data/asia48TechManifest'
import { useMotion } from '../context/MotionContext'

export interface TransitionCurtainPassProps {
  active: boolean
  manifest: CountryTechManifest
}

const IRIS_PRESETS = new Set([
  'jaali_iris', 'hex_glass_iris', 'ger_toono', 'gypsum_iris', 'dome_ripple',
  'palm_aperture', 'qamariya_bloom', 'shanyrak_beam', 'girih_spiral', 'disc_mosaic',
  'orosi_refraction', 'batik_voronoi',
])

const DOOR_PRESETS = new Set([
  'shoji_slide', 'dzong_doors', 'ishtar_gate', 'capiz_pane', 'ablaq_lock',
  'granite_canyon', 'siq_cleft', 'tais_zipper', 'silk_scroll', 'bamboo_blind',
])

const DIAMOND_PRESETS = new Set([
  'pietra_dura', 'tesserae_snap', 'khachkar_stencil', 'tatreez_wipe',
  'mosaic_wave', 'songket_weave', 'najeon_lacquer', 'prism_split',
])

/**
 * Silent, text-free GPU Motion-Graphics Presentation Transition Pass.
 * Driven purely by each country's bespoke `transitionGLSL` archetype:
 * - Iris / Mandala Aperture
 * - Dual Sliding Doors (Shoji / Dzong / Canyon)
 * - Faceted Diamond Clip-Path
 * - Diagonal Sand/Wave Crest Sweep
 * Zero exposed developer labels, zero transition text flashes.
 */
export function TransitionCurtainPass({ active, manifest }: TransitionCurtainPassProps) {
  const { reduced } = useMotion()
  if (reduced) return null

  const preset = manifest.transitionGLSL
  const isIris = IRIS_PRESETS.has(preset)
  const isDoor = DOOR_PRESETS.has(preset)
  const isDiamond = DIAMOND_PRESETS.has(preset)

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="asiatica-transition-pass"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 82,
            pointerEvents: 'none',
            overflow: 'hidden',
          }}
        >
          {isIris ? (
            <motion.div
              initial={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0.92 }}
              animate={{ clipPath: 'circle(125% at 50% 50%)', opacity: 0.92 }}
              exit={{ clipPath: 'circle(0% at 50% 50%)', opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.65, 0, 0.25, 1] }}
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(circle, color-mix(in srgb, ${manifest.accentHex} 28%, ${manifest.bgHex}) 0%, ${manifest.bgHex} 66%)`,
                boxShadow: `inset 0 0 0 2px ${manifest.accentHex}55`,
              }}
            />
          ) : isDoor ? (
            <>
              <motion.div
                initial={{ x: '-102%' }}
                animate={{ x: '0%' }}
                exit={{ x: '-102%' }}
                transition={{ duration: 0.36, ease: [0.65, 0, 0.25, 1] }}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: '50.5%',
                  background: manifest.bgHex,
                  borderRight: `1px solid ${manifest.accentHex}66`,
                }}
              />
              <motion.div
                initial={{ x: '102%' }}
                animate={{ x: '0%' }}
                exit={{ x: '102%' }}
                transition={{ duration: 0.36, ease: [0.65, 0, 0.25, 1] }}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: '50.5%',
                  background: manifest.bgHex,
                  borderLeft: `1px solid ${manifest.accentHex}66`,
                }}
              />
            </>
          ) : isDiamond ? (
            <motion.div
              initial={{ clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)', opacity: 0.94 }}
              animate={{ clipPath: 'polygon(50% -60%, 160% 50%, 50% 160%, -60% 50%)', opacity: 0.94 }}
              exit={{ clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)', opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.65, 0, 0.25, 1] }}
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(135deg, ${manifest.bgHex} 18%, color-mix(in srgb, ${manifest.accentHex} 24%, ${manifest.bgHex}) 100%)`,
              }}
            />
          ) : (
            <motion.div
              initial={{ clipPath: 'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)', opacity: 0.94 }}
              animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 0.94 }}
              exit={{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)', opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.65, 0, 0.25, 1] }}
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(160deg, color-mix(in srgb, ${manifest.accentHex} 22%, ${manifest.bgHex}) 0%, ${manifest.bgHex} 68%)`,
              }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
