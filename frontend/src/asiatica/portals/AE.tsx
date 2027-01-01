import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #33: United Arab Emirates (AE)
 */
export default function PortalAE() {
  const country = getCountryByIso2('AE')
  const manifest = getCountryTechManifest('AE')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
