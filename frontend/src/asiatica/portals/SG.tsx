import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #19: Singapore (SG)
 */
export default function PortalSG() {
  const country = getCountryByIso2('SG')
  const manifest = getCountryTechManifest('SG')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
