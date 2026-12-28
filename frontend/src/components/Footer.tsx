import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div style={{ maxWidth: 620 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: 'var(--atlas-ivory)', marginBottom: 6 }}>
            ElectIQ — <span style={{ color: 'var(--atlas-gold)', fontStyle: 'italic' }}>The Living Atlas</span>
          </div>
          <p style={{ lineHeight: 1.65 }}>
            Digital museum and constitutional atlas covering all 48 sovereign Asian states (47 UN Member States plus
            State of Palestine). Data curated from IPU Parline (CC BY-NC-SA 4.0), Wikidata (CC0 1.0), Natural Earth
            50m boundaries, International IDEA references, and HTTP-verified Wikimedia Commons assets (see repository{' '}
            <code>CREDITS.md</code> for complete photographer &amp; license attributions).
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/" style={{ color: 'var(--atlas-gold)' }}>Atlas Entrance (48 Nations)</Link>
          <Link to="/knowledge" style={{ color: 'var(--atlas-ivory)' }}>48-Flag Governance Cluster &amp; Quiz</Link>
          <Link to="/presentation" style={{ color: 'var(--atlas-ivory)' }}>Cinematic Presentation Deck</Link>
          <p style={{ fontSize: '0.75rem', opacity: 0.65, marginTop: 4 }}>
            Always verify voter procedures with official national election authorities.
          </p>
        </div>
      </div>
    </footer>
  )
}
