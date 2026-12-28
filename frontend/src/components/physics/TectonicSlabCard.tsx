import { useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { useMotion } from '../../context/MotionContext'

interface TectonicSlabCardProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

/**
 * STATE 4 — SOLID: Weighted 3D rigid architectural slab with crisp beveled specular
 * edges and cursor-reactive inertia tilt; flat & calm under Motion: Reduced.
 */
export function TectonicSlabCard({ children, className = '', style }: TectonicSlabCardProps) {
  const { reduced } = useMotion()
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50, active: false })

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / Math.max(1, rect.width)
    const py = (e.clientY - rect.top) / Math.max(1, rect.height)
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 8,
      sx: px * 100,
      sy: py * 100,
      active: true,
    })
  }

  return (
    <div
      className={`tectonic-slab ${tilt.active && !reduced ? 'is-tilted' : ''} ${className}`}
      data-physics-state="solid"
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, sx: 50, sy: 50, active: false })}
      style={{
        transform:
          reduced || !tilt.active
            ? undefined
            : `perspective(850px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(2px)`,
        ...({ '--spec-x': `${tilt.sx}%`, '--spec-y': `${tilt.sy}%` } as CSSProperties),
        ...style,
      }}
    >
      <div className="tectonic-specular" aria-hidden="true" />
      <div className="tectonic-content">{children}</div>
    </div>
  )
}
