import { useId, useState } from 'react'
import { lookup, toggleItem, useMerkliste } from '../../lib/merkliste'

const shape = 'M12 20.6 4.3 13a5 5 0 0 1 0-7.1 5 5 0 0 1 7.1 0l.6.6.6-.6a5 5 0 0 1 7.1 7.1Z'

export function HeartIcon({ className = 'h-5 w-5' }) {
  const clip = useId()
  return (
    <svg viewBox="0 0 24 24" className={`heart ${className}`} aria-hidden="true" fill="none">
      <clipPath id={clip}><path d={shape} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <g className="heart__liquid" fill="#EED9A4">
          <path className="heart__wave" d="M-2 1q6-3.4 12 0t12 0 12 0 12 0 12 0V30H-2Z" />
        </g>
      </g>
      <path d={shape} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

// Merken als „liquid heart“: das Herz läuft von unten mit Gold voll. Echter Zustand über aria-pressed.
export default function Heart({ id, className = '' }) {
  const saved = useMerkliste().includes(id)
  const [pour, setPour] = useState(false)
  const item = lookup(id)

  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      aria-pressed={saved}
      aria-label={`${item.name} merken`}
      title={saved ? 'Von der Merkliste nehmen' : 'Auf die Merkliste'}
      data-pour={pour}
      onClick={() => { toggleItem(id); setPour(!saved); if (!saved) window.setTimeout(() => setPour(false), 1100) }}
    >
      <HeartIcon />
    </button>
  )
}
