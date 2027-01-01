import type { CountryRecord } from '../../types/electiq'
import type { CountryTechManifest } from '../../data/asia48TechManifest'
import { getCountryPortal } from '../../data/countryCulturalPortals48'
import { getCountryPhotoPool, getCountryVideoClipUrl, type ResolvedPhoto } from '../../components/countries/countryMediaResolver'
import { SplitHorizonPanoramaStage } from '../../components/exhibitions/SplitHorizonPanoramaStage'
import { useMotion } from '../../context/MotionContext'

export interface Stage02Props {
  country: CountryRecord
  manifest: CountryTechManifest
  archetype: string
  capitalPhoto?: ResolvedPhoto
}

/**
 * Page 02 — Capital, Land & Civilizational Soul (SplitHorizonPanoramaStage)
 * Dedicated architectural composition varying across country archetypes.
 */
export function Stage02CapitalSoul({ country, archetype, capitalPhoto }: Stage02Props) {
  const { reduced } = useMotion()
  const portal = getCountryPortal(country.iso2)
  const pool = getCountryPhotoPool(country)
  const leadPhoto = capitalPhoto ?? pool.LM ?? pool.SP
  const videoUrl = getCountryVideoClipUrl(country.iso2)

  return (
    <section className={`as-stage as-stage-02 as-arch-${archetype}`} data-stage="2" data-visual-method="split_horizon">
      <SplitHorizonPanoramaStage
        capital={portal.capital}
        capitalStory={portal.capitalStory}
        overview={portal.overview}
        scripts={portal.scripts}
        languagesLabel={portal.languagesLabel}
        bestSeason={portal.bestSeason}
        leadPhoto={leadPhoto}
        videoUrl={videoUrl}
        archetype={archetype}
        countryIso2={country.iso2}
        reduced={reduced}
      />
    </section>
  )
}
