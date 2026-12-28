import { useId, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import { useMotion } from '../context/MotionContext'

export interface DrawerItem {
  id: string
  eyebrow?: string
  title: string
  summary?: string
  content: ReactNode
}

interface ConstitutionalDrawerProps {
  items: DrawerItem[]
  defaultOpenId?: string | null
  label?: string
}

export function ConstitutionalDrawer({
  items,
  defaultOpenId = null,
  label = 'Constitutional detail drawers',
}: ConstitutionalDrawerProps) {
  const { reduced } = useMotion()
  const baseId = useId()
  const [openId, setOpenId] = useState<string | null>(defaultOpenId)

  return (
    <div
      role="region"
      aria-label={label}
      style={{
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      {items.map((item, idx) => {
        const isOpen = openId === item.id
        const panelId = `${baseId}-panel-${item.id}`
        const triggerId = `${baseId}-btn-${item.id}`
        return (
          <div
            key={item.id}
            style={{
              borderTop: idx === 0 ? 'none' : '1px solid var(--border)',
            }}
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              style={{
                width: '100%',
                border: 'none',
                background: isOpen ? 'var(--bg-elevated)' : 'transparent',
                padding: '18px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease',
              }}
            >
              <div style={{ minWidth: 0 }}>
                {item.eyebrow && (
                  <div className="eyebrow-ink" style={{ marginBottom: 4 }}>
                    {item.eyebrow}
                  </div>
                )}
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, color: 'var(--text)', lineHeight: 1.15 }}>
                  {item.title}
                </div>
                {item.summary && !isOpen && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {item.summary}
                  </div>
                )}
              </div>
              <motion.span
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
                style={{
                  flexShrink: 0,
                  width: 30,
                  height: 30,
                  borderRadius: 999,
                  border: '1px solid var(--border-strong)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: isOpen ? 'var(--country-primary)' : 'var(--text-muted)',
                }}
                aria-hidden="true"
              >
                <ChevronDown size={15} />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={reduced ? undefined : { height: 0, opacity: 0 }}
                  animate={reduced ? undefined : { height: 'auto', opacity: 1 }}
                  exit={reduced ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  style={{ overflow: 'hidden', background: 'var(--bg-elevated)' }}
                >
                  <div style={{ padding: '0 16px 22px', fontSize: '0.92rem', lineHeight: 1.68, color: 'var(--text-muted)' }}>
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
