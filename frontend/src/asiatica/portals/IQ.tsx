import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #41: Iraq (IQ)
 */
export default function PortalIQ() {
  const country = getCountryByIso2('IQ')
  const manifest = getCountryTechManifest('IQ')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
