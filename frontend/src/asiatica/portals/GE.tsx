import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #46: Georgia (GE)
 */
export default function PortalGE() {
  const country = getCountryByIso2('GE')
  const manifest = getCountryTechManifest('GE')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
