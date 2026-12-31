export type Subregion =
  | 'South Asia'
  | 'East Asia'
  | 'Southeast Asia'
  | 'Central Asia'
  | 'West Asia'

export type EmbModel =
  | 'Independent Commission'
  | 'Governmental / Ministry'
  | 'Mixed Supervisory'
  | 'Consultative / Municipal Framework'

export interface SourceCitation {
  label: string
  url: string
}

export interface ChamberRecord {
  chamber_code: string
  name: string
  role: string
  statutory_seats: number | null
  statutory_seats_as_of: string | null
  term_years: number | null
  voting_age: number | null
  electoral_system_code: string | null
  electoral_subsystem_code: string | null
  suspended: boolean
  last_election_date: string | null
  women_representation_pct: number | null
  official_url: string | null
}

export interface ImageAsset {
  url: string
  original_url?: string
  commons_page_url: string
  photographer_or_author: string
  license: string
  license_url: string | null
  mime: string
  width?: number
  height?: number
  http_status: number
  label?: string
  source?: string
  recognition_note?: string | null
}

export interface ThemePalette {
  primary_hex: string
  accent_hex: string
  surface_tint: string
  text_hex: string
  text_on_primary_hex: string
  wcag_contrast_ratios: Record<string, number>
}

export interface CountryTheme {
  theme_name: string
  primary_hex: string
  accent_hex: string
  surface_tint: string
  border_pattern_type: string
  ambient_particle_flow: string
  motif_caption: string
  light: ThemePalette
  dark: ThemePalette
}

export interface SpecialtyAsset {
  title: string
  category: string
  subtitle: string
  photo_url: string
  commons_page_url: string
  author: string
  license: string
  width: number
  height: number
  http_status: number
}

export interface MediaVaultAsset {
  id: string
  role: 'civic_seat' | 'judicial_or_chamber' | 'cultural_monument'
  title: string
  url: string
  commons_page: string
  width: number
  height: number
  author: string
  license: string
}

export interface EmbDossier {
  official_native_name: string
  legal_instrument: {
    citation: string
    summary: string
    source_url: string
  }
  operational_mandate: {
    elections_conducted: string
    voter_registry_model: string
    leadership_and_tenure: string
    dispute_adjudication: string
  }
  constitutional_timeline: Array<{
    year: string
    title: string
    detail: string
  }>
}

export interface CountryRecord {
  iso2: string
  iso3: string
  name: string
  official_name: string
  native_name: string
  native_names_all: string[]
  capital: string
  capital_coords?: { lat: number; lon: number } | null
  subregion: Subregion
  admin_divisions_type: string
  admin_divisions_count: string
  wikidata_p150_direct_count: number | null
  emb: {
    name: string
    wikidata_qid: string | null
    emb_model: EmbModel
    founded_year: number | 'not_documented' | 'not_applicable'
    constitutional_basis: string
    commissioner_appointment: string
    official_website_url: string | null
  }
  legislature: {
    structure: 'Unicameral' | 'Bicameral' | 'not_applicable'
    chambers: ChamberRecord[]
    elected_seats: number | null
    ipu_raw_seats: number | null
    active_current_seats: number | null
    primary_chamber_seats_ipu: number | null
    term_years: number | null
    electoral_system_type: string
    electoral_system_raw_ipu: string | null
    electoral_subsystem_raw_ipu: string | null
    voting_age: number | 'not_applicable' | 'not_verified'
    voting_age_ipu_raw: number | null
    compulsory_voting: boolean | 'not_applicable'
    voting_method: string
    last_election_date: string | null
    turnout_last_election_pct: 'not_applicable' | 'not_available_from_api' | number
    turnout_note: string
    official_parliament_url: string | null
    official_government_or_emb_url: string | null
  }
  images: {
    flag: ImageAsset
    landmark: ImageAsset
  }
  specialty?: SpecialtyAsset
  media_vault?: MediaVaultAsset[]
  extra_gallery?: MediaVaultAsset[]
  emb_dossier?: EmbDossier
  theme: CountryTheme
  sources: SourceCitation[]
  data_notes: string[]
  data_as_of: string
}

export interface AsiaDataset {
  schema_version: string
  generated_at: string
  scope: string
  subregions: Record<Subregion, number>
  data_sources_status: Record<string, unknown>
  countries: CountryRecord[]
}

export type ThemeMode = 'light' | 'dark'
