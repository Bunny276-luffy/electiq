import type { CountryRecord } from '../../types/electiq'
import type { CountryTechManifest } from '../../data/asia48TechManifest'
import { getCountryPortal } from '../../data/countryCulturalPortals48'
import { getCountryPhotoPool } from '../../components/countries/countryMediaResolver'
import { KineticDisplayTitle } from '../../components/KineticTypography'
import { useMotion } from '../../context/MotionContext'
import { ExhibitionRenderer } from '../../components/exhibitions/ExhibitionRenderer'
import type { ExhibitionPlate } from '../../components/exhibitions/types'

export interface Stage05Props {
  country: CountryRecord
  manifest: CountryTechManifest
  archetype: string
  excludedUrls?: Set<string>
}

/**
 * Page 05 — Living Cultures, Crafts & Festivals
 * Uses manifest.pageMethods[3] — strictly distinct from Pages 02, 03, 04, & 06!
 */
export function Stage05CulturesFestivals({ country, manifest, archetype, excludedUrls }: Stage05Props) {
  const { reduced } = useMotion()
  const portal = getCountryPortal(country.iso2)
  const pool = getCountryPhotoPool(country)
  const unusedPool = Object.values(pool).filter((p) => !excludedUrls?.has(p.url))
  const fallbackList = unusedPool.length > 0 ? unusedPool : Object.values(pool)
  let fbIdx = 0
  const method = manifest.pageMethods[3]

  const plates: ExhibitionPlate[] = portal.festivals.map((f, i) => {
    let url = f.photoUrl
    if (!url) {
      url = fallbackList[fbIdx % fallbackList.length]?.url || pool.LM.url
      fbIdx++
    }
    return {
      id: `${country.iso2}-fest-${i}`,
      kicker: `${String(i + 1).padStart(2, '0')} · ${f.season}`,
      title: f.name,
      description: f.celebration,
      url,
      alt: `${f.name} — ${country.name}`,
      credit: f.credit,
    }
  })

  return (
    <section
      className={`as-stage as-stage-05 as-stage-slider as-arch-${archetype}`}
      data-stage="5"
      data-visual-method={method}
    >
      <div className="as-stage-header as-header-tight">
        <div>
          <span className="as-kicker">05 · Living Cultures, Crafts &amp; Festivals</span>
          <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
            {portal.livingCrafts.name}
          </KineticDisplayTitle>
        </div>
      </div>

      <ExhibitionRenderer
        method={method}
        items={plates}
        accentHex={manifest.accentHex}
        secondaryHex={manifest.secondaryHex}
        stageKey={`${country.iso2}-fest`}
        reduced={reduced}
        nativeHint={manifest.nativeName}
      />
    </section>
  )
}
