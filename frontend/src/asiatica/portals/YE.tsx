import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #42: Yemen (YE)
 */
export default function PortalYE() {
  const country = getCountryByIso2('YE')
  const manifest = getCountryTechManifest('YE')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
