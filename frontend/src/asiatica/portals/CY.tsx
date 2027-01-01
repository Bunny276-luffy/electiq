import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #45: Cyprus (CY)
 */
export default function PortalCY() {
  const country = getCountryByIso2('CY')
  const manifest = getCountryTechManifest('CY')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
