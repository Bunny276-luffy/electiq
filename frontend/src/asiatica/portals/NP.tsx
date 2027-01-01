import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #02: Nepal (NP)
 */
export default function PortalNP() {
  const country = getCountryByIso2('NP')
  const manifest = getCountryTechManifest('NP')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
