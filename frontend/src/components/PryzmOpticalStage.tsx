import { useEffect, useRef, useState } from 'react'
import { useMotion } from '../context/MotionContext'

interface PryzmOpticalStageProps {
  colorA?: string
  colorB?: string
  colorC?: string
  fluteCount?: number
  /** Disable WebGL shader creation on pages that already host the 3D Globe WebGL context */
  preferCss?: boolean
  className?: string
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return [0.8, 0.5, 0.2]
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ]
}

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`

// Pryzm.design "Ink Facet" / "Violets" inspired fluted-glass optical refraction + chromatic aberration + 35mm film grain
const FRAG_SRC = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uFlutes;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec3 bloomField(vec2 uv, float t) {
    vec2 p1 = vec2(0.28 + sin(t * 0.23) * 0.14, 0.52 + cos(t * 0.19) * 0.12);
    vec2 p2 = vec2(0.74 + cos(t * 0.21) * 0.13, 0.44 + sin(t * 0.27) * 0.15);
    vec2 p3 = vec2(0.52 + sin(t * 0.15) * 0.18, 0.82 + cos(t * 0.17) * 0.08);

    float d1 = length((uv - p1) * vec2(1.0, 1.25));
    float d2 = length((uv - p2) * vec2(1.05, 1.15));
    float d3 = length((uv - p3) * vec2(1.3, 0.9));

    vec3 c = vec3(0.0196, 0.0275, 0.047); // #05070C deep obsidian
    c += uColorA * exp(-d1 * d1 * 6.8) * 0.52;
    c += uColorB * exp(-d2 * d2 * 6.2) * 0.46;
    c += uColorC * exp(-d3 * d3 * 8.5) * 0.28;
    return c;
  }

  void main() {
    float t = uTime;
    // Vertical fluted-glass rib normal displacement
    float flutePhase = vUv.x * uFlutes * 6.2831853;
    float flute = sin(flutePhase);
    float fluteEdge = pow(abs(cos(flutePhase * 0.5)), 4.0);
    float disp = flute * 0.016;

    // Chromatic RGB dispersion across glass rib peaks
    vec2 uvR = vec2(vUv.x + disp * 1.18, vUv.y);
    vec2 uvG = vec2(vUv.x + disp, vUv.y);
    vec2 uvB = vec2(vUv.x + disp * 0.82, vUv.y);

    vec3 col = vec3(
      bloomField(uvR, t).r,
      bloomField(uvG, t).g,
      bloomField(uvB, t).b
    );

    // Subtle glass rib specular highlight & deep dark shadow valley
    col += vec3(0.035, 0.038, 0.046) * fluteEdge;
    col *= 0.92 + 0.12 * cos(flutePhase);

    // Atmospheric vignette framing center stage
    float vig = smoothstep(1.25, 0.22, length((vUv - vec2(0.5, 0.5)) * vec2(1.05, 1.0)));
    col *= mix(0.45, 1.0, vig);

    // Crisp procedural 35mm film grain dithering
    float grain = (hash(floor(vUv * uRes * 0.85) + fract(t * 7.3)) - 0.5) * 0.055;
    col = clamp(col + grain, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`

/**
 * Pryzm.design-inspired real-time WebGL GLSL Fluted-Glass Optical Stage.
 * Renders smoothly on a lightweight 0.38x resolution buffer with graceful CSS fluted fallback.
 */
export function PryzmOpticalStage({
  colorA = '#c9a45c',
  colorB = '#1e3a8a',
  colorC = '#2e7d6b',
  fluteCount = 34,
  preferCss = false,
  className = '',
}: PryzmOpticalStageProps) {
  const { reduced } = useMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [useCssFallback, setUseCssFallback] = useState(preferCss)

  useEffect(() => {
    setUseCssFallback(preferCss)
  }, [preferCss])

  useEffect(() => {
    if (useCssFallback || reduced || !canvasRef.current || typeof window === 'undefined') return
    const canvas = canvasRef.current
    let gl: WebGLRenderingContext | null = null
    try {
      gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'default' })
    } catch {
      gl = null
    }
    if (!gl) {
      setUseCssFallback(true)
      return
    }

    const compile = (type: number, src: string) => {
      const sh = gl!.createShader(type)
      if (!sh) return null
      gl!.shaderSource(sh, src)
      gl!.compileShader(sh)
      if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(sh)
        return null
      }
      return sh
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) {
      setUseCssFallback(true)
      return
    }
    const prog = gl.createProgram()
    if (!prog) {
      setUseCssFallback(true)
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setUseCssFallback(true)
      return
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uColorA = gl.getUniformLocation(prog, 'uColorA')
    const uColorB = gl.getUniformLocation(prog, 'uColorB')
    const uColorC = gl.getUniformLocation(prog, 'uColorC')
    const uFlutes = gl.getUniformLocation(prog, 'uFlutes')

    const cA = hexToRgbNorm(colorA)
    const cB = hexToRgbNorm(colorB)
    const cC = hexToRgbNorm(colorC)
    gl.uniform3f(uColorA, cA[0], cA[1], cA[2])
    gl.uniform3f(uColorB, cB[0], cB[1], cB[2])
    gl.uniform3f(uColorC, cC[0], cC[1], cC[2])
    gl.uniform1f(uFlutes, fluteCount)

    const resize = () => {
      const parent = canvas.parentElement
      const w = Math.max(240, Math.round((parent?.clientWidth || window.innerWidth) * 0.4))
      const h = Math.max(180, Math.round((parent?.clientHeight || window.innerHeight) * 0.4))
      canvas.width = w
      canvas.height = h
      gl?.viewport(0, 0, w, h)
      gl?.uniform2f(uRes, w, h)
    }
    resize()
    window.addEventListener('resize', resize)

    let rafId = 0
    const start = performance.now()
    const draw = (now: number) => {
      if (!gl) return
      rafId = window.requestAnimationFrame(draw)
      if (document.hidden) return
      gl.uniform1f(uTime, (now - start) / 1000)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    rafId = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      gl?.deleteBuffer(buf)
      gl?.deleteShader(vs)
      gl?.deleteShader(fs)
      gl?.deleteProgram(prog)
      const ext = gl?.getExtension('WEBGL_lose_context')
      ext?.loseContext()
    }
  }, [colorA, colorB, colorC, fluteCount, useCssFallback, reduced])

  const cssBgStyle = {
    '--pryzm-a': colorA,
    '--pryzm-b': colorB,
    '--pryzm-c': colorC,
  } as React.CSSProperties

  return (
    <div
      className={`pryzm-optical-stage ${useCssFallback || reduced ? 'is-css-fluted' : 'is-webgl-fluted'} ${className}`}
      style={cssBgStyle}
      aria-hidden="true"
    >
      {!useCssFallback && !reduced ? (
        <canvas ref={canvasRef} className="pryzm-gl-canvas" />
      ) : (
        <>
          <div className="pryzm-css-bloom" />
          <div className="pryzm-css-ribs" />
        </>
      )}
      <div className="pryzm-film-grain" />
    </div>
  )
}
