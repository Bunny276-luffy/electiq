import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div style={{ maxWidth: 620 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: 'var(--atlas-ivory)', marginBottom: 6 }}>
            ElectIQ — <span style={{ color: 'var(--atlas-gold)', fontStyle: 'italic' }}>{t('footer_tagline')}</span>
          </div>
          <p style={{ lineHeight: 1.65 }}>
            {t('footer_about')} (<code>CREDITS.md</code>)
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/" style={{ color: 'var(--atlas-gold)' }}>{t('nav_atlas')} <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>(48)</span></Link>
          <Link to="/knowledge" style={{ color: 'var(--atlas-ivory)' }}>{t('nav_knowledge')} <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>(48)</span></Link>
          <p style={{ fontSize: '0.75rem', opacity: 0.65, marginTop: 4 }}>
            {t('footer_verify')}
          </p>
        </div>
      </div>
    </footer>
  )
}
