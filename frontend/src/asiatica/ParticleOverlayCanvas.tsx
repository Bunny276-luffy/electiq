import { useEffect, useRef } from 'react'
import type { CountryTechManifest } from '../data/asia48TechManifest'
import { useMotion } from '../context/MotionContext'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vRot: number
  alpha: number
  phase: number
  upward: boolean
  ribbonLen: number
  tumble: number
  vTumble: number
}

export interface MotifSpec {
  id: string
  drawKey: string
  pureColor: string
  morphColor?: string
  direction: 'down' | 'up' | 'drift_right' | 'diagonal'
  swayAmp: number
  swayFreq: number
  spinScale: number
  speedScale: number
  count: number
}

/**
 * 48 Authoritative Single-Species Ultra-Gentle Cultural Motifs
 * • Strictly ONE pure shape & ONE pure palette tone per country (ZERO mixed secondary sparks/dots!)
 * • Serene peaceful physics: 12–16 small delicate elements (7–11px), opacity 0.16–0.26, 40% slower drift
 */
export const PARTICLE_MOTIFS_48: Record<string, MotifSpec> = {
  IN: { id: 'lotus_petal', drawKey: 'lotus', pureColor: '#F2B8C8', direction: 'down', swayAmp: 0.34, swayFreq: 0.58, spinScale: 0.32, speedScale: 0.44, count: 14 },
  NP: { id: 'rhododendron_petal', drawKey: 'petal5', pureColor: '#D97B86', direction: 'diagonal', swayAmp: 0.4, swayFreq: 0.7, spinScale: 0.45, speedScale: 0.48, count: 14 },
  BT: { id: 'cypress_incense_wisp', drawKey: 'incense_smoke', pureColor: '#DDD4C4', direction: 'up', swayAmp: 0.5, swayFreq: 0.55, spinScale: 0.12, speedScale: 0.38, count: 12 },
  LK: { id: 'ceylon_tea_leaf', drawKey: 'tea_leaf', pureColor: '#88C49B', direction: 'down', swayAmp: 0.42, swayFreq: 0.68, spinScale: 0.48, speedScale: 0.44, count: 14 },
  MV: { id: 'lagoon_bubbles', drawKey: 'bubble', pureColor: '#9CEAE5', direction: 'up', swayAmp: 0.25, swayFreq: 0.65, spinScale: 0.0, speedScale: 0.42, count: 14 },
  BD: { id: 'kashful_plumes', drawKey: 'plume', pureColor: '#EDE6DA', direction: 'drift_right', swayAmp: 0.4, swayFreq: 0.62, spinScale: 0.18, speedScale: 0.48, count: 14 },
  PK: { id: 'chambeli_jasmine', drawKey: 'jasmine5', pureColor: '#F2EDE2', direction: 'down', swayAmp: 0.34, swayFreq: 0.65, spinScale: 0.55, speedScale: 0.42, count: 14 },
  AF: { id: 'lapis_girih_star', drawKey: 'girih8', pureColor: '#8FB2E8', direction: 'down', swayAmp: 0.26, swayFreq: 0.55, spinScale: 0.35, speedScale: 0.4, count: 13 },
  IR: { id: 'damask_rose_petal', drawKey: 'petal5', pureColor: '#D67C8F', direction: 'down', swayAmp: 0.35, swayFreq: 0.6, spinScale: 0.35, speedScale: 0.42, count: 13 },
  JP: { id: 'sakura_petal_morph', drawKey: 'sakura_maple', pureColor: '#F0B6C4', morphColor: '#C96A64', direction: 'down', swayAmp: 0.52, swayFreq: 0.72, spinScale: 0.5, speedScale: 0.44, count: 16 },
  CN: { id: 'peach_blossom', drawKey: 'petal5', pureColor: '#EABEC8', direction: 'drift_right', swayAmp: 0.38, swayFreq: 0.62, spinScale: 0.38, speedScale: 0.42, count: 14 },
  KR: { id: 'ginkgo_fan_leaf', drawKey: 'ginkgo', pureColor: '#DFC478', direction: 'down', swayAmp: 0.48, swayFreq: 0.68, spinScale: 0.46, speedScale: 0.44, count: 14 },
  KP: { id: 'mokran_magnolia', drawKey: 'petal6', pureColor: '#E6ECF5', direction: 'down', swayAmp: 0.28, swayFreq: 0.5, spinScale: 0.28, speedScale: 0.38, count: 12 },
  MN: { id: 'steppe_snowflakes', drawKey: 'snowflake', pureColor: '#E4F1FC', direction: 'drift_right', swayAmp: 0.44, swayFreq: 0.78, spinScale: 0.38, speedScale: 0.52, count: 16 },
  ID: { id: 'melati_blossom', drawKey: 'jasmine5', pureColor: '#F2EFE6', direction: 'down', swayAmp: 0.34, swayFreq: 0.62, spinScale: 0.38, speedScale: 0.42, count: 14 },
  TH: { id: 'floating_lanterns', drawKey: 'sky_lantern', pureColor: '#F2CA82', direction: 'up', swayAmp: 0.28, swayFreq: 0.45, spinScale: 0.04, speedScale: 0.34, count: 12 },
  VN: { id: 'silk_lanterns', drawKey: 'silk_lantern', pureColor: '#EBB87A', direction: 'up', swayAmp: 0.3, swayFreq: 0.48, spinScale: 0.05, speedScale: 0.36, count: 12 },
  MY: { id: 'hibiscus_petal', drawKey: 'petal5', pureColor: '#DF7A8E', direction: 'down', swayAmp: 0.38, swayFreq: 0.62, spinScale: 0.36, speedScale: 0.42, count: 14 },
  SG: { id: 'vanda_orchid', drawKey: 'petal5', pureColor: '#CBA8E6', direction: 'down', swayAmp: 0.28, swayFreq: 0.55, spinScale: 0.32, speedScale: 0.4, count: 13 },
  PH: { id: 'capiz_shell', drawKey: 'tessera', pureColor: '#E2F0F7', direction: 'down', swayAmp: 0.34, swayFreq: 0.58, spinScale: 0.42, speedScale: 0.42, count: 13 },
  KH: { id: 'rumduol_blossom', drawKey: 'rumduol', pureColor: '#EED69A', direction: 'diagonal', swayAmp: 0.42, swayFreq: 0.65, spinScale: 0.55, speedScale: 0.46, count: 14 },
  MM: { id: 'shwe_gold_leaf', drawKey: 'tessera', pureColor: '#EED082', direction: 'up', swayAmp: 0.42, swayFreq: 0.6, spinScale: 0.48, speedScale: 0.36, count: 13 },
  LA: { id: 'dok_champa_flower', drawKey: 'petal5', pureColor: '#F2EFE6', direction: 'down', swayAmp: 0.3, swayFreq: 0.52, spinScale: 0.32, speedScale: 0.38, count: 13 },
  BN: { id: 'simpur_petal', drawKey: 'petal5', pureColor: '#EED078', direction: 'down', swayAmp: 0.3, swayFreq: 0.58, spinScale: 0.35, speedScale: 0.4, count: 13 },
  TL: { id: 'tais_shuttle_motif', drawKey: 'shebeke_prism', pureColor: '#DF9B78', direction: 'down', swayAmp: 0.22, swayFreq: 0.55, spinScale: 0.3, speedScale: 0.42, count: 12 },
  KZ: { id: 'steppe_tulip_cup', drawKey: 'tulip', pureColor: '#E48A78', direction: 'drift_right', swayAmp: 0.44, swayFreq: 0.68, spinScale: 0.28, speedScale: 0.48, count: 14 },
  UZ: { id: 'girih_tile_star', drawKey: 'girih8', pureColor: '#66D0C4', direction: 'down', swayAmp: 0.24, swayFreq: 0.5, spinScale: 0.34, speedScale: 0.4, count: 14 },
  TM: { id: 'tekke_gul_star', drawKey: 'girih8', pureColor: '#D67862', direction: 'down', swayAmp: 0.28, swayFreq: 0.55, spinScale: 0.32, speedScale: 0.42, count: 13 },
  KG: { id: 'alpine_snowflake', drawKey: 'snowflake', pureColor: '#E6F2FA', direction: 'down', swayAmp: 0.42, swayFreq: 0.72, spinScale: 0.36, speedScale: 0.46, count: 16 },
  TJ: { id: 'apricot_blossom', drawKey: 'petal5', pureColor: '#EEBCC8', direction: 'diagonal', swayAmp: 0.38, swayFreq: 0.65, spinScale: 0.42, speedScale: 0.44, count: 14 },
  TR: { id: 'ottoman_tulip', drawKey: 'tulip', pureColor: '#D67282', direction: 'down', swayAmp: 0.34, swayFreq: 0.58, spinScale: 0.28, speedScale: 0.42, count: 13 },
  SA: { id: 'golden_sand_drift', drawKey: 'sand_ribbon', pureColor: '#E5CA90', direction: 'drift_right', swayAmp: 0.22, swayFreq: 0.72, spinScale: 0.04, speedScale: 0.62, count: 15 },
  AE: { id: 'star_lattice_glint', drawKey: 'girih8', pureColor: '#EEDCA8', direction: 'down', swayAmp: 0.22, swayFreq: 0.52, spinScale: 0.28, speedScale: 0.4, count: 13 },
  QA: { id: 'desert_rose_nacre', drawKey: 'desert_rose', pureColor: '#DFC7AE', direction: 'drift_right', swayAmp: 0.24, swayFreq: 0.62, spinScale: 0.22, speedScale: 0.5, count: 14 },
  OM: { id: 'frankincense_smoke', drawKey: 'incense_smoke', pureColor: '#DFD4C4', direction: 'up', swayAmp: 0.55, swayFreq: 0.5, spinScale: 0.1, speedScale: 0.36, count: 12 },
  KW: { id: 'gulf_pearl_disc', drawKey: 'bubble', pureColor: '#8AD4DE', direction: 'down', swayAmp: 0.26, swayFreq: 0.58, spinScale: 0.0, speedScale: 0.4, count: 13 },
  BH: { id: 'nacre_pearl_orb', drawKey: 'bubble', pureColor: '#D8EBF0', direction: 'up', swayAmp: 0.25, swayFreq: 0.52, spinScale: 0.0, speedScale: 0.38, count: 13 },
  JO: { id: 'rose_sand_drift', drawKey: 'sand_ribbon', pureColor: '#E4B2A0', direction: 'drift_right', swayAmp: 0.24, swayFreq: 0.65, spinScale: 0.04, speedScale: 0.54, count: 14 },
  LB: { id: 'cedar_needles', drawKey: 'cedar_needle', pureColor: '#76A486', direction: 'down', swayAmp: 0.42, swayFreq: 0.65, spinScale: 0.42, speedScale: 0.44, count: 14 },
  SY: { id: 'damascene_jasmine', drawKey: 'jasmine8', pureColor: '#F2EFE6', direction: 'down', swayAmp: 0.3, swayFreq: 0.58, spinScale: 0.45, speedScale: 0.42, count: 13 },
  IQ: { id: 'tigris_palm_star', drawKey: 'girih8', pureColor: '#DEC492', direction: 'up', swayAmp: 0.24, swayFreq: 0.52, spinScale: 0.28, speedScale: 0.4, count: 13 },
  YE: { id: 'dragonblood_drop', drawKey: 'dragon_drop', pureColor: '#CE7868', direction: 'down', swayAmp: 0.25, swayFreq: 0.55, spinScale: 0.22, speedScale: 0.42, count: 13 },
  PS: { id: 'olive_leaves', drawKey: 'olive_leaf', pureColor: '#7B986C', direction: 'down', swayAmp: 0.42, swayFreq: 0.64, spinScale: 0.45, speedScale: 0.42, count: 14 },
  IL: { id: 'almond_blossom', drawKey: 'petal5', pureColor: '#DEC8A2', direction: 'down', swayAmp: 0.34, swayFreq: 0.58, spinScale: 0.36, speedScale: 0.42, count: 13 },
  CY: { id: 'roman_tesserae', drawKey: 'tessera', pureColor: '#7EC4C0', direction: 'drift_right', swayAmp: 0.28, swayFreq: 0.58, spinScale: 0.42, speedScale: 0.46, count: 13 },
  GE: { id: 'saperavi_grape_leaf', drawKey: 'grape_leaf', pureColor: '#B86A7C', direction: 'down', swayAmp: 0.38, swayFreq: 0.6, spinScale: 0.38, speedScale: 0.42, count: 13 },
  AM: { id: 'apricot_blossom_am', drawKey: 'petal5', pureColor: '#E4A89A', direction: 'down', swayAmp: 0.32, swayFreq: 0.58, spinScale: 0.35, speedScale: 0.42, count: 13 },
  AZ: { id: 'shebeke_prism_pure', drawKey: 'shebeke_prism', pureColor: '#6DC8D4', direction: 'up', swayAmp: 0.3, swayFreq: 0.58, spinScale: 0.34, speedScale: 0.42, count: 14 },
}

function drawStarPoly(ctx: CanvasRenderingContext2D, points: number, outerR: number, innerR: number) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = (i * Math.PI) / points - Math.PI / 2
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  ctx.closePath()
}

function drawSnowflake(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(0.85, r * 0.13)
  ctx.lineCap = 'round'
  for (let b = 0; b < 6; b++) {
    ctx.save()
    ctx.rotate((b * Math.PI) / 3)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -r)
    ctx.moveTo(0, -r * 0.56)
    ctx.lineTo(-r * 0.26, -r * 0.74)
    ctx.moveTo(0, -r * 0.56)
    ctx.lineTo(r * 0.26, -r * 0.74)
    ctx.stroke()
    ctx.restore()
  }
}

function drawVNotchSakura(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color
  for (let p = 0; p < 5; p++) {
    ctx.save()
    ctx.rotate((p * Math.PI * 2) / 5)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-r * 0.52, -r * 0.34, -r * 0.45, -r * 0.96, -r * 0.14, -r * 0.92)
    ctx.lineTo(0, -r * 0.72)
    ctx.lineTo(r * 0.14, -r * 0.92)
    ctx.bezierCurveTo(r * 0.45, -r * 0.96, r * 0.52, -r * 0.34, 0, 0)
    ctx.fill()
    ctx.restore()
  }
}

function drawMapleLeaf(ctx: CanvasRenderingContext2D, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, r * 0.62)
  ctx.lineTo(0, r * 0.18)
  ctx.lineTo(-r * 0.5, r * 0.3)
  ctx.lineTo(-r * 0.4, r * 0.05)
  ctx.lineTo(-r * 0.92, -r * 0.16)
  ctx.lineTo(-r * 0.54, -r * 0.3)
  ctx.lineTo(-r * 0.62, -r * 0.55)
  ctx.lineTo(-r * 0.24, -r * 0.46)
  ctx.lineTo(0, -r)
  ctx.lineTo(r * 0.24, -r * 0.46)
  ctx.lineTo(r * 0.62, -r * 0.55)
  ctx.lineTo(r * 0.54, -r * 0.3)
  ctx.lineTo(r * 0.92, -r * 0.16)
  ctx.lineTo(r * 0.4, r * 0.05)
  ctx.lineTo(r * 0.5, r * 0.3)
  ctx.lineTo(0, r * 0.18)
  ctx.closePath()
  ctx.fill()
}

function drawSingleSpecies(
  ctx: CanvasRenderingContext2D,
  drawKey: string,
  pt: Particle,
  color: string,
  sp: number,
  t: number
) {
  const r = pt.size
  switch (drawKey) {
    case 'lotus': {
      ctx.fillStyle = color
      for (let i = -2; i <= 2; i++) {
        ctx.save()
        ctx.rotate(i * 0.46)
        ctx.beginPath()
        ctx.moveTo(0, r * 0.22)
        ctx.quadraticCurveTo(-r * 0.38, -r * 0.32, 0, -r * (0.98 - Math.abs(i) * 0.12))
        ctx.quadraticCurveTo(r * 0.38, -r * 0.32, 0, r * 0.22)
        ctx.fill()
        ctx.restore()
      }
      break
    }
    case 'snowflake':
      drawSnowflake(ctx, r, color)
      break
    case 'shebeke_prism':
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, -r)
      ctx.lineTo(r * 0.6, -r * 0.15)
      ctx.lineTo(0, r)
      ctx.lineTo(-r * 0.6, -r * 0.15)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = color
      ctx.lineWidth = 0.85
      ctx.stroke()
      break
    case 'sakura_maple':
      if (sp > 0.48) drawMapleLeaf(ctx, r * 1.02, color)
      else drawVNotchSakura(ctx, r, color)
      break
    case 'ginkgo':
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, r * 0.68)
      ctx.lineTo(0, r * 0.2)
      ctx.quadraticCurveTo(-r * 0.82, -r * 0.12, -r * 0.88, -r * 0.56)
      ctx.quadraticCurveTo(-r * 0.4, -r * 0.82, -r * 0.08, -r * 0.58)
      ctx.lineTo(0, -r * 0.36)
      ctx.lineTo(r * 0.08, -r * 0.58)
      ctx.quadraticCurveTo(r * 0.4, -r * 0.82, r * 0.88, -r * 0.56)
      ctx.quadraticCurveTo(r * 0.82, -r * 0.12, 0, r * 0.2)
      ctx.fill()
      break
    case 'sky_lantern':
    case 'silk_lantern':
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(-r * 0.56, -r * 0.85)
      ctx.lineTo(r * 0.56, -r * 0.85)
      ctx.quadraticCurveTo(r * 0.72, r * 0.15, r * 0.38, r * 0.74)
      ctx.lineTo(-r * 0.38, r * 0.74)
      ctx.quadraticCurveTo(-r * 0.72, r * 0.15, -r * 0.56, -r * 0.85)
      ctx.closePath()
      ctx.fill()
      break
    case 'sand_ribbon': {
      ctx.strokeStyle = color
      ctx.lineWidth = 1.0
      ctx.lineCap = 'round'
      const len = pt.ribbonLen * 1.4
      ctx.beginPath()
      ctx.moveTo(-len * 0.5, Math.sin(t * 1.2 + pt.phase) * r * 0.25)
      ctx.quadraticCurveTo(0, -r * 0.5, len * 0.5, Math.cos(t * 1.2 + pt.phase) * r * 0.25)
      ctx.stroke()
      break
    }
    case 'desert_rose':
      ctx.fillStyle = color
      for (let k = 0; k < 3; k++) {
        ctx.save()
        ctx.rotate((k * Math.PI) / 3)
        ctx.beginPath()
        ctx.moveTo(-r * 0.8, 0)
        ctx.quadraticCurveTo(0, -r * 0.3, r * 0.8, 0)
        ctx.quadraticCurveTo(0, r * 0.3, -r * 0.8, 0)
        ctx.fill()
        ctx.restore()
      }
      break
    case 'incense_smoke':
      ctx.strokeStyle = color
      ctx.lineWidth = 1.0
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(0, r)
      ctx.bezierCurveTo(-r * 0.7, r * 0.35 + Math.sin(t + pt.phase) * r * 0.2, r * 0.7, -r * 0.35, 0, -r * 1.1)
      ctx.stroke()
      break
    case 'rumduol':
      ctx.fillStyle = color
      for (let p = 0; p < 3; p++) {
        ctx.save()
        ctx.rotate((p * Math.PI * 2) / 3)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(-r * 0.52, -r * 0.38, -r * 0.28, -r, r * 0.22, -r * 0.9)
        ctx.bezierCurveTo(r * 0.45, -r * 0.62, r * 0.32, -r * 0.18, 0, 0)
        ctx.fill()
        ctx.restore()
      }
      break
    case 'cedar_needle':
      ctx.strokeStyle = color
      ctx.lineWidth = 0.95
      ctx.lineCap = 'round'
      for (let n = -2; n <= 2; n++) {
        ctx.beginPath()
        ctx.moveTo(0, r * 0.45)
        ctx.lineTo(n * r * 0.3, -r * (0.92 - Math.abs(n) * 0.1))
        ctx.stroke()
      }
      break
    case 'olive_leaf':
      ctx.scale(Math.max(0.24, Math.abs(Math.cos(pt.tumble))), 1)
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, -r)
      ctx.quadraticCurveTo(r * 0.42, 0, 0, r)
      ctx.quadraticCurveTo(-r * 0.42, 0, 0, -r)
      ctx.fill()
      break
    case 'bubble':
      ctx.strokeStyle = color
      ctx.lineWidth = 0.95
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2)
      ctx.stroke()
      break
    case 'jasmine5':
    case 'jasmine8': {
      const n = drawKey === 'jasmine8' ? 8 : 5
      ctx.fillStyle = color
      for (let p = 0; p < n; p++) {
        ctx.save()
        ctx.rotate((p * Math.PI * 2) / n)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(-r * 0.22, -r * 0.52, 0, -r * 0.96)
        ctx.quadraticCurveTo(r * 0.22, -r * 0.52, 0, 0)
        ctx.fill()
        ctx.restore()
      }
      break
    }
    case 'girih8':
      drawStarPoly(ctx, 8, r * 0.92, r * 0.44)
      ctx.fillStyle = color
      ctx.fill()
      break
    case 'tulip':
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, r * 0.62)
      ctx.bezierCurveTo(-r * 0.62, r * 0.44, -r * 0.66, -r * 0.42, -r * 0.38, -r * 0.9)
      ctx.lineTo(-r * 0.14, -r * 0.42)
      ctx.lineTo(0, -r * 0.98)
      ctx.lineTo(r * 0.14, -r * 0.42)
      ctx.lineTo(r * 0.38, -r * 0.9)
      ctx.bezierCurveTo(r * 0.66, -r * 0.42, r * 0.62, r * 0.44, 0, r * 0.62)
      ctx.fill()
      break
    case 'tea_leaf':
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, -r)
      ctx.bezierCurveTo(r * 0.55, -r * 0.48, r * 0.48, r * 0.45, 0, r * 0.95)
      ctx.bezierCurveTo(-r * 0.48, r * 0.45, -r * 0.55, -r * 0.48, 0, -r)
      ctx.fill()
      break
    case 'plume':
      ctx.strokeStyle = color
      ctx.lineWidth = 0.9
      ctx.beginPath()
      ctx.moveTo(-r, 0)
      ctx.lineTo(r, 0)
      for (let b = -3; b <= 3; b++) {
        const bx = b * r * 0.25
        ctx.moveTo(bx, 0)
        ctx.lineTo(bx - r * 0.2, -r * 0.38)
        ctx.moveTo(bx, 0)
        ctx.lineTo(bx - r * 0.2, r * 0.38)
      }
      ctx.stroke()
      break
    case 'tessera':
      ctx.scale(Math.max(0.28, Math.abs(Math.cos(pt.tumble))), 1)
      ctx.fillStyle = color
      ctx.fillRect(-r * 0.55, -r * 0.55, r * 1.1, r * 1.1)
      break
    case 'grape_leaf':
      ctx.fillStyle = color
      ctx.beginPath()
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2
        const rad = i % 2 === 0 ? r * 0.95 : r * 0.46
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad)
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
      }
      ctx.closePath()
      ctx.fill()
      break
    case 'dragon_drop':
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.95)
      ctx.bezierCurveTo(r * 0.58, r * 0.08, r * 0.52, r * 0.78, 0, r * 0.78)
      ctx.bezierCurveTo(-r * 0.52, r * 0.78, -r * 0.58, r * 0.08, 0, -r * 0.95)
      ctx.fill()
      break
    case 'petal6':
    case 'petal5':
    default: {
      const n = drawKey === 'petal6' ? 6 : 5
      ctx.fillStyle = color
      for (let p = 0; p < n; p++) {
        ctx.save()
        ctx.rotate((p * Math.PI * 2) / n)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(-r * 0.42, -r * 0.35, -r * 0.48, -r * 0.92, 0, -r * 0.9)
        ctx.bezierCurveTo(r * 0.48, -r * 0.92, r * 0.42, -r * 0.35, 0, 0)
        ctx.fill()
        ctx.restore()
      }
      break
    }
  }
}

export interface ParticleOverlayCanvasProps {
  manifest: CountryTechManifest
  scrollProgress?: number
  className?: string
}

/**
 * Ultra-Gentle Single-Species Ambient Cultural Motif Engine
 * • Strictly ONE shape + ONE pure color per country (ZERO mixed secondary sparks/dots!)
 * • Serene peaceful feel: 12–16 small delicate elements (7–11px), opacity 0.16–0.26, 40% slower drift
 */
export function ParticleOverlayCanvas({
  manifest,
  scrollProgress = 0,
  className = '',
}: ParticleOverlayCanvasProps) {
  const { reduced } = useMotion()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const scrollRef = useRef(scrollProgress)
  scrollRef.current = scrollProgress

  const motifSpec = PARTICLE_MOTIFS_48[manifest.iso2] ?? PARTICLE_MOTIFS_48.IN

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reduced) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)

    const onResize = () => {
      if (!canvas) return
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize, { passive: true })

    const count = Math.min(16, Math.max(12, motifSpec.count))
    const dir = motifSpec.direction

    const particles: Particle[] = Array.from({ length: count }, () => {
      const upward = dir === 'up'
      const spd = motifSpec.speedScale
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: dir === 'drift_right'
          ? (0.48 + Math.random() * 0.42) * spd
          : dir === 'diagonal'
            ? (0.28 + Math.random() * 0.3) * spd
            : (Math.random() - 0.5) * 0.18 * spd,
        vy: upward
          ? -(0.24 + Math.random() * 0.28) * spd
          : (0.22 + Math.random() * 0.28) * spd,
        size: 4.0 + Math.random() * 2.2, // ~8px–12px full span (delicate & calm!)
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.014 * motifSpec.spinScale,
        alpha: 0.16 + Math.random() * 0.1, // strictly 0.16–0.26!
        phase: Math.random() * Math.PI * 2,
        upward,
        ribbonLen: 12 + Math.random() * 14,
        tumble: Math.random() * Math.PI * 2,
        vTumble: 0.008 + Math.random() * 0.012,
      }
    })

    let rafId = 0
    let t = 0

    const tick = () => {
      t += 0.012
      ctx.clearRect(0, 0, w, h)
      const sp = scrollRef.current
      const color =
        motifSpec.morphColor && sp > 0.48 ? motifSpec.morphColor : motifSpec.pureColor

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i]
        pt.x += pt.vx + Math.sin(t * motifSpec.swayFreq + pt.phase) * motifSpec.swayAmp
        pt.y += pt.upward ? -Math.abs(pt.vy) : Math.abs(pt.vy)
        pt.rot += pt.vRot
        pt.tumble += pt.vTumble

        if (pt.y > h + 20) { pt.y = -18; pt.x = Math.random() * w }
        if (pt.y < -20) { pt.y = h + 18; pt.x = Math.random() * w }
        if (pt.x > w + 20) pt.x = -18
        if (pt.x < -20) pt.x = w + 18

        ctx.save()
        ctx.translate(pt.x, pt.y)
        ctx.rotate(pt.rot)
        ctx.globalAlpha = pt.alpha
        drawSingleSpecies(ctx, motifSpec.drawKey, pt, color, sp, t)
        ctx.restore()
      }

      ctx.globalAlpha = 1
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      ctx.clearRect(0, 0, w, h)
    }
  }, [manifest, motifSpec, reduced])

  if (reduced) return null

  return (
    <canvas
      ref={canvasRef}
      className={`asiatica-particle-canvas ${className}`.trim()}
      data-particle-preset={manifest.particleShaderPreset}
      data-particle-motif-id={motifSpec.id}
      data-particle-draw-key={motifSpec.drawKey}
      data-particle-single-color={motifSpec.pureColor}
      data-particle-species="single"
      data-particle-count={motifSpec.count}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 4,
      }}
    />
  )
}
