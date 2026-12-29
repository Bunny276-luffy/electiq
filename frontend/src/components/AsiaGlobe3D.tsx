import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as THREE from 'three'
import { feature, mesh } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, MultiLineString, Position } from 'geojson'
import worldAtlas from 'world-atlas/countries-110m.json'
import { ArrowRight, Pause, Play, RotateCw } from 'lucide-react'
import { ALL_COUNTRIES, formatPrimarySeats, formatVotingAge } from '../data/electoralData'
import { ASIA_GEO, MODEL_PALETTE } from '../data/asiaGeoData'
import { useMotion } from '../context/MotionContext'
import type { CountryRecord, EmbModel } from '../types/electiq'

const topo = worldAtlas as unknown as Topology<{
  countries: GeometryCollection
  land: GeometryCollection
}>

const WORLD_COUNTRIES = feature(topo, topo.objects.countries) as unknown as FeatureCollection
const WORLD_COAST = mesh(topo, topo.objects.countries, (a, b) => a === b) as unknown as MultiLineString

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

function buildGoldenEarthTexture(): THREE.CanvasTexture {
  const W = 2048
  const H = 1024
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    const fallbackTex = new THREE.CanvasTexture(canvas)
    fallbackTex.needsUpdate = true
    return fallbackTex
  }

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, H)
  oceanGrad.addColorStop(0, '#050a14')
  oceanGrad.addColorStop(0.5, '#091224')
  oceanGrad.addColorStop(1, '#050912')
  ctx.fillStyle = oceanGrad
  ctx.fillRect(0, 0, W, H)

  ctx.strokeStyle = 'rgba(201, 164, 92, 0.08)'
  ctx.lineWidth = 1
  for (let lat = -60; lat <= 60; lat += 20) {
    const y = ((90 - lat) / 180) * H
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }
  for (let lon = -180; lon <= 180; lon += 20) {
    const x = ((lon + 180) / 360) * W
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }

  const drawRing = (ring: Position[]) => {
    ring.forEach(([lon, lat], i) => {
      const x = ((lon + 180) / 360) * W
      const y = ((90 - lat) / 180) * H
      if (i === 0) ctx.moveTo(x, y)
      else {
        const prevLon = ring[i - 1][0]
        if (Math.abs(lon - prevLon) > 180) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
    })
    ctx.closePath()
  }

  ctx.fillStyle = '#111a2c'
  for (const f of WORLD_COUNTRIES.features) {
    const g = f.geometry
    if (!g) continue
    ctx.beginPath()
    if (g.type === 'Polygon') {
      for (const r of g.coordinates) drawRing(r)
    } else if (g.type === 'MultiPolygon') {
      for (const poly of g.coordinates) {
        for (const r of poly) drawRing(r)
      }
    }
    ctx.fill('evenodd')
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
  ctx.lineWidth = 1.0
  for (const line of WORLD_COAST.coordinates) {
    ctx.beginPath()
    line.forEach(([lon, lat], i) => {
      const x = ((lon + 180) / 360) * W
      const y = ((90 - lat) / 180) * H
      if (i === 0) ctx.moveTo(x, y)
      else if (Math.abs(lon - line[i - 1][0]) > 180) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
  }

  for (const f of ASIA_GEO.features) {
    const g = f.geometry
    if (!g) continue
    ctx.beginPath()
    if (g.type === 'Polygon') {
      for (const r of g.coordinates) drawRing(r)
    } else if (g.type === 'MultiPolygon') {
      for (const poly of g.coordinates) {
        for (const r of poly) drawRing(r)
      }
    }
    ctx.fillStyle = '#1c2638'
    ctx.fill('evenodd')
    ctx.strokeStyle = 'rgba(201, 164, 92, 0.65)'
    ctx.lineWidth = 1.4
    ctx.stroke()
  }

  ctx.save()
  ctx.beginPath()
  for (const f of ASIA_GEO.features) {
    const g = f.geometry
    if (!g) continue
    if (g.type === 'Polygon') {
      for (const r of g.coordinates) drawRing(r)
    } else if (g.type === 'MultiPolygon') {
      for (const poly of g.coordinates) {
        for (const r of poly) drawRing(r)
      }
    }
  }
  ctx.clip('evenodd')
  ctx.fillStyle = 'rgba(224, 191, 120, 0.14)'
  for (let y = 160; y < 620; y += 9) {
    for (let x = 1120; x < 1940; x += 9) {
      ctx.fillRect(x, y, 2, 2)
    }
  }
  ctx.restore()

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function buildGoldenAsiaBoundaryLines(radius: number): THREE.LineSegments {
  const pts: number[] = []
  const addRing = (ring: Position[]) => {
    for (let i = 0; i < ring.length - 1; i++) {
      const [lon1, lat1] = ring[i]
      const [lon2, lat2] = ring[i + 1]
      if (Math.abs(lon2 - lon1) > 180) continue
      const a = latLonToVec3(lat1, lon1, radius)
      const b = latLonToVec3(lat2, lon2, radius)
      pts.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  }

  for (const f of ASIA_GEO.features) {
    const g = f.geometry
    if (!g) continue
    if (g.type === 'Polygon') {
      for (const r of g.coordinates) addRing(r)
    } else if (g.type === 'MultiPolygon') {
      for (const poly of g.coordinates) {
        for (const r of poly) addRing(r)
      }
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  const mat = new THREE.LineBasicMaterial({
    color: 0xe0bf78,
    transparent: true,
    opacity: 0.78,
  })
  return new THREE.LineSegments(geo, mat)
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    const attrs: WebGLContextAttributes = { alpha: true, antialias: true, powerPreference: 'default' }
    const gl =
      (c.getContext('webgl2', attrs) as WebGL2RenderingContext | null) ||
      (c.getContext('webgl', attrs) as WebGLRenderingContext | null)
    if (!gl) return false
    const ext = gl.getExtension('WEBGL_lose_context')
    ext?.loseContext()
    return true
  } catch {
    return false
  }
}

interface SpireEntry {
  iso2: string
  model: EmbModel
  lat: number
  lon: number
  line: THREE.Line
  lineMat: THREE.LineBasicMaterial
  tipMesh: THREE.Mesh
  tipMat: THREE.MeshBasicMaterial
  ringMesh: THREE.Mesh
  ringMat: THREE.MeshBasicMaterial
  hitMesh: THREE.Mesh
}

export interface AsiaGlobe3DProps {
  compact?: boolean
  hideHud?: boolean
  activeModel?: EmbModel | 'ALL'
  selectedIso2?: string
  onSelectCountry?: (iso2: string) => void
  onTapPreview?: (country: CountryRecord) => void
  initialSelectedIso2?: string
}

export function AsiaGlobe3D({
  compact = false,
  hideHud = false,
  activeModel = 'ALL',
  selectedIso2,
  onSelectCountry,
  onTapPreview,
  initialSelectedIso2 = 'IN',
}: AsiaGlobe3DProps) {
  const { reduced } = useMotion()
  const navigate = useNavigate()
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const [internalIso, setInternalIso] = useState<string>(initialSelectedIso2)
  const [hoveredIso, setHoveredIso] = useState<string | null>(null)
  const [paused, setPaused] = useState<boolean>(false)
  const [flyingTo, setFlyingTo] = useState<string | null>(null)

  const targetRotRef = useRef<{ x: number; y: number } | null>(null)
  const pausedRef = useRef<boolean>(paused)
  const reducedRef = useRef<boolean>(reduced)
  const compactRef = useRef<boolean>(compact)
  const inViewRef = useRef<boolean>(true)
  const dirtyRenderRef = useRef<boolean>(true)
  const navTimerRef = useRef<number | null>(null)

  const spireMapRef = useRef<SpireEntry[]>([])
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const focusFnRef = useRef<(c: CountryRecord, navigateAfter?: boolean, viaTap?: boolean) => void>(() => {})

  pausedRef.current = paused
  reducedRef.current = reduced
  compactRef.current = compact

  const selectedIso = selectedIso2 ?? internalIso

  const countriesWithCoords = useMemo(
    () => ALL_COUNTRIES.filter((c) => Boolean(c.capital_coords)),
    []
  )
  const activeCountry: CountryRecord = useMemo(
    () =>
      ALL_COUNTRIES.find((c) => c.iso2 === (hoveredIso ?? selectedIso)) ??
      ALL_COUNTRIES[0],
    [hoveredIso, selectedIso]
  )

  const focusCountry = (c: CountryRecord, navigateAfter = false, viaTap = false) => {
    setInternalIso(c.iso2)
    onSelectCountry?.(c.iso2)
    if (c.capital_coords) {
      const targetPos = latLonToVec3(c.capital_coords.lat, c.capital_coords.lon, 1)
      const yaw = -Math.atan2(targetPos.x, targetPos.z)
      const pitch = Math.asin(Math.max(-0.88, Math.min(0.88, targetPos.y)))
      targetRotRef.current = { x: pitch * 0.72, y: yaw }
      dirtyRenderRef.current = true
    }
    if (viaTap && onTapPreview && window.innerWidth <= 900) {
      onTapPreview(c)
      return
    }
    if (navigateAfter) {
      if (reduced) {
        navigate(`/country/${c.iso2}`)
      } else {
        setFlyingTo(c.iso2)
        if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current)
        navTimerRef.current = window.setTimeout(() => navigate(`/country/${c.iso2}`), 380)
      }
    }
  }
  focusFnRef.current = focusCountry

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current)
    }
  }, [])

  // Persistent WebGLRenderer lifecycle — ONLY depends on [webglOk] (never recreated on country click!)
  useEffect(() => {
    if (!webglOk || !mountRef.current) return
    const container = mountRef.current
    const height = compactRef.current ? 370 : 500
    const initialWidth = container.clientWidth || Math.min(window.innerWidth - 36, 620) || 320

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' })
    } catch {
      setWebglOk(false)
      return
    }
    rendererRef.current = renderer
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(initialWidth, height)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, initialWidth / height, 0.1, 100)
    camera.position.set(0, 0.04, compactRef.current ? 4.45 : 4.25)
    cameraRef.current = camera

    scene.add(new THREE.AmbientLight(0xd9e2f2, 0.88))
    const key = new THREE.DirectionalLight(0xf6e6c2, 1.05)
    key.position.set(4, 3, 5)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0x6e9bd1, 0.45)
    rim.position.set(-4, -1, -3)
    scene.add(rim)

    const globeGroup = new THREE.Group()
    const asiaCenter = latLonToVec3(27, 84, 1)
    globeGroup.rotation.y = -Math.atan2(asiaCenter.x, asiaCenter.z)
    globeGroup.rotation.x = Math.asin(asiaCenter.y) * 0.68
    scene.add(globeGroup)

    const R = 1.24
    const texture = buildGoldenEarthTexture()
    const maxAniso = typeof renderer.capabilities?.getMaxAnisotropy === 'function'
      ? renderer.capabilities.getMaxAnisotropy()
      : 1
    texture.anisotropy = Math.min(4, Math.max(1, maxAniso))
    const sphereGeo = new THREE.SphereGeometry(R, 64, 48)
    const sphereMat = new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 22,
      specular: new THREE.Color(0x283852),
    })
    globeGroup.add(new THREE.Mesh(sphereGeo, sphereMat))

    const goldLines = buildGoldenAsiaBoundaryLines(R + 0.005)
    const totalGoldVerts = (goldLines.geometry.getAttribute('position') as THREE.BufferAttribute).count
    if (!reducedRef.current) {
      goldLines.geometry.setDrawRange(0, 0)
    }
    globeGroup.add(goldLines)

    const gratPts: number[] = []
    for (let lat = -60; lat <= 60; lat += 30) {
      for (let lon = -180; lon < 180; lon += 6) {
        const a = latLonToVec3(lat, lon, R + 0.002)
        const b = latLonToVec3(lat, lon + 6, R + 0.002)
        gratPts.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    }
    for (let lon = -180; lon < 180; lon += 30) {
      for (let lat = -75; lat < 75; lat += 6) {
        const a = latLonToVec3(lat, lon, R + 0.002)
        const b = latLonToVec3(lat + 6, lon, R + 0.002)
        gratPts.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    }
    const gratGeo = new THREE.BufferGeometry()
    gratGeo.setAttribute('position', new THREE.Float32BufferAttribute(gratPts, 3))
    const gratMat = new THREE.LineBasicMaterial({
      color: 0xc9a45c,
      transparent: true,
      opacity: reducedRef.current ? 0.14 : 0.04,
    })
    const gratLines = new THREE.LineSegments(gratGeo, gratMat)
    globeGroup.add(gratLines)

    if (!reducedRef.current) {
      sphereMat.opacity = 0.35
      sphereMat.transparent = true
    }

    // ANGLE D3D11 safe Fresnel shader: clamp base above 0.0001 so pow(0.0, 2.15) never yields NaN/Inf
    const fresnelVertex = `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `
    const fresnelFragment = `
      uniform vec3 glowColor;
      uniform float intensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float ndv = clamp(dot(-vNormal, vViewDir), 0.0, 1.0);
        float alpha = ndv > 0.0001 ? pow(ndv, 2.15) * intensity : 0.0;
        gl_FragColor = vec4(glowColor, alpha);
      }
    `

    const atmoGeo = new THREE.SphereGeometry(R * 1.12, 64, 48)
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: fresnelVertex,
      fragmentShader: fresnelFragment,
      uniforms: {
        glowColor: { value: new THREE.Color(0xc9a45c) },
        intensity: { value: 0.92 },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    })
    scene.add(new THREE.Mesh(atmoGeo, atmoMat))

    const hazeGeo = new THREE.SphereGeometry(R * 1.18, 48, 36)
    const hazeMat = new THREE.ShaderMaterial({
      vertexShader: fresnelVertex,
      fragmentShader: fresnelFragment,
      uniforms: {
        glowColor: { value: new THREE.Color(0x2d4b7c) },
        intensity: { value: 0.42 },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    })
    scene.add(new THREE.Mesh(hazeGeo, hazeMat))

    const hitTargets: THREE.Mesh[] = []
    const hitGeo = new THREE.SphereGeometry(0.055, 8, 8)
    const hitMat = new THREE.MeshBasicMaterial({ visible: false })
    const tipGeo = new THREE.SphereGeometry(0.017, 10, 10)
    const ringGeo = new THREE.RingGeometry(0.018, 0.032, 24)
    const spireGeos: THREE.BufferGeometry[] = []
    const spireEntries: SpireEntry[] = []
    const pulseRings: Array<{ mesh: THREE.Mesh; phase: number }> = []
    const up = new THREE.Vector3(0, 0, 1)

    for (let idx = 0; idx < countriesWithCoords.length; idx++) {
      const c = countriesWithCoords[idx]
      const { lat, lon } = c.capital_coords!
      const base = latLonToVec3(lat, lon, R + 0.006)
      const tip = latLonToVec3(lat, lon, R + 0.006 + 0.075)
      const pinColor = MODEL_PALETTE[c.emb.emb_model].stroke

      const lGeo = new THREE.BufferGeometry().setFromPoints([base, tip])
      const lMat = new THREE.LineBasicMaterial({ color: pinColor, transparent: true, opacity: 0.85 })
      spireGeos.push(lGeo)
      const lineObj = new THREE.Line(lGeo, lMat)
      globeGroup.add(lineObj)

      const tMat = new THREE.MeshBasicMaterial({ color: pinColor, transparent: true, opacity: 1 })
      const tipMesh = new THREE.Mesh(tipGeo, tMat)
      tipMesh.position.copy(tip)
      globeGroup.add(tipMesh)

      const rMat = new THREE.MeshBasicMaterial({
        color: pinColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      })
      const ring = new THREE.Mesh(ringGeo, rMat)
      ring.position.copy(base)
      ring.quaternion.setFromUnitVectors(up, base.clone().normalize())
      globeGroup.add(ring)
      pulseRings.push({ mesh: ring, phase: idx * 0.35 })

      const ht = new THREE.Mesh(hitGeo, hitMat)
      ht.position.copy(tip)
      ht.userData = { iso2: c.iso2 }
      globeGroup.add(ht)
      hitTargets.push(ht)

      spireEntries.push({
        iso2: c.iso2,
        model: c.emb.emb_model,
        lat,
        lon,
        line: lineObj,
        lineMat: lMat,
        tipMesh,
        tipMat: tMat,
        ringMesh: ring,
        ringMat: rMat,
        hitMesh: ht,
      })
    }
    spireMapRef.current = spireEntries

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragging = false
    let moved = false
    let lastX = 0
    let lastY = 0

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      pointer.y = -((ev.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
    }

    const onPointerDown = (ev: PointerEvent) => {
      dragging = true
      moved = false
      lastX = ev.clientX
      lastY = ev.clientY
      targetRotRef.current = null
      dirtyRenderRef.current = true
    }
    const onPointerMove = (ev: PointerEvent) => {
      if (dragging) {
        const dx = ev.clientX - lastX
        const dy = ev.clientY - lastY
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true
        globeGroup.rotation.y += dx * 0.0055
        globeGroup.rotation.x = Math.max(-0.85, Math.min(1.0, globeGroup.rotation.x + dy * 0.0045))
        lastX = ev.clientX
        lastY = ev.clientY
        dirtyRenderRef.current = true
        return
      }
      updatePointer(ev)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(hitTargets)
      if (hits.length > 0) {
        setHoveredIso(hits[0].object.userData.iso2 as string)
        renderer.domElement.style.cursor = 'pointer'
      } else {
        setHoveredIso(null)
        renderer.domElement.style.cursor = 'grab'
      }
    }
    const onPointerUp = (ev: PointerEvent) => {
      if (dragging && !moved) {
        updatePointer(ev)
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(hitTargets)
        if (hits.length > 0) {
          const hitIso = hits[0].object.userData.iso2 as string
          const found = ALL_COUNTRIES.find((x) => x.iso2 === hitIso)
          if (found) focusFnRef.current(found, false, true)
        }
      }
      dragging = false
    }

    renderer.domElement.style.cursor = 'grab'
    renderer.domElement.style.touchAction = 'none'
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const onContextLost = (ev: Event) => {
      ev.preventDefault()
      setWebglOk(false)
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)

    const syncSize = () => {
      if (!mountRef.current) return
      const nw = mountRef.current.clientWidth
      if (!nw || nw <= 0) return
      const nh = compactRef.current ? 370 : 500
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
      dirtyRenderRef.current = true
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncSize())
        : null
    ro?.observe(container)
    window.addEventListener('resize', syncSize)

    let rafId = 0
    let start = 0
    let lastFrame = 0
    let settled = reducedRef.current
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewRef.current = entries[0]?.isIntersecting ?? true
              if (inViewRef.current) dirtyRenderRef.current = true
            },
            { threshold: 0.05 }
          )
        : null
    io?.observe(container)

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate)
      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60
      lastFrame = now

      if (!inViewRef.current && !dragging && !targetRotRef.current) return

      if (!start) start = now
      const t = (now - start) / 1000

      if (!settled && t <= 1.2) {
        const p1 = Math.min(1, t / 0.5)
        gratMat.opacity = 0.04 + p1 * 0.14
        const p2 = Math.max(0, Math.min(1, (t - 0.15) / 0.7))
        goldLines.geometry.setDrawRange(0, Math.floor(totalGoldVerts * p2))
        const p3 = Math.max(0, Math.min(1, (t - 0.45) / 0.65))
        sphereMat.opacity = 0.45 + p3 * 0.55
        dirtyRenderRef.current = true
      } else if (!settled) {
        settled = true
        goldLines.geometry.setDrawRange(0, totalGoldVerts)
        sphereMat.opacity = 1
        gratMat.opacity = 0.14
        dirtyRenderRef.current = true
      }

      const isReduced = reducedRef.current
      const isPaused = pausedRef.current
      let moving = !settled || dragging

      if (targetRotRef.current) {
        globeGroup.rotation.y += (targetRotRef.current.y - globeGroup.rotation.y) * 0.085
        globeGroup.rotation.x += (targetRotRef.current.x - globeGroup.rotation.x) * 0.085
        moving = true
        if (
          Math.abs(targetRotRef.current.y - globeGroup.rotation.y) < 0.004 &&
          Math.abs(targetRotRef.current.x - globeGroup.rotation.x) < 0.004
        ) {
          targetRotRef.current = null
        }
      } else if (!dragging && !isReduced && !isPaused) {
        globeGroup.rotation.y += 0.048 * dt
        moving = true
      }

      if (!isReduced && !isPaused) {
        for (const p of pulseRings) {
          const s = 0.85 + Math.sin(t * 2.1 + p.phase) * 0.3
          p.mesh.scale.set(s, s, 1)
        }
        moving = true
      }

      // Skip redundant GPU renders when idle under reduced motion or paused
      if (!moving && !dirtyRenderRef.current) return
      dirtyRenderRef.current = false
      renderer.render(scene, camera)
    }
    rafId = window.requestAnimationFrame(animate)

    return () => {
      io?.disconnect()
      ro?.disconnect()
      window.cancelAnimationFrame(rafId)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', syncSize)
      texture.dispose()
      sphereGeo.dispose()
      sphereMat.dispose()
      goldLines.geometry.dispose()
      ;(goldLines.material as THREE.Material).dispose()
      gratGeo.dispose()
      gratMat.dispose()
      atmoGeo.dispose()
      atmoMat.dispose()
      hazeGeo.dispose()
      hazeMat.dispose()
      hitGeo.dispose()
      hitMat.dispose()
      tipGeo.dispose()
      ringGeo.dispose()
      spireGeos.forEach((g) => g.dispose())
      spireEntries.forEach((s) => {
        s.lineMat.dispose()
        s.tipMat.dispose()
        s.ringMat.dispose()
      })
      spireMapRef.current = []
      renderer.dispose()
      if (typeof renderer.forceContextLoss === 'function') {
        renderer.forceContextLoss()
      }
      rendererRef.current = null
      cameraRef.current = null
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglOk])

  // Secondary lightweight effect: update spire highlights & camera distance WITHOUT rebuilding WebGLRenderer
  useEffect(() => {
    const entries = spireMapRef.current
    if (entries.length === 0) return
    const R = 1.24
    for (const s of entries) {
      const isSelected = s.iso2 === selectedIso
      const dimmed = activeModel !== 'ALL' && s.model !== activeModel
      const spireLen = isSelected ? 0.165 : dimmed ? 0.04 : 0.075
      const pinColor = isSelected ? '#f6d893' : MODEL_PALETTE[s.model].stroke
      const base = latLonToVec3(s.lat, s.lon, R + 0.006)
      const tip = latLonToVec3(s.lat, s.lon, R + 0.006 + spireLen)

      const posAttr = s.line.geometry.getAttribute('position') as THREE.BufferAttribute
      posAttr.setXYZ(0, base.x, base.y, base.z)
      posAttr.setXYZ(1, tip.x, tip.y, tip.z)
      posAttr.needsUpdate = true

      s.tipMesh.position.copy(tip)
      s.hitMesh.position.copy(tip)

      s.lineMat.color.set(pinColor)
      s.lineMat.opacity = dimmed ? 0.18 : isSelected ? 1 : 0.85
      s.tipMat.color.set(pinColor)
      s.tipMat.opacity = dimmed ? 0.22 : 1
      s.ringMat.color.set(isSelected ? '#e0bf78' : pinColor)
      s.ringMat.opacity = dimmed ? 0.1 : isSelected ? 0.92 : 0.45
    }
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 0.04, compact ? 4.45 : 4.25)
    }
    dirtyRenderRef.current = true
  }, [selectedIso, activeModel, compact, reduced, webglOk])

  const renderSvgFallback = () => {
    const W = 620
    const H = compact ? 300 : 400
    const project = (lat: number, lon: number) => ({
      x: ((lon - 24) / 128) * (W - 28) + 14,
      y: ((58 - lat) / 72) * (H - 28) + 14,
    })

    const paths: Array<{ iso2: string; d: string; model: CountryRecord['emb']['emb_model'] }> = []
    for (const f of ASIA_GEO.features) {
      const g = f.geometry
      if (!g) continue
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
      const dParts: string[] = []
      for (const poly of polys) {
        for (const ring of poly) {
          dParts.push(
            ring
              .map(([lon, lat], i) => {
                const p = project(lat, lon)
                return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`
              })
              .join(' ') + ' Z'
          )
        }
      }
      const props = f.properties as { iso2: string; emb_model: CountryRecord['emb']['emb_model'] }
      paths.push({ iso2: props.iso2, d: dParts.join(' '), model: props.emb_model })
    }

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="globe-svg-fallback"
        role="img"
        aria-label="Golden-boundary map of Asia with 48 capital spires"
      >
        <rect x="0" y="0" width={W} height={H} rx="12" fill="#080d18" />
        {paths.map((item) => {
          const dimmed = activeModel !== 'ALL' && item.model !== activeModel
          return (
            <path
              key={item.iso2}
              d={item.d}
              fill={item.iso2 === activeCountry.iso2 ? '#29354d' : '#141e30'}
              fillOpacity={dimmed ? 0.2 : 1}
              stroke="#c9a45c"
              strokeOpacity={dimmed ? 0.2 : item.iso2 === activeCountry.iso2 ? 1 : 0.65}
              strokeWidth={item.iso2 === activeCountry.iso2 ? 1.2 : 0.6}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                const found = ALL_COUNTRIES.find((x) => x.iso2 === item.iso2)
                if (found) focusCountry(found, false, true)
              }}
            />
          )
        })}
        {countriesWithCoords.map((c) => {
          const pt = project(c.capital_coords!.lat, c.capital_coords!.lon)
          const isSel = c.iso2 === activeCountry.iso2
          const dimmed = activeModel !== 'ALL' && c.emb.emb_model !== activeModel
          return (
            <circle
              key={c.iso2}
              cx={pt.x}
              cy={pt.y}
              r={isSel ? 4.2 : 2.3}
              fill={isSel ? '#f6d893' : MODEL_PALETTE[c.emb.emb_model].stroke}
              opacity={dimmed ? 0.2 : 1}
              style={{ cursor: 'pointer' }}
              onClick={() => focusCountry(c, false, true)}
            />
          )
        })}
      </svg>
    )
  }

  return (
    <div
      className={`globe-editorial-wrap ${compact ? 'compact' : ''}`}
      aria-label="Interactive 3D Golden-Boundary Earth of Asia"
    >
      <div className="globe-canvas-area">
        {/* Printer Lithographic Crop-Mark Registration Frame (+) */}
        <div className="litho-crop-frame" aria-hidden="true">
          <span className="crop tl" />
          <span className="crop tr" />
          <span className="crop bl" />
          <span className="crop br" />
        </div>

        {webglOk ? <div ref={mountRef} className="globe-canvas-mount" /> : renderSvgFallback()}

        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span className="globe-orbit-hint" style={{ position: 'static' }}>
            <RotateCw size={11} aria-hidden="true" />
            {webglOk ? 'Drag to orbit · 50m gold borders' : 'Natural Earth 50m'}
          </span>
          <button
            type="button"
            className="micro-chip"
            aria-pressed={paused}
            aria-label={paused ? 'Resume globe auto-rotation' : 'Pause globe auto-rotation'}
            onClick={() => setPaused((v) => !v)}
            style={{
              background: 'rgba(7, 11, 20, 0.78)',
              borderColor: paused ? 'var(--atlas-gold)' : 'rgba(201, 164, 92, 0.35)',
              color: paused ? 'var(--atlas-gold-bright)' : 'var(--atlas-ivory)',
            }}
          >
            {paused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
            <span>{paused ? 'Auto-Rotate' : 'Pause'}</span>
          </button>
        </div>
      </div>

      {!hideHud && (
        <div className="globe-glass-hud">
          <img
            src={activeCountry?.images?.flag?.url}
            alt=""
            className="country-flag-img"
            style={{ width: 42, height: 28 }}
          />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: '1.22rem', lineHeight: 1.1 }}>
              {activeCountry.name}{' '}
              <span style={{ color: 'var(--atlas-gold)', fontWeight: 400, fontSize: '0.92rem', fontStyle: 'italic' }}>
                {activeCountry.native_name}
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--atlas-ivory-muted)', marginTop: 2 }}>
              {activeCountry.emb.name} · {activeCountry.capital} · {formatPrimarySeats(activeCountry)} · Age{' '}
              {formatVotingAge(activeCountry)}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={() => focusCountry(activeCountry, true)}
            disabled={flyingTo !== null}
          >
            {flyingTo ? 'Entering...' : 'Enter'} <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  )
}
