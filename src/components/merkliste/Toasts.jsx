import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { dismissToast, useToasts } from '../../lib/merkliste'
import { reducedMotion } from '../../lib/prefs'

// Toast stack: neue Meldungen legen sich vor die älteren. Beim Überfahren oder Fokussieren fächert der
// Stapel auf und die Uhr hält an. Wegwischen nach unten oder über den Schließen-Knopf.
// Der Behälter selbst nimmt keine Klicks an und steht mittig, damit der Pauseschalter der Bühne frei bleibt.
export default function Toasts({ className = 'fixed bottom-20 right-4 z-[70] lg:bottom-6 lg:right-1/2 lg:translate-x-1/2' }) {
  const items = useToasts()
  const [open, setOpen] = useState(false)
  useEffect(() => { if (!items.length) setOpen(false) }, [items.length])

  return (
    <div className={`${className} pointer-events-none w-[min(24rem,calc(100vw-2rem))]`}>
      <ol
        role="status"
        aria-live="polite"
        className="relative h-16"
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
      >
        {items.map((item, index) => <Toast key={item.id} item={item} index={index} open={open} />)}
      </ol>
    </div>
  )
}

function Toast({ item, index, open }) {
  const ref = useRef(null)
  const drag = useRef(null)
  const [shown, setShown] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => { const frame = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(frame) }, [])
  useEffect(() => {
    if (open || leaving) return undefined
    const timer = window.setTimeout(() => setLeaving(true), 5200)
    return () => window.clearTimeout(timer)
  }, [open, leaving])
  useEffect(() => {
    if (!leaving) return undefined
    const timer = window.setTimeout(() => dismissToast(item.id), reducedMotion() ? 0 : 260)
    return () => window.clearTimeout(timer)
  }, [leaving, item.id])

  const rest = open ? `translateY(${-index * 4.6}rem)` : `translateY(${-index * 0.6}rem) scale(${1 - index * 0.045})`
  const transform = !shown || leaving ? 'translateY(130%)' : rest

  function onPointerDown(event) {
    if (event.target.closest('button')) return
    drag.current = { y: event.clientY, t: event.timeStamp, dy: 0, speed: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
    ref.current.style.transition = 'none'
  }
  function onPointerMove(event) {
    const d = drag.current
    if (!d) return
    const dy = event.clientY - d.y
    d.speed = (dy - d.dy) / Math.max(1, event.timeStamp - d.t)
    d.dy = dy
    d.t = event.timeStamp
    ref.current.style.transform = `translateY(calc(${open ? -index * 4.6 : -index * 0.6}rem + ${dy > 0 ? dy : dy * 0.15}px))`
  }
  function onPointerUp(event) {
    const d = drag.current
    if (!d) return
    drag.current = null
    const speed = event.timeStamp - d.t > 60 ? 0 : d.speed
    ref.current.style.transition = ''
    ref.current.style.transform = transform
    if (event.type !== 'pointercancel' && speed > -0.2 && (d.dy > 34 || speed > 0.5)) setLeaving(true)
  }

  return (
    <li
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      style={{ transform, zIndex: 10 - index, opacity: leaving || !shown ? 0 : index > 2 && !open ? 0 : 1, touchAction: 'none' }}
      className="on-stage pointer-events-auto absolute inset-x-0 bottom-0 flex min-h-16 before:absolute before:inset-x-0 before:-top-3 before:h-3 select-none items-center gap-2 rounded-panel border border-cream/20 bg-ink-700 py-2 pl-4 pr-2 shadow-premium [transition:transform_400ms_var(--ease-out),opacity_260ms_ease]"
    >
      <svg viewBox="0 0 24 24" className="tick tick--now h-5 w-5 shrink-0 text-ok" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength="1" d="m5 12.5 4.4 4.5L19 7.5" /></svg>
      <span className="min-w-0 flex-1 text-[0.9375rem] leading-snug">{item.text}</span>
      {item.undo && (
        <button type="button" className="min-h-11 rounded-full px-3 text-[0.9375rem] font-medium text-gold-light" onClick={() => { item.undo(); setLeaving(true) }}>
          Rückgängig
        </button>
      )}
      <button type="button" className="icon-btn" aria-label="Meldung schließen" onClick={() => setLeaving(true)}><X className="h-4 w-4" aria-hidden="true" /></button>
    </li>
  )
}
