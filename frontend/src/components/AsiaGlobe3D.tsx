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
  const ctx = canvas.getContext('2d')!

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
  tex.anisotropy = 4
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
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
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
  const [webglOk] = useState<boolean>(() => detectWebGL())
  const [internalIso, setInternalIso] = useState<string>(initialSelectedIso2)
  const [hoveredIso, setHoveredIso] = useState<string | null>(null)
  const [paused, setPaused] = useState<boolean>(false)
  const [flyingTo, setFlyingTo] = useState<string | null>(null)
  const [pressPass, setPressPass] = useState<number>(reduced ? 3 : 1)
  const targetRotRef = useRef<{ x: number; y: number } | null>(null)
  const pausedRef = useRef<boolean>(false)
  pausedRef.current = paused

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
        window.setTimeout(() => navigate(`/country/${c.iso2}`), 380)
      }
    }
  }

  useEffect(() => {
    if (!webglOk || !mountRef.current) return
    const container = mountRef.current
    const width = container.clientWidth || 620
    const height = compact ? 370 : 500

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100)
    camera.position.set(0, 0.04, compact ? 4.45 : 4.25)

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
    const sphereGeo = new THREE.SphereGeometry(R, 64, 48)
    const sphereMat = new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 22,
      specular: new THREE.Color(0x283852),
    })
    globeGroup.add(new THREE.Mesh(sphereGeo, sphereMat))

    const goldLines = buildGoldenAsiaBoundaryLines(R + 0.005)
    const totalGoldVerts = (goldLines.geometry.getAttribute('position') as THREE.BufferAttribute).count
    if (!reduced) {
      goldLines.geometry.setDrawRange(0, 0)
    }
    globeGroup.add(goldLines)

    // Pass 1 Lithograph Graticule Hairlines sphere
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
      opacity: reduced ? 0.14 : 0.04,
    })
    const gratLines = new THREE.LineSegments(gratGeo, gratMat)
    globeGroup.add(gratLines)

    // Pass 3 Spot-ink fade initialized cleanly
    if (!reduced) {
      sphereMat.opacity = 0.35
      sphereMat.transparent = true
    }

    const atmoGeo = new THREE.SphereGeometry(R * 1.12, 64, 48)
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float intensity;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float ndv = clamp(dot(-vNormal, vViewDir), 0.0, 1.0);
          float alpha = pow(ndv, 2.15) * intensity;
          gl_FragColor = vec4(glowColor, alpha);
        }
      `,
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
      vertexShader: atmoMat.vertexShader,
      fragmentShader: atmoMat.fragmentShader,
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
    const spireMats: THREE.Material[] = []
    const spireGeos: THREE.BufferGeometry[] = []
    const pulseRings: Array<{ mesh: THREE.Mesh; phase: number }> = []
    const up = new THREE.Vector3(0, 0, 1)

    for (let idx = 0; idx < countriesWithCoords.length; idx++) {
      const c = countriesWithCoords[idx]
      const { lat, lon } = c.capital_coords!
      const isSelected = c.iso2 === selectedIso
      const dimmed = activeModel !== 'ALL' && c.emb.emb_model !== activeModel
      const spireLen = isSelected ? 0.165 : dimmed ? 0.04 : 0.075
      const base = latLonToVec3(lat, lon, R + 0.006)
      const tip = latLonToVec3(lat, lon, R + 0.006 + spireLen)
      const pinColor = isSelected ? '#f6d893' : MODEL_PALETTE[c.emb.emb_model].stroke

      const lGeo = new THREE.BufferGeometry().setFromPoints([base, tip])
      const lMat = new THREE.LineBasicMaterial({
        color: pinColor,
        transparent: true,
        opacity: dimmed ? 0.18 : isSelected ? 1 : 0.85,
      })
      spireGeos.push(lGeo)
      spireMats.push(lMat)
      globeGroup.add(new THREE.Line(lGeo, lMat))

      const tMat = new THREE.MeshBasicMaterial({ color: pinColor, transparent: true, opacity: dimmed ? 0.22 : 1 })
      spireMats.push(tMat)
      const tipMesh = new THREE.Mesh(tipGeo, tMat)
      tipMesh.position.copy(tip)
      globeGroup.add(tipMesh)

      const rMat = new THREE.MeshBasicMaterial({
        color: isSelected ? '#e0bf78' : pinColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: dimmed ? 0.1 : isSelected ? 0.92 : 0.45,
      })
      spireMats.push(rMat)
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
    }

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragging = false
    let moved = false
    let lastX = 0
    let lastY = 0

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerDown = (ev: PointerEvent) => {
      dragging = true
      moved = false
      lastX = ev.clientX
      lastY = ev.clientY
      targetRotRef.current = null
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
      if (!moved) {
        updatePointer(ev)
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(hitTargets)
        if (hits.length > 0) {
          const hitIso = hits[0].object.userData.iso2 as string
          const found = ALL_COUNTRIES.find((x) => x.iso2 === hitIso)
          if (found) focusCountry(found, false, true)
        }
      }
      dragging = false
    }

    renderer.domElement.style.cursor = 'grab'
    renderer.domElement.style.touchAction = 'none'
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const onResize = () => {
      if (!mountRef.current) return
      const nw = mountRef.current.clientWidth || 620
      camera.aspect = nw / height
      camera.updateProjectionMatrix()
      renderer.setSize(nw, height)
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    let start = 0
    let lastPass = reduced ? 3 : 1
    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate)
      if (!start) start = now
      const t = (now - start) / 1000

      // 3-Pass Lithographic Printing Press Entrance (0.0 -> 1.7s; instant on reduced motion)
      if (!reduced && t <= 1.85) {
        // Pass 1: Paper & Graticule (0.0s - 0.6s)
        const p1 = Math.min(1, t / 0.6)
        gratMat.opacity = 0.04 + p1 * 0.14
        // Pass 2: Nibbed Ink Coastline Draw (0.4s - 1.2s)
        const p2 = Math.max(0, Math.min(1, (t - 0.4) / 0.8))
        goldLines.geometry.setDrawRange(0, Math.floor(totalGoldVerts * p2))
        // Pass 3: Spot-Color Plate Registration (1.0s - 1.7s)
        const p3 = Math.max(0, Math.min(1, (t - 1.0) / 0.7))
        sphereMat.opacity = 0.35 + p3 * 0.65
        const curPass = t < 0.55 ? 1 : t < 1.15 ? 2 : 3
        if (curPass !== lastPass) {
          lastPass = curPass
          setPressPass(curPass)
        }
      } else if (lastPass !== 3) {
        lastPass = 3
        setPressPass(3)
        goldLines.geometry.setDrawRange(0, totalGoldVerts)
        sphereMat.opacity = 1
        gratMat.opacity = 0.14
      }

      if (targetRotRef.current) {
        globeGroup.rotation.y += (targetRotRef.current.y - globeGroup.rotation.y) * 0.085
        globeGroup.rotation.x += (targetRotRef.current.x - globeGroup.rotation.x) * 0.085
        if (
          Math.abs(targetRotRef.current.y - globeGroup.rotation.y) < 0.004 &&
          Math.abs(targetRotRef.current.x - globeGroup.rotation.x) < 0.004
        ) {
          targetRotRef.current = null
        }
      } else if (!dragging && !reduced && !pausedRef.current) {
        globeGroup.rotation.y += 0.0008
      }

      if (!reduced && !pausedRef.current) {
        for (const p of pulseRings) {
          const s = 0.85 + Math.sin(t * 2.1 + p.phase) * 0.3
          p.mesh.scale.set(s, s, 1)
        }
      }
      renderer.render(scene, camera)
    }
    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(rafId)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', onResize)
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
      spireMats.forEach((m) => m.dispose())
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [webglOk, reduced, compact, selectedIso, activeModel, countriesWithCoords])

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

        {!reduced && pressPass < 3 && (
          <div className="litho-pass-badge" aria-live="polite">
            PASS {pressPass === 1 ? 'I · PAPER & GRATICULE' : 'II · INK COASTLINES'}
          </div>
        )}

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
            src={activeCountry.images.flag.url}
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
