import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #35: Oman (OM)
 */
export default function PortalOM() {
  const country = getCountryByIso2('OM')
  const manifest = getCountryTechManifest('OM')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
