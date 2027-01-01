import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #48: Azerbaijan (AZ)
 */
export default function PortalAZ() {
  const country = getCountryByIso2('AZ')
  const manifest = getCountryTechManifest('AZ')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
