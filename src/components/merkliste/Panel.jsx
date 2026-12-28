import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Mail, X } from 'lucide-react'
import Row from './Row'
import Toasts from './Toasts'
import { asText, clearItems, closePanel, moveItem, useMerkliste, usePanel } from '../../lib/merkliste'
import { mailHref } from '../../data/business'
import { reducedMotion } from '../../lib/prefs'

const HOLD = 1100

// Merkliste als Schublade. Natives <dialog>: Fokus bleibt darin, Escape schließt, Fokus kehrt zurück.
export default function Panel() {
  const open = usePanel()
  const ids = useMerkliste()
  const dialog = useRef(null)
  const [mounted, setMounted] = useState(false)
  const [lift, setLift] = useState(null)
  const heights = useRef([])
  const list = useRef(null)

  useEffect(() => {
    const element = dialog.current
    if (open) {
      setMounted(true)
      if (!element.open) element.showModal()
      document.documentElement.style.overflow = 'hidden'
      return () => { document.documentElement.style.overflow = '' }
    }
    if (!element.open) return undefined
    const timer = window.setTimeout(() => { element.close(); setMounted(false) }, reducedMotion() ? 0 : 300)
    return () => window.clearTimeout(timer)
  }, [open])

  /* Umsortieren: der angehobene Eintrag folgt dem Zeiger, die anderen machen Platz */
  function onLift(index, dy) {
    if (!lift) heights.current = Array.from(list.current.children).map((row) => row.offsetHeight)
    let target = index
    let travelled = 0
    if (dy > 0) while (target < ids.length - 1 && dy > travelled + heights.current[target + 1] / 2) { target += 1; travelled += heights.current[target] }
    else while (target > 0 && -dy > travelled + heights.current[target - 1] / 2) { target -= 1; travelled += heights.current[target] }
    setLift({ index, dy, target })
  }
  function onDrop(cancelled) {
    const done = lift
    setLift(null)
    if (done && !cancelled) moveItem(done.index, done.target)
  }
  const shiftOf = (i) => {
    if (!lift || i === lift.index) return 0
    const size = heights.current[lift.index] || 0
    if (i > lift.index && i <= lift.target) return -size
    if (i < lift.index && i >= lift.target) return size
    return 0
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="merkliste-titel"
      data-open={open && mounted}
      onCancel={(event) => { event.preventDefault(); closePanel() }}
      onClick={(event) => { if (event.target === dialog.current) closePanel() }}
      className="merk-panel"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-5 sm:px-7 sm:pt-7">
          <div>
            <h2 id="merkliste-titel" className="h-item">Merkliste</h2>
            <p className="mt-1 text-sm leading-relaxed text-cream/75">Nur in diesem Browser gespeichert. Keine Bestellung, keine Übertragung.</p>
          </div>
          <button type="button" className="icon-btn -mr-2 -mt-1 border border-cream/25" aria-label="Merkliste schließen" onClick={closePanel}><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>

        <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3 sm:px-5">
          {ids.length === 0 ? (
            <div className="px-2 py-10">
              <p className="lead">Noch nichts gemerkt.</p>
              <p className="mt-2 text-cream/75">Tippen Sie in der Preisliste oder bei den Leistungen auf das Herz. So haben Sie bei Anruf oder Abgabe alles beisammen.</p>
              <Link to="/preise" onClick={closePanel} className="btn btn-line mt-6">Zur Preisliste</Link>
            </div>
          ) : (
            <ol ref={list}>
              {ids.map((id, index) => <Row key={id} id={id} index={index} count={ids.length} lift={lift} shift={shiftOf(index)} onLift={onLift} onDrop={onDrop} />)}
            </ol>
          )}
        </div>

        {/* Meldungen stehen über den Knöpfen, nicht darauf */}
        {open && <div className="relative"><Toasts className="absolute bottom-3 right-1/2 z-[70] translate-x-1/2" /></div>}
        {ids.length > 0 && <Actions ids={ids} />}
      </div>
    </dialog>
  )
}

function Actions({ ids }) {
  const [copied, setCopied] = useState(false)
  const body = `Guten Tag,\n\nich interessiere mich für:\n${asText(ids)}\n\n`
  const mail = `${mailHref}?subject=${encodeURIComponent('Anfrage zu meiner Merkliste')}&body=${encodeURIComponent(body)}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(asText(ids))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="border-t border-cream/15 bg-ink-800 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-7">
      <p className="text-sm text-cream/75">Richtwerte laut Preisliste. Verbindlich ist die Auskunft bei Abgabe oder am Telefon.</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <a href={mail} className="btn btn-gold flex-1"><Mail className="h-4 w-4" aria-hidden="true" />E-Mail vorbereiten</a>
        <button type="button" className="btn btn-line flex-1" onClick={copy}>
          <span className="relative h-4 w-4" aria-hidden="true">
            <Copy className={`absolute inset-0 h-4 w-4 transition-opacity duration-ui ${copied ? 'opacity-0' : ''}`} />
            <svg viewBox="0 0 24 24" data-on={copied} className="tick absolute inset-0 h-4 w-4 text-ok" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path pathLength="1" d="m5 12.5 4.4 4.5L19 7.5" /></svg>
          </span>
          <span className="grid">
            <span className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}>Liste kopieren</span>
            <span className={`col-start-1 row-start-1 ${copied ? '' : 'invisible'}`}>Kopiert</span>
          </span>
        </button>
      </div>
      <ClearList count={ids.length} />
      <p role="status" className="sr-only">{copied ? 'Liste in die Zwischenablage kopiert' : ''}</p>
    </div>
  )
}

// Hold to confirm: gedrückt halten leert sofort. Ein kurzer Klick oder die Tastatur fragt stattdessen nach.
function ClearList({ count }) {
  const [asking, setAsking] = useState(false)
  const [holding, setHolding] = useState(false)
  const timer = useRef(0)
  const held = useRef(false)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function start(event) {
    if (event.button > 0) return
    held.current = false
    setHolding(true)
    timer.current = window.setTimeout(() => { held.current = true; setHolding(false); clearItems() }, HOLD)
  }
  function stop() { window.clearTimeout(timer.current); setHolding(false) }
  function move(event) {
    if (!holding) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) stop()
  }

  if (asking) {
    return (
      <div className="mt-3 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-1 text-[0.9375rem]" role="group" aria-label="Merkliste leeren bestätigen">
        <span>{count === 1 ? 'Den Eintrag entfernen?' : `Alle ${count} Einträge entfernen?`}</span>
        <button type="button" autoFocus className="min-h-11 font-medium text-warn underline underline-offset-4" onClick={clearItems}>Ja, leeren</button>
        <button type="button" className="min-h-11 font-medium underline underline-offset-4" onClick={() => setAsking(false)}>Behalten</button>
      </div>
    )
  }
  return (
    <button
      type="button"
      className="relative mt-3 inline-flex min-h-11 touch-manipulation select-none items-center overflow-hidden rounded-full border border-cream/20 px-4 text-sm font-medium text-cream/85"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onContextMenu={(event) => event.preventDefault()}
      onClick={() => { if (!held.current) setAsking(true) }}
    >
      <span aria-hidden="true" className="absolute inset-0 origin-left bg-warn/30" style={{ transform: `scaleX(${holding ? 1 : 0})`, transition: holding ? `transform ${HOLD}ms linear` : 'transform 200ms var(--ease-out)' }} />
      <span className="relative">Liste leeren <span className="text-cream/70">(gedrückt halten oder klicken)</span></span>
    </button>
  )
}
