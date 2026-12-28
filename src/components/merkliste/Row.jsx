import { useRef, useState } from 'react'
import { ChevronDown, ChevronUp, GripVertical, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { closePanel, lookup, moveItem, removeItem } from '../../lib/merkliste'
import { reducedMotion } from '../../lib/prefs'

// Ein Eintrag der Merkliste. Drei Gesten, jede mit Knopf als Alternative:
//  - nach links wischen entfernt (swipe action), danach schließt sich die Lücke (delete collapse)
//  - am Griff ziehen sortiert um (drag lift), Klick auf den Griff öffnet „Nach oben / Nach unten“
export default function Row({ id, index, count, lift, onLift, onDrop, shift }) {
  const item = lookup(id)
  const card = useRef(null)
  const swipe = useRef(null)
  const drag = useRef(null)
  const [gone, setGone] = useState(false)
  const [sorting, setSorting] = useState(false)

  function leave(from = 0) {
    const element = card.current
    if (!reducedMotion()) element.animate([{ transform: `translateX(${from}px)` }, { transform: 'translateX(-104%)' }], { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' })
    setGone(true)
    window.setTimeout(() => removeItem(id), reducedMotion() ? 0 : 290)
  }

  /* Wischen: 1:1 am Finger, nach rechts mit Widerstand */
  function swipeStart(event) {
    if (event.target.closest('button, a') || event.button > 0) return
    swipe.current = { x: event.clientX, y: event.clientY, dx: 0, t: event.timeStamp, speed: 0, active: false }
  }
  function swipeMove(event) {
    const s = swipe.current
    if (!s) return
    const dx = event.clientX - s.x
    if (!s.active) {
      if (Math.abs(event.clientY - s.y) > 10) { swipe.current = null; return }
      if (Math.abs(dx) < 8) return
      s.active = true
      card.current.setPointerCapture(event.pointerId)
      card.current.style.transition = 'none'
    }
    s.speed = (dx - s.dx) / Math.max(1, event.timeStamp - s.t)
    s.dx = dx
    s.t = event.timeStamp
    card.current.style.transform = `translateX(${dx < 0 ? dx : dx * 0.18}px)`
  }
  function swipeEnd(event) {
    const s = swipe.current
    swipe.current = null
    if (!s?.active) return
    const speed = event.timeStamp - s.t > 60 ? 0 : s.speed
    card.current.style.transition = ''
    card.current.style.transform = ''
    const far = s.dx < -card.current.offsetWidth * 0.4
    if (event.type !== 'pointercancel' && speed < 0.2 && (far || speed < -0.5)) leave(s.dx)
  }

  /* Ziehen am Griff */
  function dragStart(event) {
    if (event.button > 0) return
    drag.current = { y: event.clientY, moved: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function dragMove(event) {
    const d = drag.current
    if (!d) return
    const dy = event.clientY - d.y
    if (!d.moved && Math.abs(dy) < 5) return
    d.moved = true
    onLift(index, dy)
  }
  function dragEnd(event) {
    const d = drag.current
    drag.current = null
    if (d?.moved) onDrop(event.type === 'pointercancel')
  }
  function onKey(event) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    moveItem(index, index + step)
  }

  const lifted = lift?.index === index
  return (
    <li
      data-row
      className="fold relative"
      data-open={!gone}
      style={{
        transform: lifted ? `translateY(${lift.dy}px) scale(1.02)` : shift ? `translateY(${shift}px)` : undefined,
        zIndex: lifted ? 5 : undefined,
        transition: lifted ? 'none' : undefined,
      }}
    >
      <div className={`relative rounded-field [transition:transform_220ms_var(--ease-out)] ${lifted ? 'shadow-premium' : ''}`}>
        <div aria-hidden="true" className="absolute inset-y-px right-0 flex w-1/2 items-center justify-end gap-2 rounded-field bg-warn/20 pr-5 text-sm font-medium text-warn">
          Entfernen <Trash2 className="h-4 w-4" />
        </div>
        <div
          ref={card}
          onPointerDown={swipeStart}
          onPointerMove={swipeMove}
          onPointerUp={swipeEnd}
          onPointerCancel={swipeEnd}
          className={`relative touch-pan-y select-none border-b border-cream/12 bg-ink-800 [transition:transform_260ms_var(--ease-out),background-color_220ms_ease] ${lifted ? 'rounded-field !bg-ink-700' : ''}`}
        >
          <div className="flex items-center gap-1 py-1.5">
            <button
              type="button"
              className="icon-btn cursor-grab touch-none text-cream/60 active:cursor-grabbing"
              aria-label={`${item.name} verschieben, Position ${index + 1} von ${count}`}
              aria-expanded={sorting}
              onPointerDown={dragStart}
              onPointerMove={dragMove}
              onPointerUp={dragEnd}
              onPointerCancel={dragEnd}
              onKeyDown={onKey}
              onClick={() => setSorting((v) => !v)}
            >
              <GripVertical className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1 py-1.5">
              <Link to={item.to} onClick={closePanel} className="block font-medium leading-snug text-cream hover:text-gold-light">{item.name}</Link>
              <span className="num mt-0.5 block text-sm text-cream/75">{item.price}</span>
            </div>
            <button type="button" className="icon-btn text-cream/70" aria-label={`${item.name} entfernen`} onClick={() => leave()}>
              <Trash2 className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
            </button>
          </div>
          <div className="fold" data-open={sorting} aria-hidden={!sorting}>
            <div className="flex gap-2 pl-11">
              <button type="button" tabIndex={sorting ? 0 : -1} disabled={index === 0} onClick={() => moveItem(index, index - 1)} className="mb-3 inline-flex min-h-11 items-center gap-1 rounded-full border border-cream/25 px-4 text-sm font-medium disabled:opacity-40"><ChevronUp className="h-4 w-4" aria-hidden="true" />Nach oben</button>
              <button type="button" tabIndex={sorting ? 0 : -1} disabled={index === count - 1} onClick={() => moveItem(index, index + 1)} className="mb-3 inline-flex min-h-11 items-center gap-1 rounded-full border border-cream/25 px-4 text-sm font-medium disabled:opacity-40"><ChevronDown className="h-4 w-4" aria-hidden="true" />Nach unten</button>
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}
