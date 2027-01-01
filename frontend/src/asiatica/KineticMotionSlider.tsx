import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'

export type SliderStyleMode =
  | 'cylinder_arc'
  | 'split_vertical'
  | 'filmstrip_pan'
  | 'emakimono_shoji'
  | 'depth_stack'
  | 'backdrop_plinth'
  | 'zigzag_flip'
  | 'iris_wave'

export interface SliderPlate {
  id: string
  kicker: string
  title: string
  description: string
  url: string
  alt: string
  badge?: string
  credit?: string
}

export interface KineticMotionSliderProps {
  items: SliderPlate[]
  styleMode: SliderStyleMode
  accentHex: string
  sliderId: string
  autoPlayMs?: number
  reduced?: boolean
}

export function getSliderStyleMode(archetype: string): SliderStyleMode {
  switch (archetype) {
    case 'mandala': return 'cylinder_arc'
    case 'horizon': return 'split_vertical'
    case 'steppe': return 'filmstrip_pan'
    case 'emakimono': return 'emakimono_shoji'
    case 'monolith': return 'depth_stack'
    case 'cantilever': return 'backdrop_plinth'
    case 'vault': return 'zigzag_flip'
    default: return 'iris_wave'
  }
}

/**
 * 8 Genuinely Distinct Motion-Graphics Slider Compositions (Pages 03–06)
 * • Keeps 1 Vertical Scroll = 1 Full Page | Horizontal drag/wheel-X + gentle auto-glide browse plates
 * • Zero identical centered-box-with-2-dim-boxes clone across country families!
 */
export function KineticMotionSlider({
  items,
  styleMode,
  accentHex,
  sliderId,
  autoPlayMs = 4000,
  reduced = false,
}: KineticMotionSliderProps) {
  const count = items.length
  const [idx, setIdx] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const [paused, setPaused] = useState(false)
  const hLockUntilRef = useRef(0)
  const resumeRef = useRef<number | null>(null)

  const safeIdx = count > 0 ? ((idx % count) + count) % count : 0
  const prevIdx = count > 1 ? (safeIdx - 1 + count) % count : safeIdx
  const nextIdx = count > 1 ? (safeIdx + 1) % count : safeIdx

  const tempPause = useCallback(() => {
    setPaused(true)
    if (resumeRef.current) window.clearTimeout(resumeRef.current)
    resumeRef.current = window.setTimeout(() => setPaused(false), 5400)
  }, [])

  const step = useCallback(
    (delta: 1 | -1) => {
      if (count <= 1) return
      setDir(delta)
      setIdx((cur) => ((cur + delta) % count + count) % count)
    },
    [count]
  )

  useEffect(() => { setIdx(0) }, [sliderId])

  useEffect(() => {
    if (reduced || paused || count <= 1) return
    const timer = window.setInterval(() => step(1), autoPlayMs)
    return () => window.clearInterval(timer)
  }, [reduced, paused, count, autoPlayMs, step])

  useEffect(() => () => { if (resumeRef.current) window.clearTimeout(resumeRef.current) }, [])

  // Horizontal two-finger trackpad slide ONLY (vertical wheel strictly bubbles to page switcher!)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const dx = Number(e.deltaX) || 0
    const dy = Number(e.deltaY) || 0
    if (Math.abs(dx) <= Math.abs(dy) || Math.abs(dx) < 22) return
    e.preventDefault()
    e.stopPropagation()
    const now = Date.now()
    if (now < hLockUntilRef.current) return
    hLockUntilRef.current = now + 420
    tempPause()
    step(dx > 0 ? 1 : -1)
  }

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50 || info.velocity.x < -280) { tempPause(); step(1) }
    else if (info.offset.x > 50 || info.velocity.x > 280) { tempPause(); step(-1) }
  }

  if (count === 0) return null

  const active = items[safeIdx]
  const prevItem = items[prevIdx]
  const nextItem = items[nextIdx]
  const progressPct = ((safeIdx + 1) / count) * 100
  const numLabel = `${String(safeIdx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`

  const metaBlock = (
    <AnimatePresence mode="wait">
      <motion.div
        key={`meta-${active.id}`}
        className="as-kms-caption"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="as-inline-meta">
          <span className="as-kicker">{active.kicker}</span>
          {active.badge && <span className="as-unesco-chip">{active.badge}</span>}
          {active.credit && <span className="as-credit-mini">{active.credit}</span>}
        </div>
        <h3 className="as-kms-title">{active.title}</h3>
        <p className="as-kms-desc">{active.description}</p>
      </motion.div>
    </AnimatePresence>
  )

  const progressMeter = (
    <div className="as-kms-meter" aria-label={`Slide ${safeIdx + 1} of ${count}`}>
      <span className="as-kms-nums">{numLabel}</span>
      <div className="as-kms-track" aria-hidden="true">
        <div className="as-kms-fill" style={{ width: `${progressPct}%`, background: accentHex }} />
      </div>
    </div>
  )

  const dragProps = {
    drag: count > 1 ? ('x' as const) : false,
    dragConstraints: { left: 0, right: 0 },
    dragElastic: 0.22,
    onDragStart: tempPause,
    onDragEnd: handleDragEnd,
  }

  return (
    <div
      className={`as-kms-root is-style-${styleMode}`}
      data-motion-slider={sliderId}
      data-slider-mode={styleMode}
      data-slider-index={safeIdx + 1}
      data-slider-total={count}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onWheel={handleWheel}
    >
      {/* 1) ASYMMETRIC SPLIT-SCREEN VERTICAL STAGE (AZ, TR, IR, GE, AM) */}
      {styleMode === 'split_vertical' && (
        <motion.div className="as-sv-grid" {...dragProps}>
          <div className="as-sv-media-col">
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                className="as-sv-frame"
                data-slider-focal={sliderId}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: dir * 32, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: dir * -32, scale: 0.97 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                <img src={active.url} alt={active.alt} className="as-kms-focal-img is-slow-drift" draggable={false} />
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="as-sv-copy-col">
            {metaBlock}
            <div className="as-sv-vertical-rail">
              <div className="as-sv-vtrack">
                <div className="as-sv-vfill" style={{ height: `${progressPct}%`, background: accentHex }} />
              </div>
              <span className="as-kms-nums">{numLabel}</span>
            </div>
            {count > 1 && (
              <div className="as-sv-next-hint" onClick={() => { tempPause(); step(1) }}>
                <img src={nextItem.url} alt="" className="as-cover-img" draggable={false} />
                <span className="as-kicker">Next · {nextItem.title.split(',')[0]}</span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* 2) FULL-BLEED BACKGROUND CROSSFADE + FLOATING GLASS PLINTH (QA, AE, SG, KW, IL) */}
      {styleMode === 'backdrop_plinth' && (
        <motion.div className="as-bp-stage" {...dragProps}>
          <AnimatePresence mode="wait">
            <motion.figure
              key={active.id}
              className="as-bp-backdrop"
              data-slider-focal={sliderId}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={active.url} alt={active.alt} className="as-kms-focal-img" draggable={false} />
            </motion.figure>
          </AnimatePresence>
          <div className="as-bp-plinth">
            {metaBlock}
            {progressMeter}
          </div>
        </motion.div>
      )}

      {/* 3) ALTERNATING LEFT/RIGHT ZIG-ZAG CINEMA FLIP (UZ, PK, LB, IQ, YE) */}
      {styleMode === 'zigzag_flip' && (
        <motion.div className={`as-zz-grid ${safeIdx % 2 === 1 ? 'is-flipped' : ''}`} {...dragProps}>
          <div className="as-zz-media-wrap">
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                className="as-zz-frame"
                data-slider-focal={sliderId}
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: safeIdx % 2 === 1 ? 48 : -48, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: safeIdx % 2 === 1 ? -48 : 48, scale: 0.96 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                <img src={active.url} alt={active.alt} className="as-kms-focal-img" draggable={false} />
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="as-zz-copy">
            {metaBlock}
            {progressMeter}
          </div>
        </motion.div>
      )}

      {/* 4) RIGHT-TO-LEFT EMAKIMONO SHOJI SLIDE (JP, KR, CN, KP) */}
      {styleMode === 'emakimono_shoji' && (
        <motion.div className="as-em-grid" {...dragProps}>
          <div className="as-em-copy-col">
            {metaBlock}
            {progressMeter}
          </div>
          <div className="as-em-media-col">
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                className="as-em-frame"
                data-slider-focal={sliderId}
                initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(0 0 0 100%)' }}
                animate={{ opacity: 1, clipPath: 'inset(0 0 0 0%)' }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                transition={{ duration: 0.56, ease: [0.65, 0, 0.25, 1] }}
              >
                <img src={active.url} alt={active.alt} className="as-kms-focal-img" draggable={false} />
              </motion.figure>
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* 5) RADIAL / CIRCULAR IRIS SHOWCASE (LK, MV, CY, BH, BD, MY, PH, KH, MM, LA, BN, TL, OM, PS) */}
      {styleMode === 'iris_wave' && (
        <motion.div className="as-ir-wrap" {...dragProps}>
          <div className="as-ir-stage">
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                className="as-ir-frame"
                data-slider-focal={sliderId}
                initial={reduced ? { opacity: 0 } : { opacity: 0.2, clipPath: 'circle(0% at 50% 50%)', scale: 1.04 }}
                animate={{ opacity: 1, clipPath: 'circle(110% at 50% 50%)', scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, clipPath: 'circle(0% at 50% 50%)', scale: 0.96 }}
                transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              >
                <img src={active.url} alt={active.alt} className="as-kms-focal-img" draggable={false} />
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="as-kms-footer">{metaBlock}{progressMeter}</div>
        </motion.div>
      )}

      {/* 6) PANORAMIC HORIZONTAL FILMSTRIP (MN, KZ, SA-alt, KG, TJ, TM) */}
      {styleMode === 'filmstrip_pan' && (
        <div className="as-fs-wrap">
          <motion.div className="as-fs-strip" {...dragProps}>
            {count > 1 && (
              <div className="as-fs-wing is-left" onClick={() => { tempPause(); step(-1) }}>
                <img src={prevItem.url} alt="" className="as-cover-img" style={{ objectPosition: '70% 40%' }} draggable={false} />
              </div>
            )}
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                className="as-fs-focal"
                data-slider-focal={sliderId}
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir * 90 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: dir * -90 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.img
                  src={active.url}
                  alt={active.alt}
                  className="as-kms-focal-img"
                  draggable={false}
                  initial={reduced ? undefined : { objectPosition: dir > 0 ? '36% 40%' : '64% 40%' }}
                  animate={reduced ? undefined : { objectPosition: '50% 40%' }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
              </motion.figure>
            </AnimatePresence>
            {count > 1 && (
              <div className="as-fs-wing is-right" onClick={() => { tempPause(); step(1) }}>
                <img src={nextItem.url} alt="" className="as-cover-img" style={{ objectPosition: '30% 40%' }} draggable={false} />
              </div>
            )}
          </motion.div>
          <div className="as-kms-footer">{metaBlock}{progressMeter}</div>
        </div>
      )}

      {/* 7) DIAGONAL PERSPECTIVE DEPTH STACK (NP, BT, JO, AF, SY) */}
      {styleMode === 'depth_stack' && (
        <motion.div className="as-ds-grid" {...dragProps}>
          <div className="as-ds-deck">
            {count > 1 && (
              <div className="as-ds-card is-back-2" aria-hidden="true">
                <img src={prevItem.url} alt="" className="as-cover-img" draggable={false} />
              </div>
            )}
            {count > 1 && (
              <div className="as-ds-card is-back-1" aria-hidden="true" onClick={() => { tempPause(); step(1) }}>
                <img src={nextItem.url} alt="" className="as-cover-img" draggable={false} />
              </div>
            )}
            <AnimatePresence mode="wait">
              <motion.figure
                key={active.id}
                className="as-ds-front"
                data-slider-focal={sliderId}
                initial={reduced ? { opacity: 0 } : { opacity: 0, x: 46, y: 26, rotate: 2.5, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: -54, y: -18, rotate: -2.5, scale: 0.92 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              >
                <img src={active.url} alt={active.alt} className="as-kms-focal-img" draggable={false} />
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="as-ds-copy">{metaBlock}{progressMeter}</div>
        </motion.div>
      )}

      {/* 8) 3D CURVED CYLINDRICAL ARC CAROUSEL (IN, TH, ID) */}
      {styleMode === 'cylinder_arc' && (
        <div className="as-kms-wrap-arc">
          <motion.div className="as-kms-stage-wrap" {...dragProps}>
            {count > 1 && (
              <motion.div
                className="as-arc-wing is-left"
                animate={{ rotateY: 22, translateZ: -90, scale: 0.8, opacity: 0.48 }}
                onClick={() => { tempPause(); step(-1) }}
              >
                <img src={prevItem.url} alt="" className="as-cover-img" draggable={false} />
              </motion.div>
            )}
            <div className="as-kms-focal-shell">
              <AnimatePresence mode="wait">
                <motion.figure
                  key={active.id}
                  className="as-kms-focal-frame"
                  data-slider-focal={sliderId}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir * 70, rotateY: dir * -16, scale: 0.92 }}
                  animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: dir * -70, rotateY: dir * 16, scale: 0.92 }}
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                >
                  <img src={active.url} alt={active.alt} className="as-kms-focal-img" draggable={false} />
                </motion.figure>
              </AnimatePresence>
            </div>
            {count > 1 && (
              <motion.div
                className="as-arc-wing is-right"
                animate={{ rotateY: -22, translateZ: -90, scale: 0.8, opacity: 0.48 }}
                onClick={() => { tempPause(); step(1) }}
              >
                <img src={nextItem.url} alt="" className="as-cover-img" draggable={false} />
              </motion.div>
            )}
          </motion.div>
          <div className="as-kms-footer">{metaBlock}{progressMeter}</div>
        </div>
      )}
    </div>
  )
}
