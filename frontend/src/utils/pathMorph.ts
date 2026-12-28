/**
 * Pure TypeScript SVG path resampling & authentic native-script direction helpers.
 * Zero external animation/morph plugins (no GSAP MorphSVG / SplitText).
 */

export type ScriptDirection = 'ltr' | 'rtl' | 'vertical'

const RTL_ISO2 = new Set([
  'AE', 'AF', 'BH', 'IQ', 'IR', 'JO', 'KW', 'LB', 'OM', 'PS', 'QA', 'SA', 'SY', 'YE',
])

const VERTICAL_EAST_ASIA_ISO2 = new Set(['JP', 'CN'])

const RTL_SCRIPT_RE = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/
const CJK_VERTICAL_RE = /[\u3040-\u30FF\u4E00-\u9FFF]/

/**
 * Classifies a country's native name writing direction so kinetic headlines
 * reveal authentically: Arabic/Persian/Hebrew/Urdu RTL, Japanese/Chinese vertical
 * tategaki, and Devanagari/Hangul/Thai/Cyrillic/Latin LTR.
 */
export function classifyScriptDirection(iso2: string, nativeName: string): ScriptDirection {
  const code = iso2.toUpperCase()
  if (VERTICAL_EAST_ASIA_ISO2.has(code)) return 'vertical'
  if (RTL_ISO2.has(code) || RTL_SCRIPT_RE.test(nativeName)) return 'rtl'
  if (code === 'IL') return 'rtl'
  // Check CJK only if explicitly vertical East Asia (Korean Hangul reads horizontally LTR today)
  if (CJK_VERTICAL_RE.test(nativeName) && code !== 'KR' && code !== 'KP' && code !== 'SG') {
    return 'vertical'
  }
  return 'ltr'
}

/**
 * Equidistant linear polygon resampling for smooth pure-TS SVG path interpolation
 * (e.g., lifting off a country outline into a cartographic plate).
 */
export function resamplePolygonPoints(
  points: ReadonlyArray<readonly [number, number]>,
  sampleCount: number
): Array<[number, number]> {
  if (points.length === 0 || sampleCount <= 0) return []
  if (points.length === 1) {
    return Array.from({ length: sampleCount }, () => [points[0][0], points[0][1]])
  }

  const closed: Array<readonly [number, number]> =
    points[0][0] === points[points.length - 1][0] && points[0][1] === points[points.length - 1][1]
      ? [...points]
      : [...points, points[0]]

  const cum: number[] = [0]
  for (let i = 1; i < closed.length; i++) {
    const dx = closed[i][0] - closed[i - 1][0]
    const dy = closed[i][1] - closed[i - 1][1]
    cum.push(cum[i - 1] + Math.hypot(dx, dy))
  }

  const totalLen = cum[cum.length - 1]
  if (totalLen === 0) {
    return Array.from({ length: sampleCount }, () => [closed[0][0], closed[0][1]])
  }

  const out: Array<[number, number]> = []
  let seg = 1
  for (let k = 0; k < sampleCount; k++) {
    const target = (k / sampleCount) * totalLen
    while (seg < cum.length - 1 && cum[seg] < target) seg++
    const prevD = cum[seg - 1]
    const span = Math.max(1e-9, cum[seg] - prevD)
    const t = Math.max(0, Math.min(1, (target - prevD) / span))
    out.push([
      closed[seg - 1][0] + (closed[seg][0] - closed[seg - 1][0]) * t,
      closed[seg - 1][1] + (closed[seg][1] - closed[seg - 1][1]) * t,
    ])
  }
  return out
}

export function interpolatePolygons(
  fromPts: ReadonlyArray<readonly [number, number]>,
  toPts: ReadonlyArray<readonly [number, number]>,
  t: number
): string {
  const n = Math.min(fromPts.length, toPts.length)
  if (n === 0) return ''
  const clamped = Math.max(0, Math.min(1, t))
  const parts: string[] = []
  for (let i = 0; i < n; i++) {
    const x = fromPts[i][0] + (toPts[i][0] - fromPts[i][0]) * clamped
    const y = fromPts[i][1] + (toPts[i][1] - fromPts[i][1]) * clamped
    parts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return parts.join('') + 'Z'
}
