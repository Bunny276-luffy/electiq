import { ChevronDown, ExternalLink, FileCheck2 } from 'lucide-react'
import { formatVerifiedDate } from '../data/electoralData'
import type { SourceCitation } from '../types/electiq'

interface SourcesListProps {
  sources: SourceCitation[]
  dataNotes?: string[]
  ipuSnapshotDate?: string | null
}

/**
 * Clean collapsible footer drawer keeping official legal citations & verification dates
 * accessible without cluttering the main visual story flow.
 */
export function SourcesList({ sources, dataNotes = [], ipuSnapshotDate }: SourcesListProps) {
  const verifiedLabel = formatVerifiedDate()
  const cleanNotes = dataNotes.filter((n) => !/wikidata p150/i.test(n))

  return (
    <details className="story-details sources-drawer" style={{ marginTop: 36 }}>
      <summary className="sources-drawer-summary">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <FileCheck2 size={15} style={{ color: 'var(--country-primary)' }} aria-hidden="true" />
          <strong>Official Sources &amp; Verified Notes (Dec 2026)</strong>
          <span className="story-pill-badge tabular-nums">{sources.length} sources</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>

      <div className="sources-drawer-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text)' }}>{verifiedLabel}</strong>
          {ipuSnapshotDate && <span>· Latest IPU snapshot: {ipuSnapshotDate}</span>}
        </div>

        <ul className="sources-list" style={{ margin: '12px 0 0' }}>
          {sources.map((src) => (
            <li key={`${src.label}-${src.url}`}>
              <a href={src.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={13} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{src.label}</span>
              </a>
            </li>
          ))}
        </ul>

        {cleanNotes.length > 0 && (
          <ul style={{ margin: '14px 0 0', paddingLeft: 18, display: 'grid', gap: 6, fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
            {cleanNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        )}
      </div>
    </details>
  )
}
