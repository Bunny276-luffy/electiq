import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #24: Brunei (BN)
 */
export default function PortalBN() {
  const country = getCountryByIso2('BN')
  const manifest = getCountryTechManifest('BN')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
