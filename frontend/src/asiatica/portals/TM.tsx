import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #28: Turkmenistan (TM)
 */
export default function PortalTM() {
  const country = getCountryByIso2('TM')
  const manifest = getCountryTechManifest('TM')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
