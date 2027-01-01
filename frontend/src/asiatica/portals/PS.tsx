import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #43: Palestine (PS)
 */
export default function PortalPS() {
  const country = getCountryByIso2('PS')
  const manifest = getCountryTechManifest('PS')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
