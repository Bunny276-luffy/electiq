import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #05: Maldives (MV)
 */
export default function PortalMV() {
  const country = getCountryByIso2('MV')
  const manifest = getCountryTechManifest('MV')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
