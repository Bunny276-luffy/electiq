import type { CountryRecord } from '../../types/electiq'
import type { CountryTechManifest } from '../../data/asia48TechManifest'
import { formatShortCredit, type ResolvedPhoto } from '../../components/countries/countryMediaResolver'
import { KineticDisplayTitle } from '../../components/KineticTypography'
import { useMotion } from '../../context/MotionContext'
import { ExhibitionRenderer } from '../../components/exhibitions/ExhibitionRenderer'
import type { ExhibitionPlate } from '../../components/exhibitions/types'

export interface HeritageReelItem {
  id: string
  roman: string
  title: string
  era: string
  significance: string
  isUnesco: boolean
  photo: ResolvedPhoto
}

export interface Stage04Props {
  country: CountryRecord
  manifest: CountryTechManifest
  archetype: string
  items: HeritageReelItem[]
}

const HERITAGE_HEADLINES = [
  'Sacred & Architectural Lineage',
  'Living Stone & Memory',
  'Citadels, Sanctuaries & Vaults',
  'Monumental Craft in Stone & Light',
  'Timeless Places of Heritage',
  'Enduring Architectural Voices',
]

/**
 * Page 04 — Architectural & Cultural Heritage
 * Uses manifest.pageMethods[2] — strictly distinct from Pages 02, 03, 05, & 06!
 */
export function Stage04HeritageShowcase({ country, manifest, archetype, items }: Stage04Props) {
  const { reduced } = useMotion()
  const heading = HERITAGE_HEADLINES[manifest.order % HERITAGE_HEADLINES.length]
  const method = manifest.pageMethods[2]

  const plates: ExhibitionPlate[] = items.map((item) => ({
    id: item.id,
    kicker: `${item.roman} · ${item.era}`,
    title: item.title,
    description: item.significance,
    url: item.photo.url,
    alt: item.title,
    badge: item.isUnesco ? 'UNESCO' : undefined,
    credit: formatShortCredit(item.photo),
  }))

  return (
    <section
      className={`as-stage as-stage-04 as-stage-slider as-arch-${archetype}`}
      data-stage="4"
      data-visual-method={method}
      data-heritage-gallery={country.iso2}
    >
      <div className="as-stage-header as-header-tight">
        <div>
          <span className="as-kicker">04 · Architectural &amp; Cultural Heritage</span>
          <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
            {heading}
          </KineticDisplayTitle>
        </div>
      </div>

      <ExhibitionRenderer
        method={method}
        items={plates}
        accentHex={manifest.accentHex}
        secondaryHex={manifest.secondaryHex}
        stageKey={`${country.iso2}-her`}
        reduced={reduced}
        nativeHint={manifest.nativeName}
      />
    </section>
  )
}
