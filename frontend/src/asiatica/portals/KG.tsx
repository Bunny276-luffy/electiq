import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #29: Kyrgyzstan (KG)
 */
export default function PortalKG() {
  const country = getCountryByIso2('KG')
  const manifest = getCountryTechManifest('KG')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
