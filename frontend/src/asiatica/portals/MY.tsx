import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #18: Malaysia (MY)
 */
export default function PortalMY() {
  const country = getCountryByIso2('MY')
  const manifest = getCountryTechManifest('MY')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
