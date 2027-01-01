import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #13: North Korea (KP)
 */
export default function PortalKP() {
  const country = getCountryByIso2('KP')
  const manifest = getCountryTechManifest('KP')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
