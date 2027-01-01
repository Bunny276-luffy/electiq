import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #47: Armenia (AM)
 */
export default function PortalAM() {
  const country = getCountryByIso2('AM')
  const manifest = getCountryTechManifest('AM')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
