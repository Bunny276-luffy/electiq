import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #08: Afghanistan (AF)
 */
export default function PortalAF() {
  const country = getCountryByIso2('AF')
  const manifest = getCountryTechManifest('AF')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
