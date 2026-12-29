interface FilmProgressRailProps {
  chapters: Array<{ id: string; num: string; label: string }>
  activeId: string
  onJump: (id: string) => void
}

/**
 * Compact vertical Right-Edge Film Progress Rail (numeric ticks 01–04 + hover-only tooltip).
 * Never overlaps card text or photography!
 */
export function FilmProgressRail({ chapters, activeId, onJump }: FilmProgressRailProps) {
  return (
    <nav className="film-progress-rail" aria-label="Country exhibition film acts">
      {chapters.map((ch) => {
        const active = ch.id === activeId
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => onJump(ch.id)}
            className={`film-rail-tick ${active ? 'is-active' : ''}`}
            aria-current={active ? 'location' : undefined}
            aria-label={ch.label}
            title={ch.label}
          >
            <span className="film-rail-tooltip">{ch.label}</span>
            <span className="film-rail-num tabular-nums">{ch.num}</span>
            <span className="film-rail-bar" aria-hidden="true" />
          </button>
        )
      })}
    </nav>
  )
}
