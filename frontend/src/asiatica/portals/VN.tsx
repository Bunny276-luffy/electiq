import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #17: Vietnam (VN)
 */
export default function PortalVN() {
  const country = getCountryByIso2('VN')
  const manifest = getCountryTechManifest('VN')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
