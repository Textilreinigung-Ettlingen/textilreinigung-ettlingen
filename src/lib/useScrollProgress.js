import { useEffect, useRef } from 'react'

// Schreibt den Fortschritt (0..1) eines Elements direkt per Rückruf, ohne React-Render je Scrollschritt.
// Natives Scrollen bleibt unangetastet.
export function useScrollProgress(ref, fn, onChange) {
  const latest = useRef({ fn, onChange })
  latest.current = { fn, onChange }
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const element = ref.current
      if (!element) return
      latest.current.onChange(Math.min(1, Math.max(0, latest.current.fn(element.getBoundingClientRect(), window.innerHeight))))
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', request); window.removeEventListener('resize', request) }
  }, [ref])
}
