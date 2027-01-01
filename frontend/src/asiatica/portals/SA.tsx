import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #32: Saudi Arabia (SA)
 */
export default function PortalSA() {
  const country = getCountryByIso2('SA')
  const manifest = getCountryTechManifest('SA')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
