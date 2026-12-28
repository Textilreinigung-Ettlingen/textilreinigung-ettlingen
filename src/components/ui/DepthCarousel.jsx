import { useCallback, useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { reducedMotion } from '../../lib/prefs'
import MiniCare from './MiniCare'

// Karussell mit räumlicher Tiefe: das mittlere Bild steht vorn, die Nachbarn treten zurück.
// Bedienung: wischen oder ziehen, Pfeiltasten, Knöpfe und die Liste daneben (`index`/`onIndex`).
export default function DepthCarousel({ items, index, onIndex, label }) {
  const stage = useRef(null)
  const slides = useRef([])
  const position = useRef(index)
  const frame = useRef(0)
  const drag = useRef(null)
  const count = items.length

  const place = useCallback((value) => {
    position.current = value
    slides.current.forEach((slide, i) => {
      if (!slide) return
      let offset = (((i - value) % count) + count) % count
      if (offset > count / 2) offset -= count
      const away = Math.abs(offset)
      slide.style.transform = `translateX(${offset * 44}%) translateZ(${-away * 230}px) rotateY(${offset * -26}deg)`
      slide.style.zIndex = String(10 - Math.round(away * 4))
      slide.style.setProperty('--dim', String(Math.min(0.62, away * 0.62)))
      slide.style.opacity = String(away > 1.2 ? 0 : 1)
    })
  }, [count])

  // Feder, die eine laufende Geschwindigkeit übernimmt und jederzeit umgelenkt werden kann
  const settle = useCallback((target, speed = 0) => {
    cancelAnimationFrame(frame.current)
    if (reducedMotion()) { place(target); return }
    let v = speed
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      v += ((target - position.current) * 120 - v * 21) * dt
      const next = position.current + v * dt
      if (Math.abs(target - next) < 0.001 && Math.abs(v) < 0.01) { place(target); return }
      place(next)
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [place])

  // Kürzester Weg zum gewählten Bild
  const near = useCallback((i) => {
    const base = Math.round(position.current)
    let delta = ((i - base) % count + count) % count
    if (delta > count / 2) delta -= count
    return base + delta
  }, [count])

  useEffect(() => { if (!drag.current) settle(near(index)) }, [index, near, settle])
  useEffect(() => { place(position.current); return () => cancelAnimationFrame(frame.current) }, [place])

  const wrap = (i) => ((i % count) + count) % count
  const step = (d) => onIndex(wrap(index + d))

  function down(event) {
    if (event.button > 0) return
    cancelAnimationFrame(frame.current)
    drag.current = { x: event.clientX, from: position.current, last: event.clientX, t: event.timeStamp, speed: 0, active: false }
  }
  function move(event) {
    const d = drag.current
    if (!d) return
    if (!d.active) {
      if (Math.abs(event.clientX - d.x) < 6) return
      d.active = true
      stage.current.setPointerCapture(event.pointerId)
    }
    const width = stage.current.offsetWidth * 0.5
    d.speed = -(event.clientX - d.last) / Math.max(1, event.timeStamp - d.t) * 1000 / width
    d.last = event.clientX
    d.t = event.timeStamp
    place(d.from - (event.clientX - d.x) / width)
  }
  function up(event) {
    const d = drag.current
    drag.current = null
    if (!d) return
    const speed = event.type === 'pointercancel' || event.timeStamp - d.t > 60 ? 0 : d.speed
    const target = event.type === 'pointercancel' ? Math.round(d.from)
      : Math.max(Math.round(d.from) - 1, Math.min(Math.round(d.from) + 1, Math.round(position.current + Math.max(-0.6, Math.min(0.6, speed * 0.25)))))
    settle(target, speed)
    onIndex(wrap(target))
  }
  function onKeyDown(event) {
    const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!direction) return
    event.preventDefault()
    step(direction)
  }

  return (
    <div role="group" aria-roledescription="Karussell" aria-label={label}>
      <div
        ref={stage}
        tabIndex={0}
        role="group"
        aria-label={`Bild ${index + 1} von ${count}: ${items[index].title}. Mit den Pfeiltasten wechseln.`}
        onKeyDown={onKeyDown}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="relative mx-auto aspect-[5/4] w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-panel active:cursor-grabbing [perspective:1200px] sm:aspect-[4/3]"
      >
        {items.map((item, i) => (
          <div key={item.title} ref={(el) => { slides.current[i] = el }} aria-hidden={i !== index} className="absolute inset-y-[4%] left-1/2 -ml-[31%] w-[62%] overflow-hidden rounded-panel bg-ink-800 shadow-premium [transform-style:preserve-3d] sm:-ml-[27%] sm:w-[54%]">
            <img data-care-photo="true" src={item.image} srcSet={`${item.image.replace(/\.webp$/,'-480.webp')} 480w, ${item.image.replace(/\.webp$/,'-800.webp')} 800w, ${item.image} 900w`} sizes="(min-width:1024px) 460px, (min-width:640px) 45vw, calc(100vw - 40px)" fetchpriority="low" alt={item.alt} width="900" height="1350" loading="lazy" draggable="false" className="h-full w-full object-cover" />
            {i===index&&i===1&&<MiniCare kind="iron"/>}<span aria-hidden="true" className="absolute inset-0 bg-night" style={{ opacity: 'var(--dim, 0.001)' }} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button type="button" className="icon-btn border border-cream/30" aria-label="Vorheriges Bild" onClick={() => step(-1)}><ArrowLeft className="h-5 w-5" aria-hidden="true" /></button>
        <span className="num min-w-12 text-center text-[0.9375rem] text-cream/80" aria-hidden="true">{index + 1} / {count}</span>
        <button type="button" className="icon-btn border border-cream/30" aria-label="Nächstes Bild" onClick={() => step(1)}><ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
      </div>
    </div>
  )
}
