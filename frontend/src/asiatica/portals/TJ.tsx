import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #30: Tajikistan (TJ)
 */
export default function PortalTJ() {
  const country = getCountryByIso2('TJ')
  const manifest = getCountryTechManifest('TJ')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
