import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAtlasStore } from '../store/useAtlasStore'
import { useMotion } from '../context/MotionContext'

/**
 * 0.8s GPU-composited cultural curtain wipe triggered on Country Switcher,
 * Globe Enter, and quick transitions.
 * Supports 4 styles: origami_shoji, star_iris_12, jaali_diamond, silk_wave.
 */
export function CulturalCurtainWipe() {
  const activeWipe = useAtlasStore((s) => s.activeWipe)
  const clearWipe = useAtlasStore((s) => s.clearWipe)
  const { reduced } = useMotion()

  useEffect(() => {
    if (!activeWipe) return
    if (reduced) {
      clearWipe(activeWipe.id)
      return
    }
    const timer = window.setTimeout(() => {
      clearWipe(activeWipe.id)
    }, 820)
    return () => window.clearTimeout(timer)
  }, [activeWipe, clearWipe, reduced])

  const getClipFrames = (style: string) => {
    switch (style) {
      case 'origami_shoji':
        return {
          initial: 'inset(0 50% 0 50%)',
          animate: ['inset(0 0% 0 0%)', 'inset(0 0% 0 0%)', 'inset(0 50% 0 50%)'],
        }
      case 'star_iris_12':
        return {
          initial: 'circle(0% at 50% 50%)',
          animate: ['circle(85% at 50% 50%)', 'circle(85% at 50% 50%)', 'circle(0% at 50% 50%)'],
        }
      case 'jaali_diamond':
        return {
          initial: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
          animate: [
            'polygon(50% -35%, 135% 50%, 50% 135%, -35% 50%)',
            'polygon(50% -35%, 135% 50%, 50% 135%, -35% 50%)',
            'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
          ],
        }
      default: // silk_wave
        return {
          initial: 'inset(100% 0 0 0)',
          animate: ['inset(0% 0 0 0)', 'inset(0% 0 0 0)', 'inset(0 0 100% 0)'],
        }
    }
  }

  return (
    <AnimatePresence>
      {activeWipe && !reduced && (() => {
        const clip = getClipFrames(activeWipe.style)
        return (
          <motion.div
            key={activeWipe.id}
            className="cultural-wipe-layer"
            data-wipe-style={activeWipe.style}
            aria-hidden="true"
            initial={{ clipPath: clip.initial, opacity: 0.96 }}
            animate={{ clipPath: clip.animate, opacity: [0.96, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.78, times: [0, 0.45, 1], ease: [0.65, 0, 0.35, 1] }}
            style={{
              background: `linear-gradient(135deg, ${activeWipe.color} 0%, #070b14 55%, ${activeWipe.secondary} 100%)`,
            }}
          >
            <div className="cultural-wipe-label">
              <span>{activeWipe.label}</span>
            </div>
          </motion.div>
        )
      })()}
    </AnimatePresence>
  )
}
