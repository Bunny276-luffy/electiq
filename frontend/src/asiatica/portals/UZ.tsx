import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #27: Uzbekistan (UZ)
 */
export default function PortalUZ() {
  const country = getCountryByIso2('UZ')
  const manifest = getCountryTechManifest('UZ')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
