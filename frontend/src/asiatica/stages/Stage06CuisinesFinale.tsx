import { ExternalLink, ShieldCheck } from 'lucide-react'
import type { CountryRecord } from '../../types/electiq'
import type { CountryTechManifest } from '../../data/asia48TechManifest'
import { getCountryPortal } from '../../data/countryCulturalPortals48'
import { getCountryPhotoPool } from '../../components/countries/countryMediaResolver'
import { KineticDisplayTitle } from '../../components/KineticTypography'
import { useMotion } from '../../context/MotionContext'
import { ExhibitionRenderer } from '../../components/exhibitions/ExhibitionRenderer'
import type { ExhibitionPlate } from '../../components/exhibitions/types'

export interface Stage06Props {
  country: CountryRecord
  manifest: CountryTechManifest
  archetype: string
}

/**
 * Page 06 — Authentic National Cuisines & Traveler Finale
 * Uses manifest.pageMethods[4] — strictly distinct from Pages 02, 03, 04, & 05!
 */
export function Stage06CuisinesFinale({ country, manifest, archetype }: Stage06Props) {
  const { reduced } = useMotion()
  const portal = getCountryPortal(country.iso2)
  const pool = getCountryPhotoPool(country)
  const method = manifest.pageMethods[4]

  const plates: ExhibitionPlate[] = (portal.cuisines ?? []).map((dish, idx) => ({
    id: `${country.iso2}-dish-${idx}`,
    kicker: `${String(idx + 1).padStart(2, '0')} · ${dish.regionOrOrigin}`,
    title: dish.name,
    description: dish.description,
    url: dish.photoUrl || pool.LM.url,
    alt: `${dish.name} — ${country.name}`,
    credit: dish.credit,
  }))

  return (
    <section
      className={`as-stage as-stage-06 as-stage-slider as-arch-${archetype}`}
      data-stage="6"
      data-visual-method={method}
    >
      <div className="as-stage-header as-header-tight">
        <div>
          <span className="as-kicker">06 · National Cuisines &amp; Traveler Finale</span>
          <KineticDisplayTitle as="h2" immediate className="as-stage-title-sm">
            {`Taste of ${country.name}`}
          </KineticDisplayTitle>
        </div>
        <div className="as-s6-header-links">
          <span className="as-kicker-row">
            <ShieldCheck size={12} aria-hidden="true" />
            <span className="as-kicker">Official Portals</span>
          </span>
          <div className="as-s6-link-row">
            {portal.officialSources.slice(0, 2).map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="as-official-pill"
              >
                <span>{src.authority}</span>
                <ExternalLink size={11} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <ExhibitionRenderer
        method={method}
        items={plates}
        accentHex={manifest.accentHex}
        secondaryHex={manifest.secondaryHex}
        stageKey={`${country.iso2}-cuisine`}
        reduced={reduced}
        nativeHint={manifest.nativeName}
      />
    </section>
  )
}
