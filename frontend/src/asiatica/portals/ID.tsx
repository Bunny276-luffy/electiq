import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #15: Indonesia (ID)
 */
export default function PortalID() {
  const country = getCountryByIso2('ID')
  const manifest = getCountryTechManifest('ID')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
