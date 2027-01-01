import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #20: Philippines (PH)
 */
export default function PortalPH() {
  const country = getCountryByIso2('PH')
  const manifest = getCountryTechManifest('PH')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
