import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #26: Kazakhstan (KZ)
 */
export default function PortalKZ() {
  const country = getCountryByIso2('KZ')
  const manifest = getCountryTechManifest('KZ')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
