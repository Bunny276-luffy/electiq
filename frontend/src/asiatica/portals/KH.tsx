import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #21: Cambodia (KH)
 */
export default function PortalKH() {
  const country = getCountryByIso2('KH')
  const manifest = getCountryTechManifest('KH')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
