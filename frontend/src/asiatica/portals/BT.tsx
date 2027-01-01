import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #03: Bhutan (BT)
 */
export default function PortalBT() {
  const country = getCountryByIso2('BT')
  const manifest = getCountryTechManifest('BT')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
