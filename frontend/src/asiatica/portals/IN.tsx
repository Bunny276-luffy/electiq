import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #01: India (IN)
 */
export default function PortalIN() {
  const country = getCountryByIso2('IN')
  const manifest = getCountryTechManifest('IN')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
