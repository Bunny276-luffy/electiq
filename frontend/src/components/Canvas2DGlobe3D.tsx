import { useEffect, useMemo, useRef } from 'react'
import type { Position } from 'geojson'
import { ALL_COUNTRIES, EMB_MODELS, SUBREGIONS } from '../data/electoralData'
import { ASIA_GEO, MODEL_PALETTE } from '../data/asiaGeoData'
import { useMotion } from '../context/MotionContext'
import type { MultiverseMode } from '../store/useAtlasStore'
import type { CountryRecord, EmbModel, Subregion } from '../types/electiq'

interface Canvas2DGlobe3DProps {
  compact?: boolean
  activeModel: EmbModel | 'ALL'
  selectedIso: string
  multiverseMode: MultiverseMode
  paused: boolean
  onSelectCountry: (c: CountryRecord, viaTap: boolean) => void
  onHoverIso: (iso: string | null) => void
}

const SUB_META: Record<Subregion, { pos: [number, number, number]; color: string }> = {
  'Central Asia': { pos: [-0.62, 0.48, 0.08], color: '#38BDF8' },
  'East Asia': { pos: [0.68, 0.42, 0.04], color: '#FB7185' },
  'West Asia': { pos: [-0.74, -0.18, 0.14], color: '#FBBF24' },
  'South Asia': { pos: [-0.04, -0.26, 0.18], color: '#FB923C' },
  'Southeast Asia': { pos: [0.68, -0.34, 0.1], color: '#5EEAD4' },
}

const CLUSTER_META: Record<EmbModel, { pos: [number, number, number]; color: string; r: number }> = {
  'Independent Commission': { pos: [-0.48, 0.25, 0.1], color: '#5FB8A2', r: 0.42 },
  'Governmental / Ministry': { pos: [0.56, 0.25, 0.06], color: '#7FA6D6', r: 0.34 },
  'Mixed Supervisory': { pos: [-0.44, -0.44, 0.12], color: '#E3C27F', r: 0.2 },
  'Consultative / Municipal Framework': { pos: [0.52, -0.42, 0.1], color: '#BA9EC7', r: 0.26 },
}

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

/**
 * True 60-FPS HTML5 Canvas-2D 3D Orthographic Sphere & Constellation Morph Engine.
 * Runs seamlessly when WebGL is blocklisted or restricted by GPU drivers — full yaw/pitch
 * rotation matrices, backface hemisphere culling, atmospheric glow, 3D-projected golden
 * Asia borders, and smooth 3D lerping between Globe <-> 5 Sub-Regions <-> 4 EMB Clusters.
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

  const stateRef = useRef({
    activeModel,
    selectedIso,
    multiverseMode,
    paused,
    reduced,
  })
  stateRef.current = { activeModel, selectedIso, multiverseMode, paused, reduced }

  const countries = useMemo(() => ALL_COUNTRIES.filter((c) => Boolean(c.capital_coords)), [])

  const geoRings = useMemo(() => {
    const out: Array<{ iso2: string; pts: Array<[number, number, number]> }> = []
    const pushRing = (iso2: string, ring: Position[]) => {
      const step = ring.length > 120 ? 3 : ring.length > 50 ? 2 : 1
      const pts: Array<[number, number, number]> = []
      for (let i = 0; i < ring.length; i += step) {
        const [lon, lat] = ring[i]
        pts.push(latLonUnit(lat, lon))
      }
      if (pts.length > 2) out.push({ iso2, pts })
    }
    for (const f of ASIA_GEO.features) {
      const g = f.geometry
      const iso2 = (f.properties as { iso2: string }).iso2
      if (!g) continue
      if (g.type === 'Polygon') {
        g.coordinates.forEach((r) => pushRing(iso2, r))
      } else if (g.type === 'MultiPolygon') {
        g.coordinates.forEach((poly) => poly.forEach((r) => pushRing(iso2, r)))
      }
    }
    return out
  }, [])

  const morphTargets = useMemo(() => {
    const subMap = new Map<string, [number, number, number]>()
    const plateRects: Array<{ sr: Subregion; x: number; y: number; w: number; h: number; color: string }> = []
    for (const sr of SUBREGIONS) {
      const list = countries.filter((c) => c.subregion === sr)
      const [px, py, pz] = SUB_META[sr].pos
      const cols = Math.ceil(Math.sqrt(list.length * 1.4))
      const rows = Math.ceil(list.length / cols)
      plateRects.push({
        sr,
        x: px,
        y: py,
        w: Math.max(0.36, cols * 0.1 + 0.14),
        h: Math.max(0.28, rows * 0.1 + 0.12),
        color: SUB_META[sr].color,
      })
      list.forEach((c, idx) => {
        const col = idx % cols
        const row = Math.floor(idx / cols)
        const ox = (col - (cols - 1) / 2) * 0.1
        const oy = ((rows - 1) / 2 - row) * 0.1
        subMap.set(c.iso2, [px + ox, py + oy, pz])
      })
    }

    const clusterMap = new Map<string, [number, number, number]>()
    for (const m of EMB_MODELS) {
      const list = countries.filter((c) => c.emb.emb_model === m)
      const meta = CLUSTER_META[m]
      const [px, py, pz] = meta.pos
      list.forEach((c, idx) => {
        const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 2
        const inner = list.length > 16 && idx % 2 === 1 ? 0.62 : 1
        clusterMap.set(c.iso2, [
          px + Math.cos(angle) * meta.r * inner,
          py + Math.sin(angle) * meta.r * 0.86 * inner,
          pz,
        ])
      })
    }
    return { subMap, clusterMap, plateRects }
  }, [countries])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const height = compact ? 370 : 500
    const resize = () => {
      const w = wrap.clientWidth || 560
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(wrap)

    const asiaCenter = latLonUnit(27, 84)
    let yaw = -Math.atan2(asiaCenter[0], asiaCenter[2])
    let pitch = Math.asin(asiaCenter[1]) * 0.65
    let globeBlend = 1
    let plateBlend = 0
    let clusterBlend = 0

    const nodeState = countries.map((c) => {
      const u = latLonUnit(c.capital_coords!.lat, c.capital_coords!.lon)
      const g = rotYawPitch(u[0], u[1], u[2], yaw, pitch)
      return {
        country: c,
        unit: u,
        curr: [g[0], g[1], g[2]] as [number, number, number],
        sx: 0,
        sy: 0,
        vis: true,
      }
    })

    let dragging = false
    let moved = false
    let lastX = 0
    let lastY = 0
    let hoveredIso: string | null = null

    const hitTest = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      const mx = clientX - rect.left
      const my = clientY - rect.top
      let best: CountryRecord | null = null
      let bestDist = 14
      for (const n of nodeState) {
        if (!n.vis) continue
        const d = Math.hypot(n.sx - mx, n.sy - my)
        if (d < bestDist) {
          bestDist = d
          best = n.country
        }
      }
      return best
    }

    const onDown = (e: PointerEvent) => {
      dragging = true
      moved = false
      lastX = e.clientX
      lastY = e.clientY
    }
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true
        yaw += dx * 0.006
        pitch = Math.max(-0.9, Math.min(0.9, pitch + dy * 0.005))
        lastX = e.clientX
        lastY = e.clientY
        return
      }
      const hit = hitTest(e.clientX, e.clientY)
      const nextIso = hit?.iso2 ?? null
      if (nextIso !== hoveredIso) {
        hoveredIso = nextIso
        onHoverIso(nextIso)
        canvas.style.cursor = hit ? 'pointer' : 'grab'
      }
    }
    const onUp = (e: PointerEvent) => {
      if (dragging && !moved) {
        const hit = hitTest(e.clientX, e.clientY)
        if (hit) onSelectCountry(hit, true)
      }
      dragging = false
    }

    canvas.style.cursor = 'grab'
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    let rafId = 0
    let lastTime = performance.now()

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame)
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      const t = now / 1000
      const st = stateRef.current
      const w = wrap.clientWidth || 560
      const cx = w / 2
      const cy = height / 2
      const R = Math.min(w, height) * 0.42
      const lerp = st.reduced ? 1 : Math.min(1, dt * 6.5)

      if (!dragging && !st.paused && !st.reduced && st.multiverseMode === 'globe') {
        yaw += 0.055 * dt
      }

      globeBlend += ((st.multiverseMode === 'globe' ? 1 : 0) - globeBlend) * lerp
      plateBlend += ((st.multiverseMode === 'subregions' ? 1 : 0) - plateBlend) * lerp
      clusterBlend += ((st.multiverseMode === 'clusters' ? 1 : 0) - clusterBlend) * lerp

      ctx.clearRect(0, 0, w, height)

      // 1. 3D Orthographic Sphere + Atmospheric Rim Glow
      if (globeBlend > 0.02) {
        ctx.save()
        ctx.globalAlpha = globeBlend
        const halo = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.24)
        halo.addColorStop(0, 'rgba(201,164,92,0.28)')
        halo.addColorStop(0.55, 'rgba(45,75,124,0.16)')
        halo.addColorStop(1, 'rgba(7,11,20,0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(cx, cy, R * 1.24, 0, Math.PI * 2)
        ctx.fill()

        const sphereGrad = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R)
        sphereGrad.addColorStop(0, '#162540')
        sphereGrad.addColorStop(0.65, '#0b1426')
        sphereGrad.addColorStop(1, '#050a14')
        ctx.fillStyle = sphereGrad
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(201,164,92,0.34)'
        ctx.lineWidth = 1.2
        ctx.stroke()

        // 3D Latitude / Longitude Graticule (front hemisphere only)
        ctx.strokeStyle = 'rgba(201,164,92,0.1)'
        ctx.lineWidth = 0.8
        for (let lat = -60; lat <= 60; lat += 30) {
          ctx.beginPath()
          let pen = false
          for (let lon = -180; lon <= 180; lon += 6) {
            const u = latLonUnit(lat, lon)
            const [rx, ry, rz] = rotYawPitch(u[0], u[1], u[2], yaw, pitch)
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
            const [rx, ry, rz] = rotYawPitch(u[0], u[1], u[2], yaw, pitch)
            if (rz > 0) {
              const px = cx + rx * R
              const py = cy - ry * R
              if (!pen) { ctx.moveTo(px, py); pen = true } else ctx.lineTo(px, py)
            } else pen = false
          }
          ctx.stroke()
        }

        // 3D-Projected Golden Asia Borders (Natural Earth 50m)
        for (const ring of geoRings) {
          ctx.beginPath()
          let pen = false
          let hasVisible = false
          for (const u of ring.pts) {
            const [rx, ry, rz] = rotYawPitch(u[0], u[1], u[2], yaw, pitch)
            if (rz > 0.02) {
              const px = cx + rx * R
              const py = cy - ry * R
              if (!pen) { ctx.moveTo(px, py); pen = true } else ctx.lineTo(px, py)
              hasVisible = true
            } else pen = false
          }
          if (hasVisible) {
            const sel = ring.iso2 === st.selectedIso
            ctx.fillStyle = sel ? 'rgba(201,164,92,0.22)' : 'rgba(28,38,56,0.55)'
            ctx.strokeStyle = sel ? '#fde68a' : 'rgba(224,191,120,0.68)'
            ctx.lineWidth = sel ? 1.4 : 0.85
            ctx.stroke()
          }
        }
        ctx.restore()
      }

      // 2. 5 Extruded Sub-Region Spatial Plates
      if (plateBlend > 0.02) {
        ctx.save()
        ctx.globalAlpha = plateBlend
        const scale = Math.min(w * 0.44, height * 0.68)
        for (const pr of morphTargets.plateRects) {
          const px = cx + pr.x * scale
          const py = cy - pr.y * scale
          const pw = pr.w * scale
          const ph = pr.h * scale
          ctx.fillStyle = `${pr.color}1c`
          ctx.strokeStyle = `${pr.color}cc`
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.roundRect(px - pw / 2, py - ph / 2, pw, ph, 10)
          ctx.fill()
          ctx.stroke()
        }
        ctx.restore()
      }

      // 3. 4 EMB Governance Cluster Rings
      if (clusterBlend > 0.02) {
        ctx.save()
        ctx.globalAlpha = clusterBlend
        const scale = Math.min(w * 0.44, height * 0.68)
        for (const m of EMB_MODELS) {
          const cm = CLUSTER_META[m]
          const px = cx + cm.pos[0] * scale
          const py = cy - cm.pos[1] * scale
          ctx.beginPath()
          ctx.ellipse(px, py, cm.r * scale, cm.r * 0.86 * scale, 0, 0, Math.PI * 2)
          ctx.strokeStyle = `${cm.color}88`
          ctx.lineWidth = 2.5
          ctx.stroke()
        }
        ctx.restore()
      }

      // 4. All 48 Sovereign Nodes (smooth 3D lerp across all 3 modes!)
      const scaleMorph = Math.min(w * 0.44, height * 0.68)
      for (const n of nodeState) {
        let tx = 0
        let ty = 0
        let tz = 0
        if (st.multiverseMode === 'globe') {
          ;[tx, ty, tz] = rotYawPitch(n.unit[0], n.unit[1], n.unit[2], yaw, pitch)
        } else if (st.multiverseMode === 'subregions') {
          const sp = morphTargets.subMap.get(n.country.iso2) ?? [0, 0, 0.2]
          tx = (sp[0] * scaleMorph) / R
          ty = (sp[1] * scaleMorph) / R
          tz = 0.8
        } else {
          const cp = morphTargets.clusterMap.get(n.country.iso2) ?? [0, 0, 0.2]
          tx = (cp[0] * scaleMorph) / R
          ty = (cp[1] * scaleMorph) / R
          tz = 0.8
        }
        n.curr[0] += (tx - n.curr[0]) * lerp
        n.curr[1] += (ty - n.curr[1]) * lerp
        n.curr[2] += (tz - n.curr[2]) * lerp

        const visible = st.multiverseMode !== 'globe' || n.curr[2] > -0.02
        n.vis = visible
        if (!visible) continue

        const px = cx + n.curr[0] * R
        const py = cy - n.curr[1] * R
        n.sx = px
        n.sy = py

        const isSel = n.country.iso2 === st.selectedIso
        const dimmed = st.activeModel !== 'ALL' && n.country.emb.emb_model !== st.activeModel
        const col = isSel ? '#fde68a' : MODEL_PALETTE[n.country.emb.emb_model].stroke
        const pulse = st.reduced || st.paused ? 1 : 0.85 + Math.sin(t * 2.4 + px * 0.05) * 0.25

        ctx.save()
        ctx.globalAlpha = dimmed ? 0.2 : 1
        ctx.beginPath()
        ctx.arc(px, py, (isSel ? 10 : 6.5) * pulse, 0, Math.PI * 2)
        ctx.strokeStyle = col
        ctx.lineWidth = isSel ? 1.8 : 0.9
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(px, py, isSel ? 5.2 : 3.6, 0, Math.PI * 2)
        ctx.fillStyle = col
        ctx.fill()
        ctx.restore()
      }
    }

    rafId = window.requestAnimationFrame(frame)
    return () => {
      window.cancelAnimationFrame(rafId)
      ro?.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [compact, countries, geoRings, morphTargets, onHoverIso, onSelectCountry])

  return (
    <div ref={wrapRef} className="globe-canvas-mount" aria-label="Interactive 3D Sphere and Governance Constellation of Asia">
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%' }} />
    </div>
  )
}
