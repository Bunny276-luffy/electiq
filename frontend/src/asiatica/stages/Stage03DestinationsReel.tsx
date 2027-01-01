import type { CountryRecord } from '../../types/electiq'
import type { CountryTechManifest } from '../../data/asia48TechManifest'
import { KineticDisplayTitle } from '../../components/KineticTypography'
import { useMotion } from '../../context/MotionContext'
import { ExhibitionRenderer } from '../../components/exhibitions/ExhibitionRenderer'
import type { ExhibitionPlate } from '../../components/exhibitions/types'

export interface DestinationReelItem {
  id: string
  rank: string
  title: string
  region: string
  season: string
  insight: string
  url: string
  credit: string
}

export interface Stage03Props {
  country: CountryRecord
  manifest: CountryTechManifest
  archetype: string
  items: DestinationReelItem[]
}

/**
 * Page 03 — Iconic & Most-Visited Destinations
 * Uses manifest.pageMethods[1] — strictly distinct from Pages 02, 04, 05, & 06!
 */
export function Stage03DestinationsReel({ country, manifest, archetype, items }: Stage03Props) {
  const { reduced } = useMotion()
  const method = manifest.pageMethods[1]

  const plates: ExhibitionPlate[] = items.map((item, idx) => ({
    id: item.id,
    kicker: `#${String(idx + 1).padStart(2, '0')} · ${item.region} · ${item.season}`,
    title: item.title,
    description: item.insight,
    url: item.url,
    alt: item.title,
    credit: item.credit,
  }))

  return (
    <section
      className={`as-stage as-stage-03 as-stage-slider as-arch-${archetype}`}
      data-stage="3"
      data-visual-method={method}
      data-destinations-bento={country.iso2}
    >
      <div className="as-stage-header as-header-tight">
        <div>
          <span className="as-kicker">03 · Iconic &amp; Most-Visited Destinations</span>
          <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
            {`${country.name} — Signature Horizons`}
          </KineticDisplayTitle>
        </div>
      </div>

      <ExhibitionRenderer
        method={method}
        items={plates}
        accentHex={manifest.accentHex}
        secondaryHex={manifest.secondaryHex}
        stageKey={`${country.iso2}-dest`}
        reduced={reduced}
        nativeHint={manifest.nativeName}
      />
    </section>
  )
}
