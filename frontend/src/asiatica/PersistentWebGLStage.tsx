import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Color, ShaderMaterial, type Mesh } from 'three'
import type { CountryTechManifest } from '../data/asia48TechManifest'
import { useMotion } from '../context/MotionContext'

class WebGLErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function canUseWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

const VERT_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const FRAG_SHADER = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 uColorBg;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uPatternSeed;
  uniform float uIsLight;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    vec2 center = uv - vec2(0.5);
    float distMouse = length(uv - uMouse);
    float wave = sin(uv.x * 5.0 + uTime * 0.4 + uPatternSeed) * cos(uv.y * 4.0 - uTime * 0.3);
    float n = noise(uv * 3.8 + vec2(uTime * 0.08, uPatternSeed));
    float radial = smoothstep(0.95, 0.05, length(center));
    float mouseGlow = smoothstep(0.45, 0.0, distMouse) * 0.14;

    float intensity = mix(0.11, 0.06, uIsLight);
    vec3 tint = mix(uColorA, uColorB, 0.5 + 0.5 * wave);
    vec3 col = uColorBg + (tint - uColorBg) * (n * radial * intensity + mouseGlow);
    gl_FragColor = vec4(col, 1.0);
  }
`

function ShaderBackdropPlane({ manifest }: { manifest: CountryTechManifest }) {
  const meshRef = useRef<Mesh | null>(null)
  const mouseRef = useRef<[number, number]>([0.5, 0.5])

  const mat = useMemo(() => {
    return new ShaderMaterial({
      vertexShader: VERT_SHADER,
      fragmentShader: FRAG_SHADER,
      depthWrite: false,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: [0.5, 0.5] },
        uColorBg: { value: new Color(manifest.bgHex) },
        uColorA: { value: new Color(manifest.accentHex) },
        uColorB: { value: new Color(manifest.secondaryHex) },
        uPatternSeed: { value: manifest.order * 1.37 },
        uIsLight: { value: manifest.surfaceMode === 'light' ? 1.0 : 0.0 },
      },
    })
  }, [manifest.order, manifest.bgHex, manifest.accentHex, manifest.secondaryHex, manifest.surfaceMode])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouseRef.current = [e.clientX / Math.max(1, window.innerWidth), 1 - e.clientY / Math.max(1, window.innerHeight)]
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      mat.dispose()
    }
  }, [mat])

  useFrame((_, delta) => {
    mat.uniforms.uTime.value += Math.min(delta, 0.05)
    const cur = mat.uniforms.uMouse.value as [number, number]
    cur[0] += (mouseRef.current[0] - cur[0]) * 0.06
    cur[1] += (mouseRef.current[1] - cur[1]) * 0.06
  })

  return (
    <mesh ref={meshRef} material={mat} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}

/**
 * ONE Persistent Root WebGL <Canvas> (R3F + Custom GLSL Ambient Shader Pass).
 * Disposes GPU geometry & ShaderMaterial automatically when swapping countries or exiting.
 * Gracefully falls back to CSS ambient gradients in headless/jsdom/reduced-motion mode
 * with ZERO WebGL errors.
 */
export function PersistentWebGLStage({ manifest }: { manifest: CountryTechManifest }) {
  const { reduced } = useMotion()
  const [supported, setSupported] = useState(false)

  useEffect(() => {
    setSupported(canUseWebGL())
  }, [])

  const cssFallback = (
    <div
      className="asiatica-webgl-fallback"
      data-webgl-stage="css-fallback"
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background: `radial-gradient(circle at 22% 18%, color-mix(in srgb, ${manifest.accentHex} 14%, transparent), transparent 46%), radial-gradient(circle at 80% 72%, color-mix(in srgb, ${manifest.secondaryHex} 12%, transparent), transparent 48%), ${manifest.bgHex}`,
      }}
    />
  )

  if (reduced || !supported) {
    return cssFallback
  }

  return (
    <WebGLErrorBoundary fallback={cssFallback}>
      {cssFallback}
      <div
        className="asiatica-webgl-root"
        data-webgl-stage="r3f-glsl"
        data-transition-glsl={manifest.transitionGLSL}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
        }}
      >
        <Canvas
          dpr={[1, 1.5]}
          gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 0, 1] }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault()
                setSupported(false)
              },
              false
            )
          }}
        >
          <ShaderBackdropPlane key={manifest.iso2} manifest={manifest} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}
