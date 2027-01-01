import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #22: Myanmar (MM)
 */
export default function PortalMM() {
  const country = getCountryByIso2('MM')
  const manifest = getCountryTechManifest('MM')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
