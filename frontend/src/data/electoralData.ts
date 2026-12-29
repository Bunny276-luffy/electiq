import rawDataset from './asia_electoral_commissions.json'
import type {
  AsiaDataset,
  CountryRecord,
  EmbModel,
  Subregion,
  ThemeMode,
  ThemePalette,
} from '../types/electiq'

export const ASIA_DATASET = rawDataset as unknown as AsiaDataset

export const ALL_COUNTRIES: CountryRecord[] = [...ASIA_DATASET.countries].sort((a, b) =>
  a.name.localeCompare(b.name)
)

export const SUBREGIONS: Subregion[] = [
  'South Asia',
  'East Asia',
  'Southeast Asia',
  'Central Asia',
  'West Asia',
]

export const EMB_MODELS: EmbModel[] = [
  'Independent Commission',
  'Governmental / Ministry',
  'Mixed Supervisory',
  'Consultative / Municipal Framework',
]

export const EMB_MODEL_SHORT: Record<EmbModel, string> = {
  'Independent Commission': 'Independent Commission',
  'Governmental / Ministry': 'Governmental / Ministry',
  'Mixed Supervisory': 'Mixed Supervisory',
  'Consultative / Municipal Framework': 'Consultative / Municipal / Indirect',
}

export const EMB_MODEL_DESCRIPTIONS: Record<EmbModel, string> = {
  'Independent Commission':
    'Autonomous constitutional or statutory bodies separated from executive ministries to run impartial polling, rolls, and counting.',
  'Governmental / Ministry':
    'Elections administered directly by a central ministry (e.g., Interior or Internal Affairs) or a state-guided legislative committee.',
  'Mixed Supervisory':
    'Dual architecture splitting logistics inside a ministry while a judicial or independent supervisory body audits rules and candidates.',
  'Consultative / Municipal Framework':
    'Appointed consultative councils, transitional declarations, suspended legislatures, or frameworks holding municipal-only elections.',
}

export function getCountryByIso2(iso2: string | undefined): CountryRecord | undefined {
  if (!iso2) return undefined
  const upper = iso2.trim().toUpperCase()
  return ALL_COUNTRIES.find((c) => c.iso2 === upper)
}

export function getGovernanceCounts(): Record<EmbModel, number> {
  const counts: Record<EmbModel, number> = {
    'Independent Commission': 0,
    'Governmental / Ministry': 0,
    'Mixed Supervisory': 0,
    'Consultative / Municipal Framework': 0,
  }
  for (const c of ALL_COUNTRIES) {
    counts[c.emb.emb_model] = (counts[c.emb.emb_model] ?? 0) + 1
  }
  return counts
}

export function getSubregionCounts(): Record<Subregion, number> {
  const counts: Record<Subregion, number> = {
    'South Asia': 0,
    'East Asia': 0,
    'Southeast Asia': 0,
    'Central Asia': 0,
    'West Asia': 0,
  }
  for (const c of ALL_COUNTRIES) {
    counts[c.subregion] = (counts[c.subregion] ?? 0) + 1
  }
  return counts
}

export function getPalette(country: CountryRecord, mode: ThemeMode): ThemePalette {
  return mode === 'dark' ? country.theme.dark : country.theme.light
}

export function formatFoundedYear(year: CountryRecord['emb']['founded_year']): string {
  if (typeof year === 'number') return String(year)
  if (year === 'not_applicable') return 'Not applicable'
  return 'Not documented'
}

export function formatVotingAge(country: CountryRecord): string {
  const va = country.legislature.voting_age
  if (typeof va === 'number') {
    return country.iso2 === 'ID' ? '17 (or married)' : `${va} years`
  }
  if (va === 'not_applicable') {
    return country.iso2 === 'SA' ? 'N/A national (18+ municipal)' : 'Not applicable'
  }
  return 'Not verified'
}

export function formatCompulsory(val: CountryRecord['legislature']['compulsory_voting']): string {
  if (val === true) return 'Compulsory'
  if (val === false) return 'Voluntary'
  return 'Not applicable'
}

export function formatPrimarySeats(country: CountryRecord): string {
  if (country.iso2 === 'CN') return '2,977 elected/active seats (3,000 statutory cap)'
  const { elected_seats, ipu_raw_seats, structure } = country.legislature
  if (structure === 'not_applicable') return 'Dissolved / Inactive'
  if (elected_seats === null && ipu_raw_seats === null) return 'Not available'
  if (elected_seats !== null && ipu_raw_seats !== null && elected_seats !== ipu_raw_seats) {
    return `${elected_seats} elected (${ipu_raw_seats} statutory)`
  }
  return `${elected_seats ?? ipu_raw_seats} seats`
}

export function formatTermYears(years: number | null): string {
  if (years === null) return 'Not specified'
  return `${years} years`
}

export function getSystemArchetype(country: CountryRecord):
  | 'fptp'
  | 'proportional'
  | 'parallel'
  | 'grc'
  | 'indirect'
  | 'consultative'
  | 'single_candidate'
  | 'transitional'
  | 'two_round'
  | 'sntv'
  | 'not_applicable' {
  const t = country.legislature.electoral_system_type.toLowerCase()
  if (t.includes('consultative')) return 'consultative'
  if (t.includes('indirect')) return 'indirect'
  if (t.includes('single-candidate')) return 'single_candidate'
  if (t.includes('transitional')) return 'transitional'
  if (t === 'not applicable') return 'not_applicable'
  if (t.includes('grc')) return 'grc'
  if (t.includes('parallel') || t.includes('semi-mixed') || t.includes('mixed-member')) return 'parallel'
  if (t.includes('proportional') || t.includes('sainte-lag')) return 'proportional'
  if (t.includes('two-round')) return 'two_round'
  if (t.includes('sntv') || t.includes('single non-transferable')) return 'sntv'
  return 'fptp'
}

export function getAdjacentCountries(iso2: string): {
  prev: CountryRecord
  next: CountryRecord
} {
  const idx = ALL_COUNTRIES.findIndex((c) => c.iso2 === iso2.toUpperCase())
  const safe = idx >= 0 ? idx : 0
  return {
    prev: ALL_COUNTRIES[(safe - 1 + ALL_COUNTRIES.length) % ALL_COUNTRIES.length],
    next: ALL_COUNTRIES[(safe + 1) % ALL_COUNTRIES.length],
  }
}

export function hexLuminance(hex: string): number {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

export function wcagContrast(hexA: string, hexB: string): number {
  const la = hexLuminance(hexA)
  const lb = hexLuminance(hexB)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2))
}

const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatVerifiedDate(isoTimestamp?: string): string {
  const raw = isoTimestamp ?? ASIA_DATASET.generated_at
  const match = raw.match(/^(\d{4})-(\d{2})/)
  if (!match) return 'Verified Dec 2026'
  const year = match[1]
  const monthIdx = Math.max(0, Math.min(11, parseInt(match[2], 10) - 1))
  return `Verified ${MONTH_ABBR[monthIdx]} ${year}`
}

export function getLatestIpuSnapshotDate(country: CountryRecord): string | null {
  const dates = country.legislature.chambers
    .map((ch) => ch.statutory_seats_as_of)
    .filter((d): d is string => Boolean(d))
  if (dates.length === 0) return null
  return dates.sort().reverse()[0]
}

/**
 * Cleanly deduplicates administrative division strings across all 48 Asian countries.
 * Eliminates repeats like "47 Prefectures (Prefectures)" or "20 Dzongkhags (Districts) (Dzongkhags (Districts))".
 */
export function getCleanAdminPair(country: CountryRecord): { headline: string; detail: string } {
  const raw = country.admin_divisions_count.trim()
  const type = country.admin_divisions_type.trim()
  const parenMatch = raw.match(/^(.*?)\s*\(([^)]+)\)\s*$/)
  const headline = (parenMatch ? parenMatch[1] : raw).trim()
  const inner = parenMatch ? parenMatch[2].trim() : ''

  const headlineWords = new Set(
    headline
      .toLowerCase()
      .replace(/[()&,.:/-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4)
  )

  const stripDuplicateWords = (candidate: string): string => {
    const clean = candidate.trim()
    if (!clean) return ''
    if (clean.toLowerCase() === headline.toLowerCase()) return ''
    if (headline.toLowerCase().includes(clean.toLowerCase())) return ''
    // If candidate is like "Regions (Emirates)" and headline already has "Regions", keep just "Emirates"
    const nested = clean.match(/^([^(]+)\(([^)]+)\)$/)
    if (nested) {
      const outer = nested[1].trim()
      const nestedInner = nested[2].trim()
      if (headlineWords.has(outer.toLowerCase())) {
        return headlineWords.has(nestedInner.toLowerCase()) ? '' : nestedInner
      }
    }
    const candWords = clean
      .toLowerCase()
      .replace(/[()&,.:/-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4)
    if (candWords.length > 0 && candWords.every((w) => headlineWords.has(w))) return ''
    if (candWords.length > 1 && candWords.some((w) => headlineWords.has(w))) {
      // Suppress noisy overlapping phrases like "Provinces & Districts" when headline already says "Provinces (25 Districts)"
      return ''
    }
    return clean
  }

  const cleanInner = stripDuplicateWords(inner)
  if (cleanInner) return { headline, detail: cleanInner }

  const cleanType = stripDuplicateWords(type)
  if (cleanType) return { headline, detail: cleanType }

  return { headline, detail: 'First-level administrative units' }
}

export function formatCleanAdminSentence(country: CountryRecord): string {
  const { headline, detail } = getCleanAdminPair(country)
  if (detail === 'First-level administrative units') return headline
  return `${headline} (${detail})`
}

export interface EditorialHeroStat {
  label: string
  figure: string
  note: string
}

/**
 * Returns 4 single-numeral editorial stats (no awkward wrapped strings like
 * "543 elected (545 statutory)" inside tight columns).
 */
const NON_DIRECTLY_ELECTED = new Set(['SA', 'BN', 'QA', 'AE', 'SY', 'AF', 'CN', 'MM', 'KW'])

export function getCleanHeroStats(country: CountryRecord): EditorialHeroStat[] {
  const { elected_seats, ipu_raw_seats, structure } = country.legislature
  const seatFigure =
    structure === 'not_applicable'
      ? '—'
      : elected_seats !== null
        ? String(elected_seats)
        : ipu_raw_seats !== null
          ? String(ipu_raw_seats)
          : '—'
  const isSuspended =
    country.legislature.chambers.length > 0 &&
    country.legislature.chambers.every((ch) => ch.suspended)
  const seatLabel =
    country.emb.emb_model === 'Consultative / Municipal Framework'
      ? 'Seats in Council'
      : 'Seats in Parliament'
  const seatNote =
    structure === 'not_applicable'
      ? 'Dissolved / inactive assembly'
      : isSuspended
        ? `Suspended ${structure.toLowerCase()} seats`
        : country.iso2 === 'CN'
          ? 'Indirectly elected NPC deputies'
          : country.iso2 === 'AE'
            ? '20 college-elected + 20 appointed'
            : NON_DIRECTLY_ELECTED.has(country.iso2)
              ? 'Appointed / transitional seats'
              : elected_seats !== null && ipu_raw_seats !== null && elected_seats !== ipu_raw_seats
                ? `Elected seats · ${ipu_raw_seats} statutory cap`
                : `${structure} statutory seats`

  const va = country.legislature.voting_age
  const ageFigure = typeof va === 'number' ? String(va) : va === 'not_applicable' ? '—' : '—'
  const ageNote =
    country.iso2 === 'ID'
      ? 'Years (or married) · Open list PR'
      : country.iso2 === 'SA'
        ? '18+ municipal · No national vote'
        : typeof va === 'number'
          ? `Years · ${country.legislature.electoral_system_type.split('(')[0].trim()}`
          : 'National voting not applicable'

  const fy = country.emb.founded_year
  const foundedFigure = typeof fy === 'number' ? String(fy) : '—'
  const foundedNote =
    typeof fy === 'number'
      ? `Founded · ${country.emb.emb_model.split(' ')[0]}`
      : fy === 'not_applicable'
        ? 'No standalone national EMB'
        : 'Year not documented'

  const adminPair = getCleanAdminPair(country)
  const adminMatch = adminPair.headline.match(/^(\d+)\s*(.*)$/)
  const adminFigure = adminMatch ? adminMatch[1] : adminPair.headline
  const adminNote = adminMatch && adminMatch[2]
    ? `${adminMatch[2]}${adminPair.detail !== 'First-level administrative units' ? ` · ${adminPair.detail}` : ''}`
    : adminPair.detail

  return [
    { label: seatLabel, figure: seatFigure, note: seatNote },
    { label: 'Minimum Voting Age', figure: ageFigure, note: ageNote },
    { label: 'Started In', figure: foundedFigure, note: foundedNote },
    { label: 'States / Regions', figure: adminFigure, note: adminNote },
  ]
}
