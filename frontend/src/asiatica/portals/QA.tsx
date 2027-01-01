import { getCountryByIso2 } from '../../data/electoralData'
import { getCountryTechManifest } from '../../data/asia48TechManifest'
import { AsiaticaCountryPortal } from '../AsiaticaCountryPortal'

/**
 * ASIATICA // 48 — Dedicated Lazy Chunk #34: Qatar (QA)
 */
export default function PortalQA() {
  const country = getCountryByIso2('QA')
  const manifest = getCountryTechManifest('QA')
  if (!country) return null
  return <AsiaticaCountryPortal country={country} manifest={manifest} />
}
