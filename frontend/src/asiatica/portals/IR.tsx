import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #09: Iran (IR)
 */
export default function PortalIR() {
  const country = getCountryByIso2('IR')
  const manifest = getCountryTechManifest('IR')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
