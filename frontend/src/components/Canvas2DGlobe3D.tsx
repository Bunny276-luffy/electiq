import { useEffect, useMemo, useRef } from 'react'
import type { Position } from 'geojson'
import { ALL_COUNTRIES } from '../data/electoralData'
import { ASIA_GEO, EMB_MODEL_COLORS } from '../data/asiaGeoData'
import { useMotion } from '../context/MotionContext'
import { findAsiaCountryAtLatLon } from '../utils/asiaPointInPolygon'
import type { MultiverseMode } from '../store/useAtlasStore'
import type { CountryRecord, EmbModel } from '../types/electiq'

interface Canvas2DGlobe3DProps {
  compact?: boolean
  activeModel: EmbModel | 'ALL'
  selectedIso: string
  multiverseMode: MultiverseMode
  paused: boolean
  onSelectCountry: (c: CountryRecord, viaTap: boolean) => void
  onHoverIso: (iso: string | null) => void
}

const TEX_W = 512
const TEX_H = 256
const SPHERE_RES = 320

function latLonUnit(lat: number, lon: number): [number, number, number] {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return [
    -Math.sin(phi) * Math.cos(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.sin(theta),
  ]
}

function rotYawPitch(x: number, y: number, z: number, yaw: number, pitch: number): [number, number, number] {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const x1 = x * cy + z * sy
  const z1 = -x * sy + z * cy
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  const y2 = y * cp - z1 * sp
  const z2 = y * sp + z1 * cp
  return [x1, y2, z2]
}

function loadTextureUint32(src: string): Promise<Uint32Array | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null)
      return
    }
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const off = document.createElement('canvas')
        off.width = TEX_W
        off.height = TEX_H
        const octx = off.getContext('2d')
        if (!octx) {
          resolve(null)
          return
        }
        octx.drawImage(img, 0, 0, TEX_W, TEX_H)
        const rgba = octx.getImageData(0, 0, TEX_W, TEX_H).data
        resolve(new Uint32Array(rgba.buffer.slice(0)))
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/**
 * High-Speed Border-Only NASA-Textured Canvas-2D 3D Spherical Renderer:
 * - ZERO pointer dots, pins, or rings! Pure NASA Blue Marble Earth + luminous golden/accent border outlines!
 * - ALL callbacks & state stored strictly in refs — useEffect runs ONCE ([compact]) so hovering
 *   NEVER re-initializes, resizes, or blacks out the canvas!
 * - NaN-safe clamped spherical math + synchronous renderFrame(yaw, pitch) snapshot!
 */
export function Canvas2DGlobe3D({
  compact = false,
  activeModel,
  selectedIso,
  multiverseMode,
  paused,
  onSelectCountry,
  onHoverIso,
}: Canvas2DGlobe3DProps) {
  const { reduced } = useMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const dayLutRef = useRef<Uint32Array | null>(null)
  const nightLutRef = useRef<Uint32Array | null>(null)
  const texReadyRef = useRef(false)
  const inViewRef = useRef(true)
  const dirtyRef = useRef(true)

  const stateRef = useRef({
    activeModel,
    selectedIso,
    multiverseMode,
    paused,
    reduced,
  })
  const prevStateSnap = `${activeModel}|${selectedIso}|${paused}|${reduced}`
  const lastSnapRef = useRef(prevStateSnap)
  if (lastSnapRef.current !== prevStateSnap) {
    lastSnapRef.current = prevStateSnap
    dirtyRef.current = true
  }
  stateRef.current = { activeModel, selectedIso, multiverseMode, paused, reduced }

  const onSelectRef = useRef(onSelectCountry)
  const onHoverRef = useRef(onHoverIso)
  onSelectRef.current = onSelectCountry
  onHoverRef.current = onHoverIso

  const countryByIso = useMemo(() => new Map(ALL_COUNTRIES.map((c) => [c.iso2, c])), [])

  const geoRings = useMemo(() => {
    const out: Array<{ iso2: string; model: EmbModel; pts: Array<[number, number, number]> }> = []
    const pushRing = (iso2: string, model: EmbModel, ring: Position[]) => {
      const step = ring.length > 120 ? 3 : ring.length > 50 ? 2 : 1
      const pts: Array<[number, number, number]> = []
      for (let i = 0; i < ring.length; i += step) {
        const [lon, lat] = ring[i]
        pts.push(latLonUnit(lat, lon))
      }
      if (pts.length > 2) out.push({ iso2, model, pts })
    }
    for (const f of ASIA_GEO.features) {
      const g = f.geometry
      const props = f.properties as { iso2: string; emb_model: EmbModel }
      if (!g || !props?.iso2) continue
      if (g.type === 'Polygon') {
        g.coordinates.forEach((r) => pushRing(props.iso2, props.emb_model, r))
      } else if (g.type === 'MultiPolygon') {
        g.coordinates.forEach((poly) => poly.forEach((r) => pushRing(props.iso2, props.emb_model, r)))
      }
    }
    return out
  }, [])

  // Load NASA equirectangular LUTs ONCE without ever tearing down or blanking the canvas
  useEffect(() => {
    let alive = true
    Promise.all([
      loadTextureUint32('/textures/earth-blue-marble.jpg'),
      loadTextureUint32('/textures/earth-night.jpg'),
    ]).then(([day, night]) => {
      if (!alive) return
      dayLutRef.current = day
      nightLutRef.current = night
      if (day || night) {
        texReadyRef.current = true
        wrapRef.current?.setAttribute('data-nasa-textures-loaded', 'true')
        dirtyRef.current = true
      }
    })
    return () => {
      alive = false
    }
  }, [])

  // Single persistent Canvas-2D lifecycle — NEVER recreated on hover/select/filter!
  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const sphereCanvas = document.createElement('canvas')
    sphereCanvas.width = SPHERE_RES
    sphereCanvas.height = SPHERE_RES
    const sphereCtx = sphereCanvas.getContext('2d')
    const sphereImg = sphereCtx ? sphereCtx.createImageData(SPHERE_RES, SPHERE_RES) : null
    const out32 = sphereImg ? new Uint32Array(sphereImg.data.buffer) : null

    const discCount = SPHERE_RES * SPHERE_RES
    const discNx = new Float32Array(discCount)
    const discNy = new Float32Array(discCount)
    const discNz = new Float32Array(discCount)
    const discDayLight = new Float32Array(discCount)
    const discNightGlow = new Float32Array(discCount)
    const discFresR = new Float32Array(discCount)
    const discFresG = new Float32Array(discCount)
    const discFresB = new Float32Array(discCount)
    const discAlpha = new Uint8Array(discCount)

    const lx = 0.52
    const ly = 0.34
    const lz = 0.78
    const half = SPHERE_RES / 2
    for (let py = 0; py < SPHERE_RES; py++) {
      const ny = (half - py - 0.5) / half
      const ny2 = ny * ny
      for (let px = 0; px < SPHERE_RES; px++) {
        const idx = py * SPHERE_RES + px
        const nx = (px + 0.5 - half) / half
        const r2 = nx * nx + ny2
        if (r2 > 1.0) continue
        const nz = Math.sqrt(Math.max(0, 1 - r2))
        discNx[idx] = nx
        discNy[idx] = ny
        discNz[idx] = nz
        const ndotl = Math.max(0, nx * lx + ny * ly + nz * lz)
        discDayLight[idx] = 0.34 + ndotl * 0.78
        discNightGlow[idx] = 0.42 + Math.max(0, 1 - ndotl * 1.45) * 0.68
        const f = Math.pow(Math.max(0, 1 - nz), 2.8)
        discFresR[idx] = f * 62
        discFresG[idx] = f * 116
        discFresB[idx] = f * 214
        discAlpha[idx] = r2 > 0.985 ? Math.max(1, Math.round(((1 - r2) / 0.015) * 255)) : 255
      }
    }

    const height = compact ? 370 : 500
    const resize = () => {
      const w = Math.max(100, wrap.clientWidth || 560)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dirtyRef.current = true
    }
    resize()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(wrap)

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewRef.current = entries[0]?.isIntersecting ?? true
              if (inViewRef.current) dirtyRef.current = true
            },
            { threshold: 0.04 }
          )
        : null
    io?.observe(wrap)

    const asiaCenter = latLonUnit(27, 84)
    let yaw = -Math.atan2(asiaCenter[0], asiaCenter[2])
    let pitch = Math.asin(Math.max(-1, Math.min(1, asiaCenter[1]))) * 0.65

    let dragging = false
    let moved = false
    let lastX = 0
    let lastY = 0
    let hoveredIso: string | null = null
    let lastRenderedYaw = 999
    let lastRenderedPitch = 999
    let lastHadDay = false

    const hitTestLatLon = (clientX: number, clientY: number): string | null => {
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, rect.width)
      const cx = w / 2
      const cy = height / 2
      const R = Math.min(w, height) * 0.42
      if (R < 1) return null
      const nx = (clientX - rect.left - cx) / R
      const ny = (cy - (clientY - rect.top)) / R
      const r2 = nx * nx + ny * ny
      if (!Number.isFinite(r2) || r2 > 1) return null
      const nz = Math.sqrt(Math.max(0, 1 - r2))

      const cyaw = Math.cos(yaw)
      const syaw = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      const y1 = ny * cp + nz * sp
      const z1 = -ny * sp + nz * cp
      const wx = nx * cyaw - z1 * syaw
      const wz = nx * syaw + z1 * cyaw
      const lat = (Math.asin(Math.max(-1, Math.min(1, y1))) * 180) / Math.PI
      let theta = Math.atan2(wz, -wx)
      if (theta < 0) theta += Math.PI * 2
      const lon = (theta * 180) / Math.PI - 180
      return findAsiaCountryAtLatLon(lat, lon)
    }

    const onDown = (e: PointerEvent) => {
      dragging = true
      moved = false
      lastX = e.clientX
      lastY = e.clientY
      dirtyRef.current = true
    }
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true
        yaw += dx * 0.0062
        pitch = Math.max(-0.9, Math.min(0.9, pitch + dy * 0.0052))
        lastX = e.clientX
        lastY = e.clientY
        dirtyRef.current = true
        return
      }
      const nextIso = hitTestLatLon(e.clientX, e.clientY)
      if (nextIso !== hoveredIso) {
        hoveredIso = nextIso
        dirtyRef.current = true
        onHoverRef.current(nextIso)
        canvas.style.cursor = nextIso ? 'pointer' : 'grab'
      }
    }
    const onLeave = () => {
      if (hoveredIso !== null) {
        hoveredIso = null
        dirtyRef.current = true
        onHoverRef.current(null)
      }
    }
    const onUp = (e: PointerEvent) => {
      if (dragging && !moved) {
        const hitIso = hitTestLatLon(e.clientX, e.clientY)
        if (hitIso) {
          const found = countryByIso.get(hitIso)
          if (found) onSelectRef.current(found, true)
        }
      }
      dragging = false
    }

    canvas.style.cursor = 'grab'
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerup', onUp)

    const invTwoPi = 1 / (Math.PI * 2)
    const invPi = 1 / Math.PI

    const renderTexturedSphere = (curYaw: number, curPitch: number) => {
      const dayLut = dayLutRef.current
      const nightLut = nightLutRef.current
      if (!sphereCtx || !sphereImg || !out32 || (!dayLut && !nightLut)) return false

      if (
        lastHadDay === Boolean(dayLut) &&
        Math.abs(curYaw - lastRenderedYaw) < 0.0005 &&
        Math.abs(curPitch - lastRenderedPitch) < 0.0005
      ) {
        return true
      }
      lastRenderedYaw = curYaw
      lastRenderedPitch = curPitch
      lastHadDay = Boolean(dayLut)

      const cy = Math.cos(curYaw)
      const sy = Math.sin(curYaw)
      const cp = Math.cos(curPitch)
      const sp = Math.sin(curPitch)

      for (let i = 0; i < discCount; i++) {
        const a = discAlpha[i]
        if (a === 0) {
          out32[i] = 0
          continue
        }
        const nx = discNx[i]
        const ny = discNy[i]
        const nz = discNz[i]
        const y1 = ny * cp + nz * sp
        const z1 = -ny * sp + nz * cp
        const wx = nx * cy - z1 * sy
        const wz = nx * sy + z1 * cy

        const clampedY = y1 > 1 ? 1 : y1 < -1 ? -1 : y1
        const lat = Math.asin(clampedY)
        let theta = Math.atan2(wz, -wx)
        if (theta < 0) theta += Math.PI * 2
        const tx = Math.min(TEX_W - 1, Math.max(0, (theta * invTwoPi * TEX_W) | 0))
        const ty = Math.min(TEX_H - 1, Math.max(0, ((0.5 - lat * invPi) * TEX_H) | 0))
        const ti = ty * TEX_W + tx

        let r = 8
        let g = 22
        let b = 46
        if (dayLut) {
          const p = dayLut[ti]
          const dl = discDayLight[i]
          r = (p & 0xff) * 0.56 * dl
          g = ((p >>> 8) & 0xff) * 0.70 * dl
          b = ((p >>> 16) & 0xff) * 0.87 * dl
        }
        if (nightLut) {
          const np = nightLut[ti]
          const ng = discNightGlow[i]
          r += (np & 0xff) * 0.92 * ng
          g += ((np >>> 8) & 0xff) * 0.74 * ng
          b += ((np >>> 16) & 0xff) * 0.40 * ng
        }
        r += discFresR[i]
        g += discFresG[i]
        b += discFresB[i]

        const ri = r > 255 ? 255 : r < 0 ? 0 : r | 0
        const gi = g > 255 ? 255 : g < 0 ? 0 : g | 0
        const bi = b > 255 ? 255 : b < 0 ? 0 : b | 0
        out32[i] = (a << 24) | (bi << 16) | (gi << 8) | ri
      }
      sphereCtx.putImageData(sphereImg, 0, 0)
      return true
    }

    const renderFrame = (snapYaw: number, snapPitch: number) => {
      const st = stateRef.current
      const w = wrap.clientWidth || 560
      const cx = w / 2
      const cy = height / 2
      const R = Math.min(w, height) * 0.42

      ctx.clearRect(0, 0, w, height)

      // 1. Rayleigh Fresnel atmospheric corona
      const halo = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R * 1.24)
      halo.addColorStop(0, 'rgba(59,130,246,0.34)')
      halo.addColorStop(0.42, 'rgba(224,191,120,0.16)')
      halo.addColorStop(1, 'rgba(5,9,18,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.24, 0, Math.PI * 2)
      ctx.fill()

      // 2. NASA Textured 3D Sphere blit
      const drewNasa = renderTexturedSphere(snapYaw, snapPitch)
      if (drewNasa) {
        ctx.drawImage(sphereCanvas, cx - R, cy - R, R * 2, R * 2)
      } else {
        const sphereGrad = ctx.createRadialGradient(cx - R * 0.34, cy - R * 0.36, R * 0.08, cx, cy, R)
        sphereGrad.addColorStop(0, '#1e3e6b')
        sphereGrad.addColorStop(0.5, '#0c203e')
        sphereGrad.addColorStop(0.84, '#071225')
        sphereGrad.addColorStop(1, '#030812')
        ctx.fillStyle = sphereGrad
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(110,168,254,0.34)'
      ctx.lineWidth = 1.2
      ctx.stroke()

      // 3. Faint Latitude / Longitude Graticule
      ctx.strokeStyle = 'rgba(201,164,92,0.08)'
      ctx.lineWidth = 0.7
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath()
        let pen = false
        for (let lon = -180; lon <= 180; lon += 6) {
          const u = latLonUnit(lat, lon)
          const [rx, ry, rz] = rotYawPitch(u[0], u[1], u[2], snapYaw, snapPitch)
          if (rz > 0) {
            const px = cx + rx * R
            const py = cy - ry * R
            if (!pen) { ctx.moveTo(px, py); pen = true } else ctx.lineTo(px, py)
          } else pen = false
        }
        ctx.stroke()
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath()
        let pen = false
        for (let lat = -78; lat <= 78; lat += 6) {
          const u = latLonUnit(lat, lon)
          const [rx, ry, rz] = rotYawPitch(u[0], u[1], u[2], snapYaw, snapPitch)
          if (rz > 0) {
            const px = cx + rx * R
            const py = cy - ry * R
            if (!pen) { ctx.moveTo(px, py); pen = true } else ctx.lineTo(px, py)
          } else pen = false
        }
        ctx.stroke()
      }

      // 4. Sovereign Border Outlines ONLY — ZERO dots, ZERO pins, ZERO rings!
      const focusedRings: Array<typeof geoRings[number]> = []
      for (const ring of geoRings) {
        const isFocus = ring.iso2 === st.selectedIso || ring.iso2 === hoveredIso
        if (isFocus) {
          focusedRings.push(ring)
          continue
        }
        const matchesFilter = st.activeModel !== 'ALL' && ring.model === st.activeModel
        ctx.beginPath()
        let pen = false
        let hasVisible = false
        for (const u of ring.pts) {
          const [rx, ry, rz] = rotYawPitch(u[0], u[1], u[2], snapYaw, snapPitch)
          if (rz > 0.02) {
            const px = cx + rx * R
            const py = cy - ry * R
            if (!pen) { ctx.moveTo(px, py); pen = true } else ctx.lineTo(px, py)
            hasVisible = true
          } else pen = false
        }
        if (hasVisible) {
          if (matchesFilter) {
            const c = EMB_MODEL_COLORS[ring.model]
            ctx.fillStyle = `${c}24`
            ctx.fill()
            ctx.strokeStyle = c
            ctx.lineWidth = 1.2
          } else {
            ctx.strokeStyle = st.activeModel === 'ALL' ? 'rgba(224,191,120,0.58)' : 'rgba(224,191,120,0.16)'
            ctx.lineWidth = 0.72
          }
          ctx.stroke()
        }
      }

      // Render hovered / selected sovereign border glow on top
      for (const ring of focusedRings) {
        ctx.beginPath()
        let pen = false
        let hasVisible = false
        for (const u of ring.pts) {
          const [rx, ry, rz] = rotYawPitch(u[0], u[1], u[2], snapYaw, snapPitch)
          if (rz > 0.02) {
            const px = cx + rx * R
            const py = cy - ry * R
            if (!pen) { ctx.moveTo(px, py); pen = true } else ctx.lineTo(px, py)
            hasVisible = true
          } else pen = false
        }
        if (hasVisible) {
          const accent = ring.iso2 === hoveredIso ? '#fde68a' : EMB_MODEL_COLORS[ring.model]
          ctx.save()
          ctx.fillStyle = `${accent}2c`
          ctx.fill()
          ctx.strokeStyle = accent
          ctx.lineWidth = 2.0
          ctx.shadowColor = accent
          ctx.shadowBlur = 10
          ctx.stroke()
          ctx.restore()
        }
      }
    }

    let rafId = 0
    let lastTime = performance.now()
    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame)
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const st = stateRef.current
      if (document.hidden || (!inViewRef.current && !dragging && !dirtyRef.current)) return
      if (!dragging && !st.paused && !st.reduced) {
        yaw += 0.055 * dt
        dirtyRef.current = true
      }
      if (!dirtyRef.current) return
      dirtyRef.current = false
      renderFrame(yaw, pitch)
    }

    renderFrame(yaw, pitch)
    rafId = window.requestAnimationFrame(frame)

    return () => {
      window.cancelAnimationFrame(rafId)
      io?.disconnect()
      ro?.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerup', onUp)
    }
  }, [compact, countryByIso, geoRings])

  return (
    <div
      ref={wrapRef}
      className="globe-canvas-mount"
      data-globe-renderer="canvas2d-nasa"
      data-nasa-textures-loaded={texReadyRef.current ? 'true' : 'false'}
      data-pins-removed="true"
      aria-label="Interactive 3D Photorealistic Sphere of Asia with glowing sovereign borders"
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%' }} />
    </div>
  )
}
