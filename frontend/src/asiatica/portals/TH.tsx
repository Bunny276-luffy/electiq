import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #16: Thailand (TH)
 */
export default function PortalTH() {
  const country = getCountryByIso2('TH')
  const manifest = getCountryTechManifest('TH')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
