import {
  ALL_COUNTRIES,
  formatCompulsory,
  formatFoundedYear,
  formatPrimarySeats,
  formatVotingAge,
} from './electoralData'
import type { CountryRecord, SourceCitation } from '../types/electiq'

export interface HandbookHit {
  country: CountryRecord
  matchedField: string
  snippet: string
  source: SourceCitation
  score: number
}

const SUGGESTED_QUERIES = [
  'compulsory voting',
  'Sainte-Laguë',
  'EVM VVPAT',
  '34 provincial',
  'voting age 17',
  'Kurultai',
  'consultative',
  'GRC',
]

export { SUGGESTED_QUERIES }

export function searchHandbook(query: string, limit = 18): HandbookHit[] {
  const q = query.trim().toLowerCase()
  if (!q) {
    // Show curated cross-Asia highlights deterministically
    const featured = ['IN', 'JP', 'CN', 'ID', 'KR', 'SG', 'TH', 'VN', 'KZ', 'IQ', 'SA', 'TR']
    return featured
      .map((iso) => ALL_COUNTRIES.find((c) => c.iso2 === iso))
      .filter((c): c is CountryRecord => Boolean(c))
      .map((c) => ({
        country: c,
        matchedField: 'Featured Framework',
        snippet: `${c.emb.name} (${c.emb.emb_model}) — ${c.legislature.electoral_system_type}; ${formatPrimarySeats(c)}; voting age ${formatVotingAge(c)}; ${formatCompulsory(c.legislature.compulsory_voting)}.`,
        source: c.sources[0],
        score: 1,
      }))
  }

  const tokens = q.split(/\s+/).filter(Boolean)
  const hits: HandbookHit[] = []

  for (const c of ALL_COUNTRIES) {
    const fields: Array<[string, string, number]> = [
      ['Country / Identity', `${c.name} ${c.official_name} ${c.native_name} ${c.iso2} ${c.iso3} ${c.capital} ${c.subregion}`, 10],
      ['Electoral Body (EMB)', `${c.emb.name} ${c.emb.emb_model} founded ${formatFoundedYear(c.emb.founded_year)}`, 9],
      ['Constitutional Basis', `${c.emb.constitutional_basis} ${c.emb.commissioner_appointment}`, 8],
      ['Electoral System', `${c.legislature.electoral_system_type} ${c.legislature.structure} ${formatPrimarySeats(c)}`, 9],
      ['Voting Age & Obligation', `voting age ${formatVotingAge(c)} ${formatCompulsory(c.legislature.compulsory_voting)} ${c.legislature.compulsory_voting === true ? 'mandatory' : c.legislature.compulsory_voting === false ? 'voluntary' : 'not applicable'}`, 9],
      ['Ballot & Method', c.legislature.voting_method, 8],
      ['Administrative Divisions', `${c.admin_divisions_count} ${c.admin_divisions_type}`, 7],
      ['Statutory Notes', c.data_notes.join(' '), 7],
      ['Cultural Motif', `${c.theme.theme_name} ${c.theme.motif_caption}`, 5],
    ]

    let bestScore = 0
    let bestField = ''
    let bestSnippet = ''

    const fullBlob = fields.map((f) => f[1]).join(' ').toLowerCase()
    const allMatch = tokens.every((tk) => fullBlob.includes(tk))
    if (!allMatch) continue

    for (const [label, text, weight] of fields) {
      const low = text.toLowerCase()
      const matchedTokens = tokens.filter((tk) => low.includes(tk)).length
      const exactBonus = low.includes(q) ? 5 : 0
      const score = matchedTokens * weight + exactBonus
      if (score > bestScore) {
        bestScore = score
        bestField = label
        bestSnippet = text
      }
    }

    if (bestScore > 0) {
      hits.push({
        country: c,
        matchedField: bestField,
        snippet: bestSnippet.length > 260 ? `${bestSnippet.slice(0, 257)}…` : bestSnippet,
        source: c.sources[0],
        score: bestScore,
      })
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.country.name.localeCompare(b.country.name)).slice(0, limit)
}
