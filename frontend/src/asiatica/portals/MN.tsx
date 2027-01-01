import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #14: Mongolia (MN)
 */
export default function PortalMN() {
  const country = getCountryByIso2('MN')
  const manifest = getCountryTechManifest('MN')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
