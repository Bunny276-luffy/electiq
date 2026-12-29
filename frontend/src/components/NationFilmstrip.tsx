import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ALL_COUNTRIES, SUBREGIONS } from '../data/electoralData'
import { getCountryArt } from '../data/countryArtManifest'
import { useAtlasStore } from '../store/useAtlasStore'
import { playCurtainWhoosh } from '../utils/webAudio'
import type { CountryRecord } from '../types/electiq'

interface NationFilmstripProps {
  current: CountryRecord
}

/**
 * Curated icons spanning all 5 UN Asian sub-regions for vivid visual diversity.
 */
const PREFERRED_PICKS: Record<string, string[]> = {
  'South Asia': ['IN', 'BT', 'MV', 'LK'],
  'East Asia': ['JP', 'KR', 'MN', 'CN'],
  'Southeast Asia': ['ID', 'SG', 'VN', 'TH'],
  'Central Asia': ['KZ', 'UZ', 'KG', 'TJ'],
  'West Asia': ['SA', 'JO', 'GE', 'TR'],
}

export function NationFilmstrip({ current }: NationFilmstripProps) {
  const triggerWipe = useAtlasStore((s) => s.triggerWipe)

  const diverseFive = useMemo(() => {
    const picks: CountryRecord[] = []
    for (const sr of SUBREGIONS) {
      const candidates = (PREFERRED_PICKS[sr] ?? []).filter((iso) => iso !== current.iso2)
      const chosen =
        candidates
          .map((iso) => ALL_COUNTRIES.find((c) => c.iso2 === iso))
          .find((c): c is CountryRecord => Boolean(c)) ??
        ALL_COUNTRIES.find((c) => c.subregion === sr && c.iso2 !== current.iso2)
      if (chosen) picks.push(chosen)
    }
    return picks.slice(0, 5)
  }, [current.iso2])

  return (
    <section className="huxley-filmstrip-section" aria-label="Continue exploring neighboring Asian nations">
      <div className="huxley-filmstrip-head">
        <div>
          <span className="huxley-rail-index">ACROSS ALL 5 SUB-REGIONS</span>
          <h3 className="huxley-filmstrip-title">Continue the Atlas</h3>
        </div>
        <Link to="/#directory" className="huxley-ghost-link huxley-all48-link">
          All 48 Sovereign States <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className="huxley-filmstrip-row">
        {diverseFive.map((c, idx) => {
          const art = getCountryArt(c)
          const img = c.specialty?.photo_url ?? c.images.landmark.url
          const label = c.specialty?.title ?? c.capital
          return (
            <Link
              key={c.iso2}
              to={`/country/${c.iso2}`}
              className="huxley-strip-card"
              style={{ '--strip-accent': art.accentDark } as React.CSSProperties}
              onClick={() => {
                triggerWipe(art.wipeStyle, art.accentLight, art.secondaryHex, c.name)
                playCurtainWhoosh()
              }}
            >
              <img src={img} alt={c.name} loading="lazy" className="huxley-strip-img" />
              <div className="huxley-strip-vignette" aria-hidden="true" />
              <div className="huxley-strip-meta">
                <span className="huxley-strip-num tabular-nums">0{idx + 1} · {c.subregion.toUpperCase()}</span>
                <div className="huxley-strip-name">{c.name}</div>
                <div className="huxley-strip-sub">{c.native_name} · {label}</div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
