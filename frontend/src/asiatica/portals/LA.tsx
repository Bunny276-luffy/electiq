import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #23: Laos (LA)
 */
export default function PortalLA() {
  const country = getCountryByIso2('LA')
  const manifest = getCountryTechManifest('LA')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
