import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #25: Timor-Leste (TL)
 */
export default function PortalTL() {
  const country = getCountryByIso2('TL')
  const manifest = getCountryTechManifest('TL')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
