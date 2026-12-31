import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { NON_LATIN_LOCALES, RTL_LOCALES, SUPPORTED_LOCALES, type UiLocale } from './localesMeta'
import enBundleRaw from './locales/en.json'
import multilingualRaw from '../data/multilingual_labels.json'
import type { CountryRecord, EmbModel } from '../types/electiq'

const STORAGE_KEY = 'electiq_ui_locale'

export interface LocalizedTimelineItem {
  year: string
  title: string
  detail: string
}

export interface LocalizedFrame {
  kicker: string
  title: string
  body: string
}

export interface LocalizedCountryData {
  name: string
  capital: string
  emb_name: string
  emb_native: string
  chamber_name: string
  legal_citation: string
  legal_summary: string
  elections_conducted: string
  voter_registry_model: string
  leadership_and_tenure: string
  dispute_adjudication: string
  chamber_sub: string
  timeline: LocalizedTimelineItem[]
  frames: LocalizedFrame[]
}

export interface LocaleBundle {
  locale: UiLocale
  ui: {
    nav_atlas: string
    nav_knowledge: string
    nav_search: string
    nav_countries: string
    hero_kicker: string
    hero_sub: string
    hero_enter: string
    hero_vector: string
    globe_label: string
    globe_pause: string
    globe_rotate: string
    legend_all: string
    scroll_explore: string
    replay_intro: string
    view_civic: string
    native_toggle_label: string
    locale_toggle_label: string
    act02_eyebrow: string
    act03_eyebrow: string
    act04_eyebrow: string
    act04_title: string
    act04_title_consult: string
    tab_charter: string
    tab_powers: string
    tab_timeline: string
    field_legal_citation: string
    field_elections_conducted: string
    field_voter_registry: string
    field_leadership: string
    field_dispute: string
    field_admin_territory: string
    field_simple_majority: string
    field_two_thirds: string
    field_full_chamber: string
    source_reference: string
    official_portal_btn: string
    world_heritage: string
    official_authority: string
    archival_plates_title: string
    archival_plates_sub: string
    close_lightbox: string
    role_civic_seat: string
    role_judicial_or_chamber: string
    role_cultural_monument: string
    lower_chamber: string
    upper_chamber: string
    est: string
    age_label: string
    open_btn: string
    enter_btn: string
    non_electoral_badge: string
    non_electoral_note: string
    across_5_subregions: string
    continue_atlas: string
    all_48_states: string
    footer_tagline: string
    footer_about: string
    footer_verify: string
    footer_nav_atlas: string
    footer_nav_knowledge: string
    gallery_eyebrow: string
    gallery_title: string
    gallery_sub: string
    gallery_cluster_cta: string
    map_eyebrow: string
    map_title: string
    map_sub: string
    map_small_states: string
    dir_eyebrow: string
    dir_title: string
    dir_all_models: string
    dir_search_ph: string
    dir_empty: string
    dir_reset: string
    heritage_prefix: string
    ribbon_aria: string
    search_ph: string
    search_empty: string
    search_quiz_cta: string
    knowledge_kicker: string
    knowledge_title: string
    knowledge_sub: string
    tab_cluster: string
    tab_quiz: string
    tab_handbook: string
    'sr_South Asia': string
    'sr_East Asia': string
    'sr_Southeast Asia': string
    'sr_Central Asia': string
    'sr_West Asia': string
    verified_label: string
    sources_heading: string
    s1_map_kicker: string
    s1_capital_kicker: string
    s1_best_season: string
    s1_ideal_window: string
    s1_writing_system: string
    s1_unesco_label: string
    s1_heritage_focus: string
    s1_national_sites: string
    s1_cultural_natural: string
    s1_signature_landmarks: string
    s1_official_sources: string
    s2_kicker: string
    s2_origin_lineages: string
    s2_living_craft: string
    s2_scripts_voice: string
    s2_festivals_kicker: string
    s3_kicker: string
    s3_subhead: string
    s4_kicker: string
    s4_national_monograph: string
    s4_unesco_pill: string
    s5_kicker: string
    s5_capital_label: string
    s5_craft_label: string
    s5_slots_label: string
    s5_official_portals: string
    s5_neighbors_title: string
    models: Record<EmbModel, string>
    models_short: Record<EmbModel, string>
  }
  countries: Record<string, LocalizedCountryData>
}

export interface EntityLabelBundle {
  primary_lang: string
  is_rtl: boolean
  country: Record<string, string>
  capital: Record<string, string>
  emb_native: string
  emb_en: string
  legislature: Record<string, string>
  chambers: string[]
}

const ENTITY_LABELS = multilingualRaw as Record<string, EntityLabelBundle>
const EN_BUNDLE = enBundleRaw as unknown as LocaleBundle
const BUNDLE_CACHE = new Map<UiLocale, LocaleBundle>([['en', EN_BUNDLE]])

// Vite glob map for instant code-split dynamic import() across all 32 locale bundles
const LOCALE_LOADERS = import.meta.glob<{ default: LocaleBundle }>('./locales/*.json')

export interface I18nContextValue {
  locale: UiLocale
  dir: 'ltr' | 'rtl'
  isNonLatin: boolean
  loading: boolean
  setLocale: (loc: UiLocale) => void
  t: (key: Exclude<keyof LocaleBundle['ui'], 'models' | 'models_short'>) => string
  formatModel: (model: EmbModel, short?: boolean) => string
  formatSubregion: (sr: string) => string
  tCountry: (country: CountryRecord) => LocalizedCountryData
  getEntityLabels: (iso2: string) => EntityLabelBundle | null
}

const I18nContext = createContext<I18nContextValue | null>(null)

function readInitialLocale(): UiLocale {
  if (typeof window === 'undefined') return 'en'
  const saved = window.localStorage.getItem(STORAGE_KEY) as UiLocale | null
  if (saved && SUPPORTED_LOCALES.some((l) => l.code === saved)) return saved
  return 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<UiLocale>(readInitialLocale)
  const [bundle, setBundle] = useState<LocaleBundle>(() => BUNDLE_CACHE.get(locale) ?? EN_BUNDLE)
  const [loading, setLoading] = useState(false)

  const dir: 'ltr' | 'rtl' = RTL_LOCALES.has(locale) ? 'rtl' : 'ltr'
  const isNonLatin = NON_LATIN_LOCALES.has(locale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
    document.documentElement.dataset.locale = locale
    document.documentElement.dataset.nonLatin = isNonLatin ? 'true' : 'false'
    try {
      window.localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      // Ignore private-mode storage errors
    }

    const cached = BUNDLE_CACHE.get(locale)
    if (cached) {
      setBundle(cached)
      setLoading(false)
      return
    }

    const loader = LOCALE_LOADERS[`./locales/${locale}.json`]
    if (!loader) {
      setBundle(EN_BUNDLE)
      setLoading(false)
      return
    }

    let alive = true
    setLoading(true)
    loader()
      .then((mod) => {
        const loaded = (mod.default ?? mod) as LocaleBundle
        BUNDLE_CACHE.set(locale, loaded)
        if (alive) setBundle(loaded)
      })
      .catch(() => {
        if (alive) setBundle(EN_BUNDLE)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [locale, dir, isNonLatin])

  const value = useMemo<I18nContextValue>(() => {
    const ui = bundle.ui ?? EN_BUNDLE.ui
    return {
      locale,
      dir,
      isNonLatin,
      loading,
      setLocale: (loc) => setLocaleState(loc),
      t: (key) => (ui[key] ?? EN_BUNDLE.ui[key]) as string,
      formatModel: (model, short = false) =>
        short
          ? ui.models_short?.[model] ?? EN_BUNDLE.ui.models_short[model] ?? model
          : ui.models?.[model] ?? EN_BUNDLE.ui.models[model] ?? model,
      formatSubregion: (sr) => {
        const key = `sr_${sr}` as keyof LocaleBundle['ui']
        const v = ui[key] ?? EN_BUNDLE.ui[key]
        return typeof v === 'string' ? v : sr
      },
      tCountry: (country) => {
        const rawLoc = bundle.countries?.[country.iso2]
        const fixCitation = (cit: string) =>
          country.iso2 === 'KR' && /Constitution of the Republic\s*[—–-]\s*South Korea/i.test(cit)
            ? 'Constitution of the Republic of Korea'
            : cit
        if (rawLoc) {
          const normalized = fixCitation(rawLoc.legal_citation)
          return normalized === rawLoc.legal_citation ? rawLoc : { ...rawLoc, legal_citation: normalized }
        }
        return EN_BUNDLE.countries[country.iso2] ?? {
          name: country.name,
          capital: country.capital,
          emb_name: country.emb.name,
          emb_native: country.emb_dossier?.official_native_name ?? country.emb.name,
          chamber_name: country.legislature.chambers[0]?.name ?? country.name,
          legal_citation: fixCitation(country.emb.constitutional_basis.split(';')[0].trim()),
          legal_summary: country.emb_dossier?.legal_instrument.summary ?? '',
          elections_conducted: country.emb_dossier?.operational_mandate.elections_conducted ?? '',
          voter_registry_model: country.emb_dossier?.operational_mandate.voter_registry_model ?? '',
          leadership_and_tenure: country.emb.commissioner_appointment,
          dispute_adjudication: country.emb_dossier?.operational_mandate.dispute_adjudication ?? '',
          chamber_sub: '',
          timeline: country.emb_dossier?.constitutional_timeline ?? [],
          frames: [],
        }
      },
      getEntityLabels: (iso2) => ENTITY_LABELS[iso2.toUpperCase()] ?? null,
    }
  }, [bundle, locale, dir, isNonLatin, loading])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider')
  }
  return ctx
}
