import { ExternalLink, FileCheck2, Info } from 'lucide-react'
import { formatVerifiedDate } from '../data/electoralData'
import type { SourceCitation } from '../types/electiq'

interface SourcesListProps {
  sources: SourceCitation[]
  dataNotes?: string[]
  ipuSnapshotDate?: string | null
}

export function SourcesList({ sources, dataNotes = [], ipuSnapshotDate }: SourcesListProps) {
  const verifiedLabel = formatVerifiedDate()
  return (
    <div className="editorial-bento" style={{ marginTop: 36 }}>
      <section className="bento-cell span-2" aria-label="Verified Sources">
        <div className="eyebrow-ink" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <FileCheck2 size={13} aria-hidden="true" /> Sources &amp; Provenance ({sources.length})
        </div>
        <h3 className="bento-title">Verified Statutory &amp; Open-Data Citations</h3>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 16,
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
          }}
        >
          <span
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              border: '1px solid var(--border-strong)',
              color: 'var(--text)',
              fontWeight: 600,
            }}
          >
            {verifiedLabel}
          </span>
          {ipuSnapshotDate && (
            <span className="tabular-nums" style={{ padding: '3px 0' }}>
              Latest IPU chamber snapshot: <strong style={{ color: 'var(--text)' }}>{ipuSnapshotDate}</strong>
            </span>
          )}
        </div>
        <ul className="sources-list">
          {sources.map((src) => (
            <li key={`${src.label}-${src.url}`}>
              <a href={src.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{src.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="bento-cell" aria-label="Data Transparency Notes">
        <div className="eyebrow-ink" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Info size={13} aria-hidden="true" /> Provenance Notes
        </div>
        <h3 className="bento-title">Transparency Ledger</h3>
        {dataNotes.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            No statutory discrepancies flagged against the cached IPU Parline and Wikidata snapshots.
          </p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 8, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
            {dataNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
