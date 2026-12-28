import { useEffect, useRef } from 'react'
import { reducedMotion } from '../../lib/prefs'

// Text decode für kleine Bildunterschriften der Bühne: beim Wechsel ordnen sich die Buchstaben neu.
// Der echte Text steht immer lesbar daneben für Hilfstechnik, die Breite bleibt reserviert.
const glyphs = 'abcdefghiklmnoprstuvwz'

export default function Decode({ text, className = '' }) {
  const ref = useRef(null)
  const first = useRef(true)
  const initial = useRef(text) // React lässt diesen Text danach in Ruhe, sonst blitzt das Ergebnis vor dem Wechsel auf

  useEffect(() => {
    const element = ref.current
    if (first.current || reducedMotion()) { first.current = false; element.textContent = text; return undefined }
    const started = performance.now()
    const duration = Math.min(620, 220 + text.length * 14)
    let frame = 0
    let last = 0
    const tick = (now) => {
      frame = requestAnimationFrame(tick)
      if (now - last < 38) return
      last = now
      const done = Math.min(1, (now - started) / duration) * text.length
      element.textContent = [...text].map((char, i) => (i < done || !/\p{L}/u.test(char) ? char : glyphs[Math.floor(Math.random() * glyphs.length)])).join('')
      if (done >= text.length) cancelAnimationFrame(frame)
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); element.textContent = text }
  }, [text])

  if (typeof window === 'undefined') return <span className={className}>{text}</span>

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible">{text}</span>
      <span aria-hidden="true" ref={ref} className="absolute inset-0 overflow-hidden whitespace-nowrap">{initial.current}</span>
    </span>
  )
}
