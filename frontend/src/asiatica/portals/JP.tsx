import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #10: Japan (JP)
 */
export default function PortalJP() {
  const country = getCountryByIso2('JP')
  const manifest = getCountryTechManifest('JP')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
