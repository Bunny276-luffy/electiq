import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { ALL_COUNTRIES } from '../data/electoralData'

const CURATED_ISOS = ['IN', 'JP', 'CN', 'KZ', 'BT', 'ID', 'LK', 'UZ', 'TR', 'KR', 'MY', 'OM']

export function ArchitecturalGalleryStrip() {
  const exhibits = CURATED_ISOS.map((iso) => ALL_COUNTRIES.find((c) => c.iso2 === iso)).filter(
    (c): c is NonNullable<typeof c> => Boolean(c)
  )

  return (
    <section className="gallery-section" aria-labelledby="gallery-heading">
      <div className="container" style={{ marginBottom: 32 }}>
        <div className="atlas-section-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="eyebrow">Plate III · Civic Architecture</div>
            <h2 id="gallery-heading" className="atlas-section-title">
              Chambers of Deliberation
            </h2>
            <p style={{ color: 'var(--atlas-ivory-muted)', maxWidth: 600, marginTop: 10, fontSize: '0.94rem' }}>
              A horizontal architectural exhibition across South, East, Southeast, Central, and West Asia. Every
              photograph is HTTP-verified from Wikimedia Commons with full author and license attribution.
            </p>
          </div>
          <Link to="/knowledge" className="btn btn-ghost-ivory btn-sm">
            Explore 48-Flag Cluster <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="gallery-track" role="list" aria-label="Asian parliament architectural exhibition">
        {exhibits.map((c, idx) => {
          const isTall = idx % 3 === 0
          const isOffset = idx % 2 === 1
          return (
            <motion.article
              key={c.iso2}
              role="listitem"
              className={`gallery-placard ${isTall ? 'tall' : ''} ${isOffset ? 'offset' : ''}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: Math.min(idx * 0.04, 0.25) }}
            >
              <Link to={`/country/${c.iso2}`} style={{ display: 'block' }}>
                <div className="gallery-photo-frame">
                  <img
                    src={c.images.landmark.url}
                    alt={c.images.landmark.label ?? `${c.name} civic landmark`}
                    loading="lazy"
                  />
                </div>
              </Link>
              <div className="gallery-meta">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <img
                      src={c.images.flag.url}
                      alt=""
                      style={{ width: 22, height: 14, objectFit: 'cover', borderRadius: 2 }}
                    />
                    <Link
                      to={`/country/${c.iso2}`}
                      style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600 }}
                    >
                      {c.name}
                    </Link>
                  </div>
                  <span style={{ fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--atlas-gold)' }}>
                    {c.subregion}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--atlas-ivory-muted)', marginTop: 4 }}>
                  {c.images.landmark.label ?? `${c.capital} civic landmark`}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--atlas-ivory-subtle)', marginTop: 6 }}>
                  Photo: {c.images.landmark.photographer_or_author} · {c.images.landmark.license}
                </div>
              </div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
