import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #04: Sri Lanka (LK)
 */
export default function PortalLK() {
  const country = getCountryByIso2('LK')
  const manifest = getCountryTechManifest('LK')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
