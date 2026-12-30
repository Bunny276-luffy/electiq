import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { feature, mesh } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, MultiLineString, Position } from 'geojson'
import worldAtlas from 'world-atlas/countries-110m.json'
import { RotateCw } from 'lucide-react'
import {
  ALL_COUNTRIES,
  EMB_MODELS,
  SUBREGIONS,
} from '../data/electoralData'
import { ASIA_GEO, EMB_MODEL_COLORS, MODEL_PALETTE } from '../data/asiaGeoData'
import { REALM_COLORS } from '../data/heritageRealms'
import { useMotion } from '../context/MotionContext'
import { useAtlasStore } from '../store/useAtlasStore'
import { Canvas2DGlobe3D } from './Canvas2DGlobe3D'
import type { CountryRecord, EmbModel, Subregion } from '../types/electiq'

const topo = worldAtlas as unknown as Topology<{
  countries: GeometryCollection
  land: GeometryCollection
}>

const WORLD_COUNTRIES = feature(topo, topo.objects.countries) as unknown as FeatureCollection
const WORLD_COAST = mesh(topo, topo.objects.countries, (a, b) => a === b) as unknown as MultiLineString

const R_GLOBE = 1.24
const GLOBE_ROTATION_SPEED = 0.02
const GLOBE_HEIGHT_DESKTOP = 590
const GLOBE_HEIGHT_COMPACT = 436
const GLOBE_CAM_Z_DESKTOP = 4.72
const GLOBE_CAM_Z_COMPACT = 4.88

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

const SUBREGION_PLATE_META: Record<Subregion, { pos: [number, number, number]; color: string; short: string }> = {
  'Central Asia': { pos: [-0.88, 0.72, 0.12], color: '#38BDF8', short: 'Central Asia' },
  'East Asia': { pos: [1.05, 0.62, -0.04], color: '#FB7185', short: 'East Asia' },
  'West Asia': { pos: [-1.18, -0.18, 0.25], color: '#FBBF24', short: 'West Asia' },
  'South Asia': { pos: [-0.08, -0.35, 0.36], color: '#FB923C', short: 'South Asia' },
  'Southeast Asia': { pos: [1.05, -0.52, 0.2], color: '#5EEAD4', short: 'Southeast Asia' },
}

const CLUSTER_RING_META: Record<EmbModel, { pos: [number, number, number]; color: string; radius: number; label: string }> = {
  'Independent Commission': { pos: [-0.72, 0.35, 0.15], color: EMB_MODEL_COLORS['Independent Commission'], radius: 0.66, label: '26 Independent' },
  'Governmental / Ministry': { pos: [0.85, 0.36, 0.08], color: EMB_MODEL_COLORS['Governmental / Ministry'], radius: 0.5, label: '13 Governmental' },
  'Mixed Supervisory': { pos: [-0.62, -0.68, 0.22], color: EMB_MODEL_COLORS['Mixed Supervisory'], radius: 0.28, label: '3 Mixed Supervisory' },
  'Consultative / Municipal Framework': { pos: [0.72, -0.64, 0.18], color: EMB_MODEL_COLORS['Consultative / Municipal Framework'], radius: 0.38, label: '6 Consultative / Indirect' },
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
  const attempts: WebGLContextAttributes[] = [
    { alpha: true, antialias: true, powerPreference: 'default' },
    { alpha: true, antialias: false, powerPreference: 'default' },
  ]
  for (const attrs of attempts) {
    try {
      const c = document.createElement('canvas')
      const gl =
        (c.getContext('webgl2', attrs) as WebGL2RenderingContext | null) ||
        (c.getContext('webgl', attrs) as WebGLRenderingContext | null) ||
        (c.getContext('experimental-webgl', attrs) as WebGLRenderingContext | null)
      if (gl) {
        const ext = gl.getExtension('WEBGL_lose_context')
        ext?.loseContext()
        return true
      }
    } catch {
      // retry next config
    }
  }
  return false
}

interface SpireEntry {
  iso2: string
  model: EmbModel
  subregion: Subregion
  lat: number
  lon: number
  globeBase: THREE.Vector3
  globeTip: THREE.Vector3
  subregionPos: THREE.Vector3
  clusterPos: THREE.Vector3
  currTip: THREE.Vector3
  currBase: THREE.Vector3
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
  minimalChrome?: boolean
  activeModel?: EmbModel | 'ALL'
  activeRealm?: Subregion | 'ALL'
  selectedIso2?: string
  onSelectCountry?: (iso2: string) => void
  onTapPreview?: (country: CountryRecord) => void
  initialSelectedIso2?: string
}

export function AsiaGlobe3D({
  compact = false,
  activeModel = 'ALL',
  activeRealm = 'ALL',
}: AsiaGlobe3DProps) {
  const { reduced } = useMotion()
  const mountRef = useRef<HTMLDivElement>(null)
  const [webglOk, setWebglOk] = useState<boolean>(() => detectWebGL())
  const [paused] = useState<boolean>(false)

  const multiverseMode = useAtlasStore((s) => s.multiverseMode)

  const modeRef = useRef<'globe' | 'subregions' | 'clusters'>(multiverseMode)
  const targetRotRef = useRef<{ x: number; y: number } | null>(null)
  const pausedRef = useRef<boolean>(paused)
  const reducedRef = useRef<boolean>(reduced)
  const compactRef = useRef<boolean>(compact)
  const inViewRef = useRef<boolean>(true)
  const dirtyRenderRef = useRef<boolean>(true)

  const spireMapRef = useRef<SpireEntry[]>([])
  const countryBorderMapRef = useRef<
    Map<string, { lines: THREE.LineSegments; mat: THREE.LineBasicMaterial; model: EmbModel; subregion: Subregion }>
  >(new Map())
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)

  modeRef.current = 'globe'
  pausedRef.current = paused
  reducedRef.current = reduced
  compactRef.current = compact

  const activeModelRef = useRef<EmbModel | 'ALL'>(activeModel)
  activeModelRef.current = activeModel
  const activeRealmRef = useRef<Subregion | 'ALL'>(activeRealm)
  activeRealmRef.current = activeRealm

  const countriesWithCoords = useMemo(
    () => ALL_COUNTRIES.filter((c) => Boolean(c.capital_coords)),
    []
  )

  // Precompute deterministic 3D node targets for Sub-Region Spatial Plates & Governance Clusters
  const morphTargets = useMemo(() => {
    const bySub = new Map<Subregion, CountryRecord[]>()
    SUBREGIONS.forEach((sr) => bySub.set(sr, []))
    countriesWithCoords.forEach((c) => bySub.get(c.subregion)?.push(c))

    const byModel = new Map<EmbModel, CountryRecord[]>()
    EMB_MODELS.forEach((m) => byModel.set(m, []))
    countriesWithCoords.forEach((c) => byModel.get(c.emb.emb_model)?.push(c))

    const subPosMap = new Map<string, THREE.Vector3>()
    for (const sr of SUBREGIONS) {
      const list = bySub.get(sr) ?? []
      const [px, py, pz] = SUBREGION_PLATE_META[sr].pos
      const cols = Math.ceil(Math.sqrt(list.length * 1.4))
      const rows = Math.ceil(list.length / cols)
      list.forEach((c, idx) => {
        const col = idx % cols
        const row = Math.floor(idx / cols)
        const ox = (col - (cols - 1) / 2) * 0.145
        const oy = ((rows - 1) / 2 - row) * 0.145
        subPosMap.set(c.iso2, new THREE.Vector3(px + ox, py + oy, pz + 0.08))
      })
    }

    const clusterPosMap = new Map<string, THREE.Vector3>()
    for (const m of EMB_MODELS) {
      const list = byModel.get(m) ?? []
      const meta = CLUSTER_RING_META[m]
      const [px, py, pz] = meta.pos
      list.forEach((c, idx) => {
        const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 2
        const inner = list.length > 16 && idx % 2 === 1 ? 0.64 : 1.0
        const r = meta.radius * inner
        clusterPosMap.set(
          c.iso2,
          new THREE.Vector3(px + Math.cos(angle) * r, py + Math.sin(angle) * r * 0.86, pz + Math.sin(idx) * 0.06)
        )
      })
    }
    return { subPosMap, clusterPosMap }
  }, [countriesWithCoords])

  // Persistent WebGLRenderer lifecycle — ONLY depends on [webglOk] (never recreated on click or morph mode!)
  useEffect(() => {
    if (!webglOk || !mountRef.current) return
    const container = mountRef.current
    const height = compactRef.current ? GLOBE_HEIGHT_COMPACT : GLOBE_HEIGHT_DESKTOP
    const initialWidth = container.clientWidth || Math.min(window.innerWidth - 36, 700) || 320

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' })
    } catch {
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'default' })
      } catch {
        setWebglOk(false)
        return
      }
    }
    rendererRef.current = renderer
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(initialWidth, height)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, initialWidth / height, 0.1, 100)
    camera.position.set(0, 0.04, compactRef.current ? GLOBE_CAM_Z_COMPACT : GLOBE_CAM_Z_DESKTOP)
    cameraRef.current = camera

    scene.add(new THREE.AmbientLight(0xd9e6ff, 0.78))
    const key = new THREE.DirectionalLight(0xfff1d6, 1.48)
    key.position.set(4.5, 2.8, 5.2)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0x4b89dc, 0.68)
    rim.position.set(-4.5, -1.2, -3.5)
    scene.add(rim)

    // Subtle 3D Deep-Space Starfield surrounding the planet
    const starPositions = new Float32Array(420 * 3)
    for (let i = 0; i < 420; i++) {
      const u = ((i * 73.13) % 1000) / 1000
      const v = ((i * 191.71) % 1000) / 1000
      const theta = u * Math.PI * 2
      const phi = Math.acos(2 * v - 1)
      const rad = 5.2 + ((i * 29) % 100) * 0.04
      starPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = rad * Math.cos(phi)
      starPositions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta)
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starMat = new THREE.PointsMaterial({
      color: 0xe6eefc,
      size: 0.032,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
    const starField = new THREE.Points(starGeo, starMat)
    scene.add(starField)

    const globeGroup = new THREE.Group()
    const asiaCenter = latLonToVec3(27, 84, 1)
    const defaultGlobeRotY = -Math.atan2(asiaCenter.x, asiaCenter.z)
    const defaultGlobeRotX = Math.asin(asiaCenter.y) * 0.68
    globeGroup.rotation.y = defaultGlobeRotY
    globeGroup.rotation.x = defaultGlobeRotX
    scene.add(globeGroup)

    const morphGroup = new THREE.Group()
    scene.add(morphGroup)

    // Photorealistic NASA Planetary Earth (self-hosted in /textures/ — zero CORS latency!)
    const texture = buildGoldenEarthTexture()
    const maxAniso =
      typeof renderer.capabilities?.getMaxAnisotropy === 'function'
        ? renderer.capabilities.getMaxAnisotropy()
        : 1
    texture.anisotropy = Math.min(4, Math.max(1, maxAniso))
    const sphereGeo = new THREE.SphereGeometry(R_GLOBE, 72, 54)
    const sphereMat = new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 32,
      specular: new THREE.Color(0x3a6494),
      emissive: new THREE.Color(0xffc966),
      emissiveIntensity: 0.0,
      transparent: true,
      opacity: reducedRef.current ? 1 : 0.45,
    })
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat)
    sphereMesh.rotation.set(0, 0, 0)
    globeGroup.add(sphereMesh)

    const loader = new THREE.TextureLoader()
    const extraTextures: THREE.Texture[] = []
    loader.load('/textures/earth-blue-marble.jpg', (dayTex) => {
      dayTex.colorSpace = THREE.SRGBColorSpace
      dayTex.anisotropy = Math.min(4, Math.max(1, maxAniso))
      extraTextures.push(dayTex)
      sphereMat.map = dayTex
      sphereMat.color.set(0x8cb0d9) // subtle deep-space dusk tint
      sphereMat.needsUpdate = true
      dirtyRenderRef.current = true
    })
    loader.load('/textures/earth-night.jpg', (nightTex) => {
      nightTex.colorSpace = THREE.SRGBColorSpace
      nightTex.anisotropy = Math.min(4, Math.max(1, maxAniso))
      extraTextures.push(nightTex)
      sphereMat.emissiveMap = nightTex
      sphereMat.emissive.set(0xffd07a)
      sphereMat.emissiveIntensity = 0.78
      sphereMat.needsUpdate = true
      dirtyRenderRef.current = true
    })
    loader.load('/textures/earth-topology.png', (bumpTex) => {
      extraTextures.push(bumpTex)
      sphereMat.bumpMap = bumpTex
      sphereMat.bumpScale = 0.048
      sphereMat.needsUpdate = true
      dirtyRenderRef.current = true
    })
    loader.load('/textures/earth-water.png', (specTex) => {
      extraTextures.push(specTex)
      sphereMat.specularMap = specTex
      sphereMat.needsUpdate = true
      dirtyRenderRef.current = true
    })

    const goldLines = buildGoldenAsiaBoundaryLines(R_GLOBE + 0.005)
    const goldMat = goldLines.material as THREE.LineBasicMaterial
    const totalGoldVerts = (goldLines.geometry.getAttribute('position') as THREE.BufferAttribute).count
    if (!reducedRef.current) {
      goldLines.geometry.setDrawRange(0, 0)
    }
    globeGroup.add(goldLines)

    // Per-country sovereign border highlights (ZERO pointer dots/pins on the 3D Earth!)
    const countryBorderMap = new Map<string, { lines: THREE.LineSegments; mat: THREE.LineBasicMaterial; model: EmbModel; subregion: Subregion }>()
    const countryBorderGeos: THREE.BufferGeometry[] = []
    const countryBorderMats: THREE.Material[] = []
    const countryModelByIso = new Map<string, EmbModel>(ALL_COUNTRIES.map((c) => [c.iso2, c.emb.emb_model]))
    const countrySubregionByIso = new Map<string, Subregion>(ALL_COUNTRIES.map((c) => [c.iso2, c.subregion]))

    const pushBorderRing = (pts: number[], ring: Position[], radius: number) => {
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
      const iso2 = (f.properties as { iso2?: string })?.iso2
      const g = f.geometry
      if (!iso2 || !g) continue
      const model = countryModelByIso.get(iso2)
      if (!model) continue
      const pts: number[] = []
      if (g.type === 'Polygon') {
        for (const r of g.coordinates) pushBorderRing(pts, r, R_GLOBE + 0.009)
      } else if (g.type === 'MultiPolygon') {
        for (const poly of g.coordinates) {
          for (const r of poly) pushBorderRing(pts, r, R_GLOBE + 0.009)
        }
      }
      if (pts.length === 0) continue
      const bGeo = new THREE.BufferGeometry()
      bGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
      const bMat = new THREE.LineBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0,
        depthTest: true,
      })
      const bLines = new THREE.LineSegments(bGeo, bMat)
      bLines.visible = false
      globeGroup.add(bLines)
      const subregion = countrySubregionByIso.get(iso2) ?? 'South Asia'
      countryBorderMap.set(iso2, { lines: bLines, mat: bMat, model, subregion })
      countryBorderGeos.push(bGeo)
      countryBorderMats.push(bMat)
    }
    countryBorderMapRef.current = countryBorderMap

    const gratPts: number[] = []
    for (let lat = -60; lat <= 60; lat += 30) {
      for (let lon = -180; lon < 180; lon += 6) {
        const a = latLonToVec3(lat, lon, R_GLOBE + 0.002)
        const b = latLonToVec3(lat, lon + 6, R_GLOBE + 0.002)
        gratPts.push(a.x, a.y, a.z, b.x, b.y, b.z)
      }
    }
    for (let lon = -180; lon <= 180; lon += 30) {
      for (let lat = -75; lat < 75; lat += 6) {
        const a = latLonToVec3(lat, lon, R_GLOBE + 0.002)
        const b = latLonToVec3(lat + 6, lon, R_GLOBE + 0.002)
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
    globeGroup.add(new THREE.LineSegments(gratGeo, gratMat))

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
        float alpha = pow(max(ndv, 0.0001), 2.15) * intensity * step(0.0002, ndv);
        gl_FragColor = vec4(glowColor, alpha);
      }
    `
    const atmoGeo = new THREE.SphereGeometry(R_GLOBE * 1.13, 64, 48)
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: fresnelVertex,
      fragmentShader: fresnelFragment,
      uniforms: {
        glowColor: { value: new THREE.Color(0x3b82f6) },
        intensity: { value: 0.95 },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    })
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat)
    scene.add(atmoMesh)

    const hazeGeo = new THREE.SphereGeometry(R_GLOBE * 1.19, 48, 36)
    const hazeMat = new THREE.ShaderMaterial({
      vertexShader: fresnelVertex,
      fragmentShader: fresnelFragment,
      uniforms: {
        glowColor: { value: new THREE.Color(0xe0bf78) },
        intensity: { value: 0.42 },
      },
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    })
    const hazeMesh = new THREE.Mesh(hazeGeo, hazeMat)
    scene.add(hazeMesh)

    // 5 Extruded Spatial Sub-Region Plates (shown in 'subregions' mode)
    const plateGroup = new THREE.Group()
    const plateGeos: THREE.BufferGeometry[] = []
    const plateMats: THREE.Material[] = []
    for (const sr of SUBREGIONS) {
      const meta = SUBREGION_PLATE_META[sr]
      const list = countriesWithCoords.filter((c) => c.subregion === sr)
      const cols = Math.ceil(Math.sqrt(list.length * 1.4))
      const rows = Math.ceil(list.length / cols)
      const pw = Math.max(0.54, cols * 0.145 + 0.22)
      const ph = Math.max(0.42, rows * 0.145 + 0.2)
      const boxGeo = new THREE.BoxGeometry(pw, ph, 0.045)
      const boxMat = new THREE.MeshPhongMaterial({
        color: new THREE.Color(meta.color),
        emissive: new THREE.Color(meta.color),
        emissiveIntensity: 0.18,
        transparent: true,
        opacity: 0,
      })
      const plate = new THREE.Mesh(boxGeo, boxMat)
      plate.position.set(meta.pos[0], meta.pos[1], meta.pos[2] - 0.02)
      plateGroup.add(plate)

      const edgeGeo = new THREE.EdgesGeometry(boxGeo)
      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(meta.color),
        transparent: true,
        opacity: 0,
      })
      const edges = new THREE.LineSegments(edgeGeo, edgeMat)
      edges.position.copy(plate.position)
      plateGroup.add(edges)

      plateGeos.push(boxGeo, edgeGeo)
      plateMats.push(boxMat, edgeMat)
    }
    morphGroup.add(plateGroup)

    // 4 Governance Cluster Orbital Rings (shown in 'clusters' mode)
    const clusterRingGroup = new THREE.Group()
    const clusterGeos: THREE.BufferGeometry[] = []
    const clusterMats: THREE.Material[] = []
    for (const m of EMB_MODELS) {
      const meta = CLUSTER_RING_META[m]
      const rg = new THREE.RingGeometry(meta.radius * 0.96, meta.radius * 1.03, 64)
      const rm = new THREE.MeshBasicMaterial({
        color: new THREE.Color(meta.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
      const meshRing = new THREE.Mesh(rg, rm)
      meshRing.position.set(meta.pos[0], meta.pos[1], meta.pos[2] - 0.02)
      meshRing.scale.set(1, 0.86, 1)
      clusterRingGroup.add(meshRing)
      clusterGeos.push(rg)
      clusterMats.push(rm)
    }
    morphGroup.add(clusterRingGroup)

    // 48 Sovereign Jewel Pinpoints flushed directly onto the Earth surface (1.003 * R_GLOBE)
    // — ZERO tall floating sticks projecting into space! Pulse ring visible ONLY on selected/hovered country.
    const hitTargets: THREE.Mesh[] = []
    const hitGeo = new THREE.SphereGeometry(0.044, 8, 8)
    const hitMat = new THREE.MeshBasicMaterial({ visible: false })
    const tipGeo = new THREE.SphereGeometry(R_GLOBE * 0.011, 14, 14)
    const ringGeo = new THREE.RingGeometry(R_GLOBE * 0.016, R_GLOBE * 0.024, 24)
    const spireGeos: THREE.BufferGeometry[] = []
    const spireEntries: SpireEntry[] = []
    const pulseRings: Array<{ mesh: THREE.Mesh; phase: number }> = []
    const up = new THREE.Vector3(0, 0, 1)

    const nodeGroup = new THREE.Group()
    nodeGroup.visible = false
    globeGroup.add(nodeGroup)

    for (let idx = 0; idx < countriesWithCoords.length; idx++) {
      const c = countriesWithCoords[idx]
      const { lat, lon } = c.capital_coords!
      const baseLocal = latLonToVec3(lat, lon, R_GLOBE * 1.003)
      const tipLocal = latLonToVec3(lat, lon, R_GLOBE * 1.005)
      const normalLocal = baseLocal.clone().normalize()
      const subTarget = morphTargets.subPosMap.get(c.iso2) ?? new THREE.Vector3()
      const clTarget = morphTargets.clusterPosMap.get(c.iso2) ?? new THREE.Vector3()
      const pinColor = MODEL_PALETTE[c.emb.emb_model].stroke

      const lGeo = new THREE.BufferGeometry().setFromPoints([baseLocal, tipLocal])
      const lMat = new THREE.LineBasicMaterial({ color: pinColor, transparent: true, opacity: 0.85 })
      spireGeos.push(lGeo)
      const lineObj = new THREE.Line(lGeo, lMat)
      lineObj.visible = false
      nodeGroup.add(lineObj)

      const tMat = new THREE.MeshBasicMaterial({ color: pinColor, transparent: true, opacity: 1 })
      const tipMesh = new THREE.Mesh(tipGeo, tMat)
      tipMesh.position.copy(tipLocal)
      nodeGroup.add(tipMesh)

      const rMat = new THREE.MeshBasicMaterial({
        color: pinColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
      const ring = new THREE.Mesh(ringGeo, rMat)
      ring.position.copy(latLonToVec3(lat, lon, R_GLOBE * 1.006))
      ring.quaternion.setFromUnitVectors(up, normalLocal)
      ring.visible = false
      nodeGroup.add(ring)
      pulseRings.push({ mesh: ring, phase: idx * 0.35 })

      const ht = new THREE.Mesh(hitGeo, hitMat)
      ht.position.copy(tipLocal)
      ht.userData = { iso2: c.iso2 }
      nodeGroup.add(ht)
      hitTargets.push(ht)

      spireEntries.push({
        iso2: c.iso2,
        model: c.emb.emb_model,
        subregion: c.subregion,
        lat,
        lon,
        globeBase: baseLocal,
        globeTip: tipLocal,
        subregionPos: subTarget,
        clusterPos: clTarget,
        currTip: tipLocal.clone(),
        currBase: baseLocal.clone(),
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

    let dragging = false
    let lastX = 0
    let lastY = 0

    // Pure drag-to-orbit rotation only: zero per-country hover hit-testing or click navigation
    const onPointerDown = (ev: PointerEvent) => {
      dragging = true
      lastX = ev.clientX
      lastY = ev.clientY
      renderer.domElement.style.cursor = 'grabbing'
      targetRotRef.current = null
      dirtyRenderRef.current = true
    }
    const onPointerMove = (ev: PointerEvent) => {
      if (!dragging) return
      const dx = ev.clientX - lastX
      const dy = ev.clientY - lastY
      if (modeRef.current === 'globe') {
        globeGroup.rotation.y += dx * 0.0055
        globeGroup.rotation.x = Math.max(-0.85, Math.min(1.0, globeGroup.rotation.x + dy * 0.0045))
      } else {
        morphGroup.rotation.y = Math.max(-0.45, Math.min(0.45, morphGroup.rotation.y + dx * 0.003))
        morphGroup.rotation.x = Math.max(-0.28, Math.min(0.28, morphGroup.rotation.x + dy * 0.0025))
      }
      lastX = ev.clientX
      lastY = ev.clientY
      dirtyRenderRef.current = true
    }
    const onPointerUp = () => {
      dragging = false
      renderer.domElement.style.cursor = 'grab'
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
      const isMobile = nw < 520
      const nh = compactRef.current ? GLOBE_HEIGHT_COMPACT : isMobile ? Math.max(320, Math.min(390, Math.round(nw * 1.05))) : GLOBE_HEIGHT_DESKTOP
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
      dirtyRenderRef.current = true
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => syncSize()) : null
    ro?.observe(container)
    window.addEventListener('resize', syncSize)

    let rafId = 0
    let start = 0
    let lastFrame = 0
    let settled = reducedRef.current
    let globeOpacityBlend = 1
    let plateOpacityBlend = 0
    let clusterOpacityBlend = 0

    const tempBase = new THREE.Vector3()
    const tempTip = new THREE.Vector3()
    const tempNormal = new THREE.Vector3()
    const quat = new THREE.Quaternion()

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

      if (document.hidden || (!inViewRef.current && !dragging && !targetRotRef.current && !dirtyRenderRef.current)) return

      if (!start) start = now
      const t = (now - start) / 1000

      if (!settled && t <= 1.2) {
        const p1 = Math.min(1, t / 0.5)
        gratMat.opacity = 0.04 + p1 * 0.14
        const p2 = Math.max(0, Math.min(1, (t - 0.15) / 0.7))
        goldLines.geometry.setDrawRange(0, Math.floor(totalGoldVerts * p2))
        dirtyRenderRef.current = true
      } else if (!settled) {
        settled = true
        goldLines.geometry.setDrawRange(0, totalGoldVerts)
        dirtyRenderRef.current = true
      }

      const isReduced = reducedRef.current
      const isPaused = pausedRef.current
      const mode = modeRef.current
      const lerpAlpha = isReduced ? 1 : Math.min(1, dt * 6.5)

      let moving = !settled || dragging

      // Morph globe/plate/cluster visibility blends
      const gTarget = mode === 'globe' ? 1 : 0.04
      const pTarget = mode === 'subregions' ? 1 : 0
      const cTarget = mode === 'clusters' ? 1 : 0

      if (Math.abs(globeOpacityBlend - gTarget) > 0.005 || Math.abs(plateOpacityBlend - pTarget) > 0.005 || Math.abs(clusterOpacityBlend - cTarget) > 0.005) {
        globeOpacityBlend += (gTarget - globeOpacityBlend) * lerpAlpha
        plateOpacityBlend += (pTarget - plateOpacityBlend) * lerpAlpha
        clusterOpacityBlend += (cTarget - clusterOpacityBlend) * lerpAlpha
        moving = true
      } else {
        globeOpacityBlend = gTarget
        plateOpacityBlend = pTarget
        clusterOpacityBlend = cTarget
      }

      const scaleTarget = mode === 'globe' ? 1 : 0.28
      if (mode === 'globe') {
        sphereMesh.scale.setScalar(1)
      } else {
        sphereMesh.scale.setScalar(sphereMesh.scale.x + (scaleTarget - sphereMesh.scale.x) * lerpAlpha)
      }
      sphereMat.opacity = (settled ? 1 : 0.45 + Math.min(1, (t - 0.45) / 0.65) * 0.55) * globeOpacityBlend
      sphereMat.depthWrite = globeOpacityBlend > 0.35
      globeGroup.visible = globeOpacityBlend > 0.06
      goldMat.opacity = 0.78 * globeOpacityBlend
      gratMat.opacity = 0.14 * globeOpacityBlend
      atmoMat.uniforms.intensity.value = 0.92 * globeOpacityBlend
      hazeMat.uniforms.intensity.value = 0.42 * globeOpacityBlend
      atmoMesh.visible = globeOpacityBlend > 0.06
      hazeMesh.visible = globeOpacityBlend > 0.06

      for (const m of plateMats) {
        if (m instanceof THREE.MeshPhongMaterial) {
          m.opacity = plateOpacityBlend * 0.2
          m.depthWrite = false
        } else if (m instanceof THREE.LineBasicMaterial) {
          m.opacity = plateOpacityBlend * 0.88
        }
      }
      plateGroup.visible = plateOpacityBlend > 0.02

      for (const m of clusterMats) {
        if (m instanceof THREE.MeshBasicMaterial) {
          m.opacity = clusterOpacityBlend * 0.58
          m.depthWrite = false
        }
      }
      clusterRingGroup.visible = clusterOpacityBlend > 0.02

      if (mode === 'globe') {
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
          globeGroup.rotation.y += GLOBE_ROTATION_SPEED * dt
          moving = true
        }
        morphGroup.rotation.x += (0 - morphGroup.rotation.x) * lerpAlpha
        morphGroup.rotation.y += (0 - morphGroup.rotation.y) * lerpAlpha
      } else if (!dragging && !isReduced && !isPaused) {
        morphGroup.rotation.y = Math.sin(t * 0.25) * 0.09
        moving = true
      }

      // Reparent nodeGroup cleanly: inside globeGroup for locked zero-lag rotation,
      // or in world scene when morphing to Sub-Regions / Clusters.
      const desiredParent = mode === 'globe' ? globeGroup : scene
      if (nodeGroup.parent !== desiredParent) {
        desiredParent.add(nodeGroup)
        if (mode === 'globe') {
          for (let i = 0; i < spireEntries.length; i++) {
            const s = spireEntries[i]
            s.currBase.copy(s.globeBase)
            s.currTip.copy(s.globeTip)
            const posAttr = s.line.geometry.getAttribute('position') as THREE.BufferAttribute
            posAttr.setXYZ(0, s.globeBase.x, s.globeBase.y, s.globeBase.z)
            posAttr.setXYZ(1, s.globeTip.x, s.globeTip.y, s.globeTip.z)
            posAttr.needsUpdate = true
            s.tipMesh.position.copy(s.globeTip)
            s.hitMesh.position.copy(s.globeTip)
            s.ringMesh.position.copy(s.globeBase)
            tempNormal.copy(s.globeBase).normalize()
            quat.setFromUnitVectors(up, tempNormal)
            s.ringMesh.quaternion.copy(quat)
          }
        }
        moving = true
      }

      if (mode === 'globe') {
        // Pure border-only globe: highlight globally matched Cultural Heritage Realm borders (zero hover/pin flicker!)
        nodeGroup.visible = false
        const filterRealm = activeRealmRef.current
        countryBorderMap.forEach((entry) => {
          const isMatch = filterRealm !== 'ALL' && entry.subregion === filterRealm
          if (isMatch) {
            entry.lines.visible = true
            entry.mat.color.set(REALM_COLORS[entry.subregion])
            entry.mat.opacity = 0.88
          } else {
            entry.lines.visible = false
            entry.mat.opacity = 0
          }
        })
        if (!isReduced && !isPaused) moving = true
      } else {
        morphGroup.updateMatrixWorld(true)
        const qMorph = morphGroup.quaternion
        for (let i = 0; i < spireEntries.length; i++) {
          const s = spireEntries[i]
          if (mode === 'subregions') {
            tempTip.copy(s.subregionPos).applyMatrix4(morphGroup.matrixWorld)
          } else {
            tempTip.copy(s.clusterPos).applyMatrix4(morphGroup.matrixWorld)
          }
          tempBase.copy(tempTip).add(new THREE.Vector3(0, 0, -0.055))
          tempNormal.set(0, 0, 1).applyQuaternion(qMorph)

          s.currBase.lerp(tempBase, lerpAlpha)
          s.currTip.lerp(tempTip, lerpAlpha)
          if (s.currTip.distanceToSquared(tempTip) > 0.00001) moving = true

          const posAttr = s.line.geometry.getAttribute('position') as THREE.BufferAttribute
          posAttr.setXYZ(0, s.currBase.x, s.currBase.y, s.currBase.z)
          posAttr.setXYZ(1, s.currTip.x, s.currTip.y, s.currTip.z)
          posAttr.needsUpdate = true

          s.tipMesh.position.copy(s.currTip)
          s.hitMesh.position.copy(s.currTip)
          s.ringMesh.position.copy(s.currTip)
          quat.setFromUnitVectors(up, tempNormal)
          s.ringMesh.quaternion.copy(quat)

          if (!isReduced && !isPaused) {
            const sc = 0.85 + Math.sin(t * 2.1 + pulseRings[i].phase) * 0.28
            s.ringMesh.scale.set(sc, sc, 1)
            moving = true
          }
        }
      }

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
      extraTextures.forEach((tx) => tx.dispose())
      starGeo.dispose()
      starMat.dispose()
      sphereGeo.dispose()
      sphereMat.dispose()
      goldLines.geometry.dispose()
      goldMat.dispose()
      countryBorderGeos.forEach((g) => g.dispose())
      countryBorderMats.forEach((m) => m.dispose())
      countryBorderMapRef.current = new Map()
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
      plateGeos.forEach((g) => g.dispose())
      plateMats.forEach((m) => m.dispose())
      clusterGeos.forEach((g) => g.dispose())
      clusterMats.forEach((m) => m.dispose())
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

  // Secondary lightweight effect: update highlights WITHOUT rebuilding WebGLRenderer
  useEffect(() => {
    const entries = spireMapRef.current
    for (const s of entries) {
      const dimmed = activeModel !== 'ALL' && s.model !== activeModel
      const pinColor = EMB_MODEL_COLORS[s.model]
      s.lineMat.color.set(pinColor)
      s.lineMat.opacity = dimmed ? 0.18 : 0.85
      s.tipMat.color.set(pinColor)
      s.tipMat.opacity = dimmed ? 0.22 : 1
      s.ringMat.color.set(pinColor)
      s.ringMat.opacity = dimmed ? 0.1 : 0.45
    }
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 0.04, compact ? GLOBE_CAM_Z_COMPACT : GLOBE_CAM_Z_DESKTOP)
    }
    dirtyRenderRef.current = true
  }, [activeModel, activeRealm, compact, reduced, multiverseMode, webglOk])

  return (
    <div
      className={`globe-editorial-wrap ${compact ? 'compact' : ''} is-minimal`}
      data-pins-removed="true"
      data-country-interaction="disabled"
      data-rotation-speed={GLOBE_ROTATION_SPEED}
      data-globe-renderer={webglOk ? 'webgl-nasa' : 'canvas2d-nasa'}
      aria-label="Interactive 3D Golden-Boundary Earth of Asia — drag to orbit"
    >
      <div className="globe-canvas-area">
        {webglOk ? (
          <div ref={mountRef} className="globe-canvas-mount" />
        ) : (
          <Canvas2DGlobe3D
            compact={compact}
            activeModel={activeModel}
            activeRealm={activeRealm}
            multiverseMode="globe"
            paused={paused}
          />
        )}
        <span className="sr-only">
          <RotateCw size={11} aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}
