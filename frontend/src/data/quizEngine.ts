import {
  ALL_COUNTRIES,
  EMB_MODELS,
  formatCompulsory,
  formatFoundedYear,
  formatPrimarySeats,
  formatVotingAge,
} from './electoralData'
import type { CountryRecord, SourceCitation, Subregion } from '../types/electiq'

export interface QuizQuestion {
  id: string
  iso2: string
  countryName: string
  subregion: Subregion
  prompt: string
  options: string[]
  answer: string
  explanation: string
  source: SourceCitation
}

export type QuizScope =
  | { type: 'all' }
  | { type: 'subregion'; subregion: Subregion }
  | { type: 'country'; iso2: string }

// Deterministic FNV-1a string hash for repeatable, zero-Math.random() option ordering
function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function rotateDeterministic<T>(items: T[], seed: string): T[] {
  if (items.length <= 1) return items
  const unique = Array.from(new Set(items))
  return unique
    .map((item, idx) => ({ item, rank: hashString(`${seed}:${idx}:${String(item)}`) }))
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.item)
}

function pickDistractors(
  pool: string[],
  correct: string,
  count: number,
  seed: string
): string[] {
  const cleaned = Array.from(new Set(pool.filter((v) => v && v !== correct)))
  const ordered = rotateDeterministic(cleaned, seed)
  return ordered.slice(0, count)
}

function primaryCitation(c: CountryRecord): SourceCitation {
  return (
    c.sources.find((s) => s.url.includes('data.ipu.org')) ??
    c.sources[0] ?? {
      label: `IPU Parline — ${c.name}`,
      url: `https://data.ipu.org/parliament/${c.iso2}`,
    }
  )
}

function buildCountryQuestions(c: CountryRecord): QuizQuestion[] {
  const src = primaryCitation(c)
  const qs: QuizQuestion[] = []

  // 1. EMB governance model
  qs.push({
    id: `${c.iso2}-emb-model`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `Which electoral governance model describes ${c.name}'s ${c.emb.name}?`,
    options: rotateDeterministic([...EMB_MODELS], `${c.iso2}-model`),
    answer: c.emb.emb_model,
    explanation: `${c.name} follows the "${c.emb.emb_model}" model. Constitutional basis: ${c.emb.constitutional_basis}.`,
    source: src,
  })

  // 2. Electoral system
  const sysPool = ALL_COUNTRIES.map((x) => x.legislature.electoral_system_type)
  const sysCorrect = c.legislature.electoral_system_type
  qs.push({
    id: `${c.iso2}-system`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `What legislative electoral system applies to ${c.name}'s primary national assembly?`,
    options: rotateDeterministic(
      [sysCorrect, ...pickDistractors(sysPool, sysCorrect, 3, `${c.iso2}-sys`)],
      `${c.iso2}-sys-opt`
    ),
    answer: sysCorrect,
    explanation: `${c.name}'s primary system is recorded as ${sysCorrect}. ${c.legislature.voting_method}.`,
    source: src,
  })

  // 3. Legislature structure
  const structOpts = ['Unicameral', 'Bicameral', 'Dissolved / Inactive']
  const structAns =
    c.legislature.structure === 'not_applicable' ? 'Dissolved / Inactive' : c.legislature.structure
  qs.push({
    id: `${c.iso2}-structure`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `What is the constitutional structure of ${c.name}'s national legislature?`,
    options: rotateDeterministic(structOpts, `${c.iso2}-struct`),
    answer: structAns,
    explanation:
      c.legislature.chambers.length > 0
        ? `${c.name}'s legislature is ${structAns} (${c.legislature.chambers.map((ch) => ch.name).join(' & ')}).`
        : `${c.name} currently has no active chamber listed in IPU Parline.`,
    source: src,
  })

  // 4. Voting age
  const ageAns = formatVotingAge(c)
  const agePool = ['17 (or married)', '17 years', '18 years', '20 years', '21 years', '25 years', 'Not applicable', 'N/A national (18+ municipal)']
  qs.push({
    id: `${c.iso2}-age`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `What is the statutory legal voting age in ${c.name}?`,
    options: rotateDeterministic(
      [ageAns, ...pickDistractors(agePool, ageAns, 3, `${c.iso2}-age`)],
      `${c.iso2}-age-opt`
    ),
    answer: ageAns,
    explanation: `${c.name}: ${ageAns}. ${c.data_notes[0] ?? c.emb.constitutional_basis}`,
    source: src,
  })

  // 5. Compulsory vs voluntary
  const compAns = formatCompulsory(c.legislature.compulsory_voting)
  qs.push({
    id: `${c.iso2}-compulsory`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `Is voting compulsory, voluntary, or not applicable for national legislative elections in ${c.name}?`,
    options: rotateDeterministic(['Compulsory', 'Voluntary', 'Not applicable'], `${c.iso2}-comp`),
    answer: compAns,
    explanation: `In ${c.name}, national legislative voting is classified as "${compAns}". ${c.legislature.turnout_note}`,
    source: src,
  })

  // 6. Capital
  const capPool = ALL_COUNTRIES.map((x) => x.capital)
  qs.push({
    id: `${c.iso2}-capital`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `Which city serves as the capital of ${c.name}?`,
    options: rotateDeterministic(
      [c.capital, ...pickDistractors(capPool, c.capital, 3, `${c.iso2}-cap`)],
      `${c.iso2}-cap-opt`
    ),
    answer: c.capital,
    explanation: `${c.capital} is the capital of ${c.name} (${c.subregion}; ${c.admin_divisions_count}).`,
    source: src,
  })

  // 7. Administrative divisions
  const admPool = ALL_COUNTRIES.map((x) => x.admin_divisions_count)
  qs.push({
    id: `${c.iso2}-admin`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `How many first-level administrative divisions does ${c.name} comprise?`,
    options: rotateDeterministic(
      [c.admin_divisions_count, ...pickDistractors(admPool, c.admin_divisions_count, 3, `${c.iso2}-adm`)],
      `${c.iso2}-adm-opt`
    ),
    answer: c.admin_divisions_count,
    explanation: `${c.name} is organized into ${c.admin_divisions_count} (${c.admin_divisions_type}).`,
    source: src,
  })

  // 8. EMB founded year (when documented)
  if (typeof c.emb.founded_year === 'number') {
    const yr = String(c.emb.founded_year)
    const offsets = [-12, -5, 7, 14]
    const distractors = offsets
      .map((d) => c.emb.founded_year as number + d)
      .filter((y) => y >= 1930 && y <= 2026)
      .slice(0, 3)
      .map(String)
    qs.push({
      id: `${c.iso2}-founded`,
      iso2: c.iso2,
      countryName: c.name,
      subregion: c.subregion,
      prompt: `In what year was ${c.name}'s current electoral body (${c.emb.name}) established?`,
      options: rotateDeterministic([yr, ...distractors], `${c.iso2}-yr-opt`),
      answer: yr,
      explanation: `${c.emb.name} traces its documented founding year to ${formatFoundedYear(c.emb.founded_year)} under: ${c.emb.constitutional_basis}.`,
      source: src,
    })
  }

  // 9. Seats (when active)
  if (c.legislature.elected_seats !== null || c.legislature.ipu_raw_seats !== null) {
    const seatAns = formatPrimarySeats(c)
    const seatPool = ALL_COUNTRIES.filter((x) => x.legislature.structure !== 'not_applicable').map(formatPrimarySeats)
    qs.push({
      id: `${c.iso2}-seats`,
      iso2: c.iso2,
      countryName: c.name,
      subregion: c.subregion,
      prompt: `What is the primary chamber seat count for ${c.name}?`,
      options: rotateDeterministic(
        [seatAns, ...pickDistractors(seatPool, seatAns, 3, `${c.iso2}-seat`)],
        `${c.iso2}-seat-opt`
      ),
      answer: seatAns,
      explanation: `${c.name}'s primary chamber records ${seatAns}. ${c.legislature.chambers[0]?.name ?? ''}`,
      source: src,
    })
  }

  // 10. Official EMB name
  const embPool = ALL_COUNTRIES.map((x) => x.emb.name)
  qs.push({
    id: `${c.iso2}-emb-name`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `Which institution serves as the electoral authority or framework in ${c.name}?`,
    options: rotateDeterministic(
      [c.emb.name, ...pickDistractors(embPool, c.emb.name, 3, `${c.iso2}-embn`)],
      `${c.iso2}-embn-opt`
    ),
    answer: c.emb.name,
    explanation: `In ${c.name}, ${c.emb.name} (${c.emb.emb_model}) handles or frames election administration.`,
    source: src,
  })

  // 11. Subregion
  qs.push({
    id: `${c.iso2}-subregion`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `Under the UN M49 geoscheme, which Asian sub-region contains ${c.name}?`,
    options: rotateDeterministic(
      ['South Asia', 'East Asia', 'Southeast Asia', 'Central Asia', 'West Asia'].filter(
        (s, _idx, arr) => s === c.subregion || arr.indexOf(s) < 4 || c.subregion === 'West Asia'
      ).slice(0, 4),
      `${c.iso2}-sr`
    ),
    answer: c.subregion,
    explanation: `${c.name} is classified in ${c.subregion}.`,
    source: src,
  })

  // 12. Voting method
  const vmPool = ALL_COUNTRIES.map((x) => x.legislature.voting_method)
  qs.push({
    id: `${c.iso2}-method`,
    iso2: c.iso2,
    countryName: c.name,
    subregion: c.subregion,
    prompt: `Which ballot or voting method is documented for ${c.name}?`,
    options: rotateDeterministic(
      [c.legislature.voting_method, ...pickDistractors(vmPool, c.legislature.voting_method, 3, `${c.iso2}-vm`)],
      `${c.iso2}-vm-opt`
    ),
    answer: c.legislature.voting_method,
    explanation: `${c.name}: ${c.legislature.voting_method}.`,
    source: src,
  })

  return qs
}

/**
 * Generates a deterministic 15-question assessment strictly from asia_electoral_commissions.json.
 * Zero Math.random() calls — identical scope always yields identical ordered questions and options.
 */
export function generateDeterministicQuiz(scope: QuizScope, targetCount = 15): QuizQuestion[] {
  if (scope.type === 'country') {
    const country = ALL_COUNTRIES.find((c) => c.iso2 === scope.iso2)
    if (!country) return []
    const own = buildCountryQuestions(country)
    // Pad up to targetCount with peer sub-region questions if a country has < 15 attributes
    if (own.length >= targetCount) return own.slice(0, targetCount)
    const peers = ALL_COUNTRIES.filter(
      (c) => c.subregion === country.subregion && c.iso2 !== country.iso2
    )
    const extra: QuizQuestion[] = []
    for (const p of peers) {
      extra.push(...buildCountryQuestions(p).slice(0, 2))
      if (own.length + extra.length >= targetCount) break
    }
    return [...own, ...extra].slice(0, targetCount)
  }

  const subset =
    scope.type === 'subregion'
      ? ALL_COUNTRIES.filter((c) => c.subregion === scope.subregion)
      : ALL_COUNTRIES

  // Interleave diverse question types evenly across countries (archetype diversity!)
  const seedOrder = rotateDeterministic(
    subset,
    scope.type === 'subregion' ? `sr-${scope.subregion}` : 'asia-all-48'
  )

  const selected: QuizQuestion[] = []
  const questionKinds = [
    'emb-model',
    'system',
    'age',
    'compulsory',
    'admin',
    'structure',
    'seats',
    'founded',
    'capital',
    'method',
  ]

  let round = 0
  while (selected.length < targetCount && round < 5) {
    for (let i = 0; i < seedOrder.length && selected.length < targetCount; i++) {
      const c = seedOrder[i]
      const cQs = buildCountryQuestions(c)
      const preferredSuffix = questionKinds[(i + round * 3) % questionKinds.length]
      const pick =
        cQs.find((q) => q.id.endsWith(`-${preferredSuffix}`) && !selected.some((s) => s.id === q.id)) ??
        cQs.find((q) => !selected.some((s) => s.id === q.id))
      if (pick) selected.push(pick)
    }
    round += 1
  }

  return selected.slice(0, targetCount)
}
