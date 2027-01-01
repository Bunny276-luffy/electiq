import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #12: South Korea (KR)
 */
export default function PortalKR() {
  const country = getCountryByIso2('KR')
  const manifest = getCountryTechManifest('KR')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
