import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, Phone, Search, X } from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import PageLinks from '../components/ui/PageLinks'
import Decode from '../components/ui/Decode'
import Heart from '../components/ui/Heart'
import CTAGroup from '../components/ui/CTAGroup'
import { pricingCategories } from '../data/pricing'
import { services } from '../data/services'
import { business, telHref } from '../data/business'
import { priceId, serviceId, slug } from '../lib/merkliste'
import { reducedMotion } from '../lib/prefs'
import { usePill } from '../lib/usePill'

// Sechs Stoffmuster am Ring, jedes führt in den passenden Bereich der Preisliste
const swatches = [
  { fabric: 'Popeline', category: 'hemden', look: 'swatch-poplin' },
  { fabric: 'Köper', category: 'anzuege', look: 'swatch-twill' },
  { fabric: 'Satin', category: 'extras', look: 'swatch-satin' },
  { fabric: 'Frottier', category: 'hauswaesche', look: 'swatch-terry' },
  { fabric: 'Ripstop', category: 'outdoor', look: 'swatch-ripstop' },
  { fabric: 'Leinen', category: 'tischwaesche', look: 'swatch-linen' },
]
const titleOf = (id) => pricingCategories.find((cat) => cat.id === id).category

// Suche: alle Wörter müssen im Namen oder im Bereich vorkommen, Umlaute und Bindestriche sind egal
const matcher = (query) => {
  const words = slug(query).split('-').filter(Boolean)
  return (...texts) => { const hay = slug(texts.join(' ')); return words.every((word) => hay.includes(word)) }
}

const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })

export default function Preise() {
  useDocumentMeta('/preise')
  const [swatch, setSwatch] = useState(0)

  return (
    <>
      <section className="on-stage nova-price-hero relative bg-night">
        <div className="wrap nova-price-grid">
          <div className="nova-price-copy"><div className="nova-price-intro">
            <h1 className="h-page">Preise für die Textilreinigung in Ettlingen</h1>
            <p className="lead mt-4 text-cream/90">Alle Richtwerte auf einen Blick — von Hemd und Anzug bis Bettwäsche und Brautkleid. Individuelle Beratung erhalten Sie bei Abgabe oder telefonisch.</p>
            <a href="#preisliste" className="btn btn-gold mt-4" onClick={event=>{event.preventDefault();jump('preisliste')}}>Zur Preisliste <ArrowDown className="h-4 w-4" aria-hidden="true"/></a></div>
            <PageLinks className="nova-price-links mt-3" links={[{label:'Brautkleidreinigung im Detail',to:'/brautkleid'},{label:'Hemdenservice und Abo-Karten',to:'/hemdenservice'},{label:'Teppichreinigung und Beratung',to:'/teppichreinigung'}]} />
          </div>
          <div className="nova-price-art">
            <Stage scene="preise" state={{swatch}} eager className="nova-price-stage" control="bottom-3 right-3">
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/4 bg-ink/65 [mask-image:linear-gradient(90deg,#000,transparent)] lg:block"/>
            </Stage>
            <div className="nova-price-picker"><SwatchPicker swatch={swatch} onPick={setSwatch}/></div>
          </div>
        </div>
      </section>
      <div className="wrap py-3"><Link to="/#plastikfrei" className="link inline-flex min-h-11 items-center text-sm">Bewusst plastikfrei: unser wiederverwendbarer Kleidersack</Link></div>
      <PriceList />

      <section className="section-tight">
        <div className="wrap grid-12 gap-y-7">
          <p className="col-span-12 leading-relaxed text-cream/90 lg:col-span-7 lg:text-lg">
            Alle Preise verstehen sich als Richtwerte inkl. gesetzlicher MwSt. Ausgefallene
            Materialien, starke Verschmutzungen oder Sonderwünsche können den Preis
            individuell verändern — eine verbindliche Auskunft erhalten Sie immer direkt bei
            Abgabe oder telefonisch.
          </p>
          <CTAGroup className="col-span-12 content-start lg:col-span-4 lg:col-start-9" />
        </div>
      </section>
    </>
  )
}

/* Avatar fan-out: die Muster liegen übereinander und fächern bei Zeiger, Fokus oder Touch auf */
function SwatchPicker({ swatch, onPick, className = '' }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(hover: hover)').matches) return undefined
    const timer = window.setTimeout(() => setOpen(true), 900)
    return () => window.clearTimeout(timer)
  }, [])
  const current = swatches[swatch]

  return (
    <div className={className}>
      <ul className="fan" data-open={open} aria-label="Stoffmuster auswählen">
        {swatches.map(({ fabric, category, look }, i) => (
          <li key={fabric} style={{ '--i': i }}>
            <button type="button" aria-pressed={i === swatch} aria-label={`${fabric}: ${titleOf(category)}`} title={fabric} onClick={() => onPick(i)} className={`fan__chip ${look}`} />
          </li>
        ))}
      </ul>
      <p className="mt-3 font-display text-xl font-medium"><Decode text={current.fabric} /></p>
      <a href={`#${current.category}`} onClick={(event) => { event.preventDefault(); jump(current.category) }} className="link mt-0.5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">
        {titleOf(current.category)}
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  )
}

function PriceList() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(pricingCategories[0].id)
  const section = useRef(null)
  const input = useRef(null)
  const opener = useRef(null)

  const searching = query.trim().length > 0
  const match = matcher(query)
  const shown = pricingCategories
    .map((cat) => ({ ...cat, items: searching ? cat.items.filter((item) => match(item.name, cat.category)) : cat.items }))
    .filter((cat) => cat.items.length)
  const foundServices = searching ? services.filter((service) => match(service.title, service.description)) : []
  const hits = shown.reduce((sum, cat) => sum + cat.items.length, 0) + foundServices.length

  // Welcher Bereich steht gerade unter der Leiste?
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const limit = window.innerHeight * 0.38
      let current = pricingCategories[0].id
      for (const { id } of pricingCategories) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top < limit) current = id
      }
      setActive(current)
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', request) }
  }, [searching])

  // Fokus wandert mit: beim Öffnen ins Feld, beim Schließen zurück auf den Knopf
  const wasOpen = useRef(false)
  useEffect(() => {
    if (open) input.current.focus({ preventScroll: true })
    else if (wasOpen.current) opener.current.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])

  const openSearch = () => setOpen(true)
  function closeSearch() {
    setQuery('')
    setOpen(false)
  }
  function onQuery(event) {
    const first = !searching
    setQuery(event.target.value)
    // Beim ersten Buchstaben an den Anfang der Liste, damit die Treffer im Blick sind
    if (first) requestAnimationFrame(() => section.current.scrollIntoView({ behavior: 'instant', block: 'start' }))
  }

  return (
    <section id="preisliste" ref={section} aria-label="Preisliste" className="-scroll-mt-6">
      <div className="sticky top-[var(--head)] z-30 border-b border-cream/15 bg-ink">
        <div className="wrap relative flex h-16 items-center">
          <Tabs active={searching ? null : active} onPick={(id) => { if (searching) closeSearch(); requestAnimationFrame(() => jump(id)) }} hidden={open} />
          <button ref={opener} type="button" onClick={openSearch} aria-expanded={open} aria-controls="preis-suche" className={`btn btn-line !min-h-11 !px-4 ${open ? 'invisible' : ''}`}>
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Preis suchen</span>
          </button>
          <div id="preis-suche" role="search" data-open={open} className="search-field absolute inset-y-0 left-[var(--edge)] right-[var(--edge)] flex items-center lg:left-auto lg:w-[32rem]" inert={open ? undefined : ''}>
            <label htmlFor="preis-suchfeld" className="sr-only">Preisliste durchsuchen</label>
            <Search className="pointer-events-none absolute left-4 h-4 w-4 text-gold-light" aria-hidden="true" />
            <input
              ref={input}
              id="preis-suchfeld"
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="zum Beispiel Mantel oder Bettbezug"
              value={query}
              onChange={onQuery}
              onKeyDown={(event) => { if (event.key === 'Escape') closeSearch() }}
              className="h-11 w-full rounded-full border border-cream/30 bg-ink-700 pl-11 pr-12 text-base text-cream placeholder:text-cream/70 focus:border-gold-light"
            />
            <button type="button" onClick={closeSearch} aria-label="Suche schließen" className="icon-btn absolute right-0"><X className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </div>
      </div>

      <div className="wrap min-h-[60svh] pb-20 pt-4 lg:pb-32">
        <p role="status" className={searching ? 'num pt-6 text-cream/85' : 'sr-only'}>
          {searching ? `${hits === 1 ? '1 Treffer' : `${hits} Treffer`} für „${query.trim()}“` : ''}
        </p>

        {shown.map((cat) => (
          <section key={cat.id} id={cat.id} aria-labelledby={`${cat.id}-titel`} className="grid-12 scroll-mt-10 gap-y-4 border-b border-cream/15 py-10 last:border-0 lg:py-16">
            <div className="col-span-12 lg:col-span-4">
              <div className="lg:sticky lg:top-[calc(var(--head)+6.5rem)]">
                <h2 id={`${cat.id}-titel`} className="h-item lg:text-[1.9rem] lg:leading-[1.15]">{cat.category}</h2>
                {cat.note && <p className="mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-cream/80">{cat.note}</p>}
              </div>
            </div>
            <ul className="col-span-12 lg:col-span-7 lg:col-start-6">
              {cat.items.map((item) => (
                <PriceRow key={item.name} id={priceId(cat.id, item.name)} name={item.name} price={item.price} />
              ))}
            </ul>
          </section>
        ))}

        {foundServices.length > 0 && (
          <section aria-labelledby="treffer-leistungen" className="grid-12 gap-y-4 border-t border-cream/15 py-10 lg:py-16">
            <h2 id="treffer-leistungen" className="h-item col-span-12 lg:col-span-4">Leistungen</h2>
            <ul className="col-span-12 lg:col-span-7 lg:col-start-6">
              {foundServices.map((service) => (
                <PriceRow key={service.id} id={serviceId(service.id)} name={<Link to={service.href || '/leistungen'} className="link">{service.title}</Link>} price={service.from} />
              ))}
            </ul>
          </section>
        )}

        {searching && hits === 0 && (
          <div className="max-w-xl py-14">
            <h2 className="h-section">Nichts gefunden.</h2>
            <p className="lead mt-4 text-cream/85">Nicht jedes Stück steht in der Preisliste. Rufen Sie uns an, wir nennen Ihnen den Preis.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={telHref} className="btn btn-gold num"><Phone className="h-4 w-4" aria-hidden="true" />{business.phoneDisplay}</a>
              <button type="button" onClick={closeSearch} className="btn btn-line">Ganze Preisliste zeigen</button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function PriceRow({ id, name, price }) {
  // Kartenpreise haben zwei Teile: auf dem Telefon untereinander, sonst in einer Zeile
  const [total, each] = price.split(' · ')
  return (
    <li className="flex min-h-[3.25rem] items-center gap-2 border-b border-cream/10 last:border-0 sm:gap-3">
      <span className="min-w-0 hyphens-auto break-words py-2 leading-snug">{name}</span>
      <span aria-hidden="true" className="min-w-2 flex-1 translate-y-1 self-center border-b border-dotted border-cream/35" />
      <span className="num shrink-0 text-right font-medium">
        {total}
        {each && <><span className="max-sm:hidden"> · </span><span className="max-sm:block max-sm:text-sm max-sm:font-normal max-sm:text-cream/85">{each}</span></>}
      </span>
      <Heart id={id} className="-mr-2.5" />
    </li>
  )
}

/* Tab pill glide: die Goldpille gleitet zum Bereich, der gerade gelesen wird. Die Reihe scrollt seitlich. */
function Tabs({ active, onPick, hidden }) {
  const [track, pill] = usePill(active)
  const scroller = useRef(null)

  useEffect(() => {
    const item = track.current?.querySelector('[data-active="true"]')
    const box = scroller.current
    if (item && box) box.scrollTo({ left: item.offsetLeft - (box.clientWidth - item.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [active, track])

  return (
    <nav ref={scroller} aria-label="Bereiche der Preisliste" className={`no-bar -ml-[var(--edge)] min-w-0 flex-1 overflow-x-auto pl-[var(--edge)] [mask-image:linear-gradient(90deg,transparent,#000_var(--edge),#000_calc(100%-2.5rem),transparent)] ${hidden ? 'mr-[23rem] max-lg:invisible' : 'mr-3'}`}>
      <div ref={track} className="relative flex w-max gap-1 pr-10">
        <span aria-hidden="true" className="seg__pill !bottom-0 !top-0" style={active && pill ? pill : { ...pill, opacity: 0 }} />
        {pricingCategories.map((cat) => (
          <a
            key={cat.id}
            href={`#${cat.id}`}
            data-active={cat.id === active}
            aria-current={cat.id === active ? 'true' : undefined}
            onClick={(event) => { event.preventDefault(); onPick(cat.id) }}
            className="seg__item inline-flex items-center"
          >
            {cat.category}
          </a>
        ))}
      </div>
    </nav>
  )
}
