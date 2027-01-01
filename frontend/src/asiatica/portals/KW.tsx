import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #36: Kuwait (KW)
 */
export default function PortalKW() {
  const country = getCountryByIso2('KW')
  const manifest = getCountryTechManifest('KW')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
