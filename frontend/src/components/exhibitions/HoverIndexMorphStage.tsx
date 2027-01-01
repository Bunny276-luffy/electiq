import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { ExhibitionStageProps } from './types'

/**
 * Exhibition Engine 2 — HoverIndexMorphStage
 * Aristide-style numbered typographic index beside a large morphing showcase canvas.
 * Sweeping the cursor over any title (or calm 3.6s auto-focus) cross-morphs the frame!
 */
export function HoverIndexMorphStage({ items, accentHex, stageKey, reduced = false, nativeHint }: ExhibitionStageProps) {
  const shown = items.slice(0, 5)
  const [activeIdx, setActiveIdx] = useState(0)
  const [hovered, setHovered] = useState(false)
  // Only show vertical writing-mode spine for vertical-friendly CJK scripts (Han/Kana/Hangul)
  const showVerticalSpine = Boolean(nativeHint && /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/.test(nativeHint))

  useEffect(() => { setActiveIdx(0) }, [stageKey])

  useEffect(() => {
    if (reduced || hovered || shown.length <= 1) return
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % shown.length)
    }, 3600)
    return () => window.clearInterval(timer)
  }, [reduced, hovered, shown.length])

  if (shown.length === 0) return null
  const active = shown[Math.min(activeIdx, shown.length - 1)]

  return (
    <div
      className="ex-hoveridx-root"
      data-exhibition-method="hover_index"
      data-stage-key={stageKey}
      data-active-index={activeIdx + 1}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`ex-hoveridx-list ${showVerticalSpine ? 'has-spine' : ''}`}>
        {showVerticalSpine && <span className="ex-vertical-spine notranslate" translate="no">{nativeHint}</span>}
        <div className="ex-hoveridx-rows">
          {shown.map((item, idx) => {
            const isActive = idx === activeIdx
            return (
              <div
                key={item.id}
                className={`ex-hoveridx-row ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onFocus={() => setActiveIdx(idx)}
                tabIndex={0}
                style={isActive ? { borderColor: accentHex } : undefined}
              >
                <span className="ex-hoveridx-num" style={isActive ? { color: accentHex } : undefined}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="ex-hoveridx-text">
                  <h3 className="ex-hoveridx-title">{item.title}</h3>
                  {isActive && (
                    <motion.p
                      className="ex-hoveridx-desc"
                      initial={reduced ? undefined : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28 }}
                    >
                      {item.description}
                    </motion.p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="ex-hoveridx-canvas">
        <AnimatePresence mode="wait">
          <motion.figure
            key={active.id}
            className="ex-hoveridx-frame"
            initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(0 0 14% 0)', scale: 1.05 }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)', scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(14% 0 0 0)', scale: 0.98 }}
            transition={{ duration: reduced ? 0.14 : 0.48, ease: [0.22, 1, 0.36, 1] }}
          >
            <img src={active.url} alt={active.alt} className="as-cover-img" loading="eager" decoding="async" />
            <figcaption className="ex-hoveridx-cap">
              <span className="as-kicker">{active.kicker}</span>
              {active.credit && <span className="as-credit-mini">{active.credit}</span>}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
    </div>
  )
}
