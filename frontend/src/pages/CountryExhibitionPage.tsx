import { Suspense } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getCountryByIso2 } from '../data/electoralData'
import { getLazyPortal } from '../asiatica/lazyPortalRegistry'

/**
 * ASIATICA // 48 — Dynamic Lazy Country Portal Route Dispatcher.
 * Loads each sovereign nation's dedicated code-split React.lazy() chunk
 * containing its 5-View Spatial Anthology (View 01 Intro -> View 05 Almanac).
 */
export function CountryExhibitionPage() {
  const { iso2 } = useParams<{ iso2: string }>()
  const country = getCountryByIso2(iso2)
  const LazyPortal = getLazyPortal(iso2)

  if (!country || !LazyPortal) {
    return (
      <div className="container" style={{ padding: '120px 24px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.6rem', marginBottom: 12 }}>
          Country Not Found
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          No sovereign Asian state matches ISO code “{iso2}”.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={15} aria-hidden="true" /> Return to ASIATICA // 48
        </Link>
      </div>
    )
  }

  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '85vh',
            display: 'grid',
            placeItems: 'center',
            color: 'var(--text-muted)',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: '0.8rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          Loading {country.name} Sanctuary…
        </div>
      }
    >
      <LazyPortal />
    </Suspense>
  )
}
