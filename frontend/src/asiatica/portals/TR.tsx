import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #31: Türkiye (TR)
 */
export default function PortalTR() {
  const country = getCountryByIso2('TR')
  const manifest = getCountryTechManifest('TR')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
