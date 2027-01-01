import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #40: Syria (SY)
 */
export default function PortalSY() {
  const country = getCountryByIso2('SY')
  const manifest = getCountryTechManifest('SY')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
