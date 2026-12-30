import { useEffect, useRef } from 'react'
import {
  getCountryAtmospheric,
  type AtmosphericLayerSpec,
  type AtmosphericParticleKind,
} from '../data/countryAtmospherics48'
import { useMotion } from '../context/MotionContext'

interface ParticleState {
  layer: AtmosphericLayerSpec
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
  phaseSpeed: number
  angle: number
  spinSpeed: number
  color: string
  flip: number
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function hashStr(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h) + 1
}

const MIN_PARTICLES = 18
const MAX_PARTICLES_ON_SCREEN = 24
const CENTER_READ_ALPHA = 0.18

function computeReadSafeAlpha(
  baseAlpha: number,
  x: number,
  y: number,
  width: number,
  height: number,
  mode: 'page' | 'preloader'
): number {
  if (mode === 'preloader') return baseAlpha
  const xNorm = width > 0 ? x / width : 0
  const yNorm = height > 0 ? y / height : 0
  // Inside dense central editorial reading corridor -> softly attenuate to ~0.18
  const inCenterY = yNorm > 0.14 && yNorm < 0.88
  if (!inCenterY) return baseAlpha
  const distFromCenter = Math.abs(xNorm - 0.5)
  if (distFromCenter >= 0.30) return baseAlpha
  if (distFromCenter <= 0.18) return Math.min(baseAlpha, CENTER_READ_ALPHA)
  // Smooth fade across 0.18..0.30 band
  const t = (distFromCenter - 0.18) / 0.12
  return Math.min(baseAlpha, CENTER_READ_ALPHA + (baseAlpha - CENTER_READ_ALPHA) * t)
}

function createParticles(
  iso2: string,
  width: number,
  height: number,
  lightSurface: boolean,
  densityScale: number
): ParticleState[] {
  const profile = getCountryAtmospheric(iso2)
  const rng = seededRand(hashStr(`${iso2}-${lightSurface ? 'L' : 'D'}`))
  const out: ParticleState[] = []

  // Enforce 1 single cohesive authentic cultural motif, 18–24 small delicate elements
  const activeLayer = profile.layers[0]
  if (!activeLayer) return out

  const colors = lightSurface ? activeLayer.colorsLight : activeLayer.colorsDark
  const rawCount = Math.round(activeLayer.count * Math.max(0.85, Math.min(1, densityScale)))
  const count = Math.min(MAX_PARTICLES_ON_SCREEN, Math.max(MIN_PARTICLES, rawCount))

  for (let i = 0; i < count; i++) {
    const [sMin, sMax] = activeLayer.sizeRange
    const [aMin, aMax] = activeLayer.alphaRange
    const size = Math.min(12, Math.max(7, sMin + rng() * (sMax - sMin)))
    const alpha = Math.max(0.34, Math.min(0.48, aMin + rng() * (aMax - aMin)))
    const color = colors[Math.floor(rng() * colors.length)] ?? colors[0]
    const sp = activeLayer.speed

    // Slow peaceful downward terminal drift: vy = 0.35–0.65 px/frame (~21–39 px/sec at 60 FPS)
    const baseVyPerSec = (0.35 + rng() * 0.30) * 60 * sp
    let vx = 0
    let vy = baseVyPerSec
    if (activeLayer.drift === 'drift_right') {
      vx = (0.35 + rng() * 0.28) * 60 * sp
      vy = (0.25 + rng() * 0.25) * 60 * sp
    } else if (activeLayer.drift === 'drift_left') {
      vx = -(0.35 + rng() * 0.28) * 60 * sp
      vy = (0.25 + rng() * 0.25) * 60 * sp
    } else if (activeLayer.drift === 'cascade') {
      vx = (rng() - 0.5) * 8
      vy = (0.45 + rng() * 0.20) * 60 * sp
    } else if (activeLayer.drift === 'rise') {
      vx = (rng() - 0.5) * 8
      vy = -(0.35 + rng() * 0.25) * 60 * sp
    }

    out.push({
      layer: activeLayer,
      x: rng() * width,
      y: rng() * height,
      vx,
      vy,
      size,
      alpha,
      phase: rng() * Math.PI * 2,
      phaseSpeed: 0.6 + rng() * 0.7,
      angle: rng() * Math.PI * 2,
      spinSpeed: (rng() - 0.5) * 0.9 * activeLayer.spin,
      color,
      flip: rng() * Math.PI * 2,
    })
  }
  return out
}

function drawVectorParticle(
  ctx: CanvasRenderingContext2D,
  p: ParticleState,
  t: number,
  effectiveAlpha: number
) {
  const kind: AtmosphericParticleKind = p.layer.kind
  const s = p.size
  const pulse = 0.78 + 0.22 * Math.sin(t * p.phaseSpeed + p.phase)
  const alpha = effectiveAlpha * (p.layer.drift === 'pulse' ? pulse : 0.9 + 0.1 * pulse)

  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.globalAlpha = Math.max(0.03, Math.min(1, alpha))

  switch (kind) {
    case 'sakura_petal': {
      // Iconic notched 2-lobe Somei-Yoshino petal with soft tumble perspective
      ctx.rotate(p.angle)
      ctx.scale(1, 0.55 + 0.45 * Math.cos(t * 1.3 + p.flip))
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, s * 0.65)
      ctx.bezierCurveTo(-s * 0.78, s * 0.25, -s * 0.7, -s * 0.65, -s * 0.18, -s * 0.72)
      ctx.lineTo(0, -s * 0.42)
      ctx.lineTo(s * 0.18, -s * 0.72)
      ctx.bezierCurveTo(s * 0.7, -s * 0.65, s * 0.78, s * 0.25, 0, s * 0.65)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'meihua_blossom': {
      // Round-lobed 5-petal Chinese plum blossom with golden stamen dots
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      for (let i = 0; i < 5; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI * 2) / 5)
        ctx.beginPath()
        ctx.arc(0, -s * 0.38, s * 0.28, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = '#fde68a'
      ctx.beginPath()
      ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'mugunghwa_petal': {
      // Ruffled 5-petal Korean Rose of Sharon with deep crimson center
      ctx.rotate(p.angle)
      ctx.scale(1, 0.65 + 0.35 * Math.cos(t + p.flip))
      ctx.fillStyle = p.color
      for (let i = 0; i < 5; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI * 2) / 5)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(-s * 0.32, -s * 0.32, -s * 0.38, -s * 0.72, 0, -s * 0.76)
        ctx.bezierCurveTo(s * 0.38, -s * 0.72, s * 0.32, -s * 0.32, 0, 0)
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = '#9f1239'
      ctx.beginPath()
      ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'ginkgo_leaf': {
      // Golden fan-shaped ginkgo biloba leaf with center notch & stem
      ctx.rotate(p.angle)
      ctx.scale(1, 0.65 + 0.35 * Math.sin(t * 1.1 + p.flip))
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, s * 0.42)
      ctx.quadraticCurveTo(-s * 0.78, -s * 0.1, -s * 0.62, -s * 0.56)
      ctx.quadraticCurveTo(-s * 0.25, -s * 0.78, -s * 0.04, -s * 0.42)
      ctx.lineTo(s * 0.04, -s * 0.42)
      ctx.quadraticCurveTo(s * 0.25, -s * 0.78, s * 0.62, -s * 0.56)
      ctx.quadraticCurveTo(s * 0.78, -s * 0.1, 0, s * 0.42)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = p.color
      ctx.lineWidth = Math.max(0.8, s * 0.08)
      ctx.beginPath()
      ctx.moveTo(0, s * 0.42)
      ctx.lineTo(0, s * 0.85)
      ctx.stroke()
      break
    }

    case 'lotus_petal':
    case 'tulip_petal':
    case 'aigul_petal': {
      // Graceful pointed teardrop petal with central vein
      ctx.rotate(p.angle)
      ctx.scale(0.82 + 0.18 * Math.cos(t + p.flip), 1)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, s * 0.72)
      ctx.bezierCurveTo(-s * 0.56, s * 0.22, -s * 0.46, -s * 0.42, 0, -s * 0.84)
      ctx.bezierCurveTo(s * 0.46, -s * 0.42, s * 0.56, s * 0.22, 0, s * 0.72)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'
      ctx.lineWidth = 0.7
      ctx.beginPath()
      ctx.moveTo(0, s * 0.55)
      ctx.lineTo(0, -s * 0.55)
      ctx.stroke()
      break
    }

    case 'marigold_petal':
    case 'golden_shower': {
      // Scalloped ruffled floret cluster
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, s * 0.52)
      ctx.bezierCurveTo(-s * 0.55, s * 0.3, -s * 0.58, -s * 0.4, -s * 0.22, -s * 0.55)
      ctx.quadraticCurveTo(0, -s * 0.75, s * 0.22, -s * 0.55)
      ctx.bezierCurveTo(s * 0.58, -s * 0.4, s * 0.55, s * 0.3, 0, s * 0.52)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'blue_poppy': {
      // Delicate 4-petal Himalayan cerulean poppy with golden core
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      for (let i = 0; i < 4; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI) / 2)
        ctx.beginPath()
        ctx.ellipse(0, -s * 0.38, s * 0.34, s * 0.38, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'rhododendron':
    case 'hibiscus_petal':
    case 'pomegranate_petal': {
      // Broad cupped crimson botanical petal
      ctx.rotate(p.angle)
      ctx.scale(1, 0.7 + 0.3 * Math.cos(t * 1.15 + p.flip))
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, s * 0.65)
      ctx.bezierCurveTo(-s * 0.85, s * 0.15, -s * 0.65, -s * 0.72, 0, -s * 0.58)
      ctx.bezierCurveTo(s * 0.65, -s * 0.72, s * 0.85, s * 0.15, 0, s * 0.65)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'rose_petal': {
      // Velvety cupped Damascus / Finifenmaa / Shiraz / Black Iris petal
      ctx.rotate(p.angle)
      ctx.scale(0.85 + 0.15 * Math.sin(t + p.flip), 0.75 + 0.25 * Math.cos(t * 0.9 + p.flip))
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, s * 0.58)
      ctx.bezierCurveTo(-s * 0.74, s * 0.32, -s * 0.72, -s * 0.52, -s * 0.12, -s * 0.62)
      ctx.quadraticCurveTo(0, -s * 0.52, s * 0.12, -s * 0.62)
      ctx.bezierCurveTo(s * 0.72, -s * 0.52, s * 0.74, s * 0.32, 0, s * 0.58)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'jasmine_star':
    case 'water_lily': {
      // Pointed 6-petal star blossom (Jasmine, Melati, Sampaguita, Shapla, Nil Manel)
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      for (let i = 0; i < 6; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI) / 3)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(-s * 0.18, -s * 0.42, 0, -s * 0.78)
        ctx.quadraticCurveTo(s * 0.18, -s * 0.42, 0, 0)
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = '#fde68a'
      ctx.beginPath()
      ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'orchid_petal': {
      // Asymmetric Vanda Miss Joaquim orchid silhouette
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      const lobes = [
        [0, -0.58, 0.24, 0.42, 0],
        [-0.48, -0.1, 0.36, 0.22, -0.35],
        [0.48, -0.1, 0.36, 0.22, 0.35],
        [-0.28, 0.45, 0.28, 0.32, 0.45],
        [0.28, 0.45, 0.28, 0.32, -0.45],
      ]
      for (const [lx, ly, rx, ry, rot] of lobes) {
        ctx.beginPath()
        ctx.ellipse(lx * s, ly * s, rx * s, ry * s, rot, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    case 'frangipani': {
      // Spiraled 5-petal Dok Champa / Plumeria pinwheel
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      for (let i = 0; i < 5; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI * 2) / 5 + 0.2)
        ctx.beginPath()
        ctx.ellipse(0, -s * 0.38, s * 0.22, s * 0.42, 0.28, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = '#facc15'
      ctx.beginPath()
      ctx.arc(0, 0, s * 0.15, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'peach_hoa_dao':
    case 'almond_apricot': {
      // Delicate 5-petal orchard blossom
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      for (let i = 0; i < 5; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI * 2) / 5)
        ctx.beginPath()
        ctx.ellipse(0, -s * 0.35, s * 0.22, s * 0.3, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle = '#fde68a'
      ctx.beginPath()
      ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'cedar_needle':
    case 'olive_leaf':
    case 'pine_wing': {
      // Slender lance leaf / conifer needle pair
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(-s * 0.85, 0)
      ctx.quadraticCurveTo(0, -s * 0.26, s * 0.85, 0)
      ctx.quadraticCurveTo(0, s * 0.26, -s * 0.85, 0)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'snow_crystal': {
      // Crisp 6-armed geometric dendritic snowflake crystal
      ctx.rotate(p.angle)
      ctx.strokeStyle = p.color
      ctx.lineWidth = Math.max(0.85, s * 0.11)
      ctx.lineCap = 'round'
      for (let i = 0; i < 6; i++) {
        ctx.save()
        ctx.rotate((i * Math.PI) / 3)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(0, -s * 0.88)
        ctx.moveTo(0, -s * 0.48)
        ctx.lineTo(-s * 0.26, -s * 0.68)
        ctx.moveTo(0, -s * 0.48)
        ctx.lineTo(s * 0.26, -s * 0.68)
        ctx.stroke()
        ctx.restore()
      }
      break
    }

    case 'star_mote':
    case 'cobalt_glint':
    case 'prism_glint': {
      // 4-point Samarkand astrolabe / glaze / prism sparkle
      ctx.rotate(p.angle * 0.2)
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(0, -s)
      ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0)
      ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s)
      ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0)
      ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s)
      ctx.closePath()
      ctx.fill()
      break
    }

    case 'lantern_ember':
    case 'firefly_glow':
    case 'flame_ember':
    case 'plankton_spark': {
      // Soft radial-glow lantern / firefly / bioluminescent spark
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.1)
      grad.addColorStop(0, p.color)
      grad.addColorStop(0.45, p.color)
      grad.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(0, 0, s * 2.1, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'pollen_mote':
    case 'cotton_boll': {
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'monsoon_ripple': {
      const expand = (t * 0.55 + p.phase) % 1
      ctx.strokeStyle = p.color
      ctx.lineWidth = 1.2
      ctx.globalAlpha = alpha * (1 - expand)
      ctx.beginPath()
      ctx.ellipse(0, 0, s * (0.3 + expand * 0.9), s * (0.14 + expand * 0.36), 0, 0, Math.PI * 2)
      ctx.stroke()
      break
    }

    case 'light_shaft': {
      // Angled diagonal Komorebi / Petra / Angkor sun-beam
      ctx.rotate(-0.42)
      const grad = ctx.createLinearGradient(0, -s * 1.9, 0, s * 1.9)
      grad.addColorStop(0, 'rgba(255,255,255,0)')
      grad.addColorStop(0.4, p.color)
      grad.addColorStop(0.6, p.color)
      grad.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = grad
      ctx.fillRect(-s * 0.32, -s * 1.9, s * 0.64, s * 3.8)
      break
    }

    case 'mist_ribbon':
    case 'steppe_cloud':
    case 'heat_shimmer': {
      const grad = ctx.createRadialGradient(0, 0, s * 0.08, 0, 0, s)
      grad.addColorStop(0, p.color)
      grad.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = grad
      ctx.scale(1.8, kind === 'heat_shimmer' ? 0.18 : 0.36)
      ctx.beginPath()
      ctx.arc(0, 0, s, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    case 'sand_ribbon':
    case 'silk_thread':
    case 'prayer_ribbon':
    case 'caustic_wave': {
      // Flowing sinuous bezier ribbon sweeping gracefully across viewport
      ctx.strokeStyle = p.color
      ctx.lineWidth = kind === 'prayer_ribbon' ? 2.8 : kind === 'sand_ribbon' ? 1.9 : 1.5
      ctx.lineCap = 'round'
      const w = s * 0.9
      const h = Math.sin(t * p.phaseSpeed + p.phase) * 20
      ctx.beginPath()
      ctx.moveTo(-w, 0)
      ctx.bezierCurveTo(-w * 0.4, -h - 14, w * 0.4, h + 14, w, Math.cos(t * 0.7 + p.phase) * 8)
      ctx.stroke()
      break
    }

    case 'incense_wisp': {
      // Swirling upward aromatic Dhofar frankincense / monastery incense curve
      ctx.strokeStyle = p.color
      ctx.lineWidth = 2.4
      ctx.lineCap = 'round'
      const h = s * 0.65
      const sw = Math.sin(t * p.phaseSpeed + p.phase) * 24
      ctx.beginPath()
      ctx.moveTo(0, h)
      ctx.bezierCurveTo(-sw, h * 0.35, sw, -h * 0.35, -sw * 0.5, -h)
      ctx.stroke()
      break
    }
  }

  ctx.restore()
}

export interface CountryAtmosphericCanvasProps {
  iso2: string
  lightSurface?: boolean
  opacity?: number
  zIndex?: number
  densityScale?: number
  mode?: 'page' | 'preloader'
}

/**
 * 60 FPS GPU-friendly HTML5 2D <canvas> cultural atmospheric engine.
 * Renders each of the 48 sovereign Asian nations' distinct 3–4 simultaneous
 * botanical, mineral, wind, crystal & light-beam ambient layers.
 * Strictly pointer-events: none; pauses gracefully only if user toggles Reduced Motion.
 */
export function CountryAtmosphericCanvas({
  iso2,
  lightSurface = false,
  opacity = 1,
  zIndex = 6,
  densityScale = 1,
  mode = 'page',
}: CountryAtmosphericCanvasProps) {
  const { reduced } = useMotion()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const profile = getCountryAtmospheric(iso2)
  const maxParticleCount = Math.min(MAX_PARTICLES_ON_SCREEN, Math.max(MIN_PARTICLES, profile.layers[0]?.count ?? MIN_PARTICLES))

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(2, window.devicePixelRatio || 1)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const particles = createParticles(iso2, width, height, lightSurface, densityScale)

    // Draw one serene static frame even if Reduced Motion is explicitly toggled
    const renderFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        const effAlpha = computeReadSafeAlpha(p.alpha, p.x, p.y, width, height, mode)
        drawVectorParticle(ctx, p, timeSec, effAlpha)
      }
    }

    if (reduced) {
      renderFrame(1.4)
      window.addEventListener('resize', resize)
      return () => window.removeEventListener('resize', resize)
    }

    let rafId = 0
    let last = performance.now()
    let elapsed = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      if (document.hidden) {
        rafId = window.requestAnimationFrame(tick)
        return
      }
      elapsed += dt

      for (const p of particles) {
        // Gentle sinusoidal breeze sway: vx = sin(...) * 0.35 px/frame (~21 px/sec)
        const swayVx = Math.sin(elapsed * p.phaseSpeed + p.phase) * p.layer.sway * 60
        p.x += (p.vx + swayVx) * dt
        p.y += p.vy * dt
        p.angle += p.spinSpeed * dt

        const pad = Math.max(24, p.size * 1.4)
        if (p.x < -pad) p.x = width + pad * 0.5
        if (p.x > width + pad) p.x = -pad * 0.5
        if (p.y < -pad) p.y = height + pad * 0.5
        if (p.y > height + pad) p.y = -pad * 0.5
      }

      renderFrame(elapsed)
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resize)
    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [iso2, lightSurface, densityScale, mode, reduced])

  return (
    <canvas
      ref={canvasRef}
      className={`country-atmospheric-canvas is-${mode}`}
      data-atmospheric-canvas="true"
      data-country={profile.iso2}
      data-atmospheric-signature={profile.signatureName}
      data-atmospheric-layers={profile.layers.length}
      data-atmospheric-max-particles={maxParticleCount}
      data-atmospheric-margin-safe="true"
      data-atmospheric-paused={reduced ? 'true' : 'false'}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex,
        opacity,
      }}
    />
  )
}
