import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #39: Lebanon (LB)
 */
export default function PortalLB() {
  const country = getCountryByIso2('LB')
  const manifest = getCountryTechManifest('LB')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
