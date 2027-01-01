import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #07: Pakistan (PK)
 */
export default function PortalPK() {
  const country = getCountryByIso2('PK')
  const manifest = getCountryTechManifest('PK')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
