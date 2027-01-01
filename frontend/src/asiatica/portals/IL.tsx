import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #44: Israel (IL)
 */
export default function PortalIL() {
  const country = getCountryByIso2('IL')
  const manifest = getCountryTechManifest('IL')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
