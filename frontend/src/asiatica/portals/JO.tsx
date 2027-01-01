import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #38: Jordan (JO)
 */
export default function PortalJO() {
  const country = getCountryByIso2('JO')
  const manifest = getCountryTechManifest('JO')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
