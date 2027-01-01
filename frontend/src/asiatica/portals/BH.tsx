import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #37: Bahrain (BH)
 */
export default function PortalBH() {
  const country = getCountryByIso2('BH')
  const manifest = getCountryTechManifest('BH')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
