import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import PageLinks from '../components/ui/PageLinks'
import Heart from '../components/ui/Heart'
import Reveal from '../components/ui/Reveal'
import QualityPromise from '../components/sections/QualityPromise'
import FAQ from '../components/sections/FAQ'
import { services } from '../data/services'
import { serviceId } from '../lib/merkliste'
import { useActiveChild } from '../lib/useActiveChild'

// Leistungen: Doppelseite. Links läuft der Text, rechts bleibt das Atelier stehen und
// rückt das Stück der gerade gelesenen Leistung ins Licht.
export default function Leistungen() {
  useDocumentMeta('/leistungen')
  const list = useRef(null)
  const reading = useActiveChild(list, 0.62)
  const [pointed, setPointed] = useState(null)
  const active = pointed ?? reading

  return (
    <>
      <section className="nova-services-hero on-stage split-l relative flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] lg:gap-x-[clamp(2rem,4vw,4.5rem)]">
        <div className="nova-services-copy pb-9 pr-[var(--edge)] pt-8 lg:flex lg:min-h-[390px] lg:flex-col lg:justify-center lg:pb-8 lg:pr-0 lg:pt-12">
          <div className="nova-services-intro"><p className="label">Leistungen</p>
          <h1 className="h-page mt-3">Textilreinigung und Wäscherei in Ettlingen</h1>
          <p className="lead mt-5 text-cream/90 lg:mt-7">
            Persönliche Beratung und Annahme für Business-Garderobe, Haushaltstextilien und besondere Textilien. Sprechen Sie uns in Ettlingen auf die passende Reinigung an.
          </p>

          </div><PageLinks className="nova-services-links mt-5 lg:mt-8"
            links={[
              { label: 'Preise der Textilreinigung', to: '/preise' },
              { label: 'Hemdenservice und Abo-Karten', to: '/hemdenservice' },
              { label: 'Textilpflege für Firmenkunden', to: '/firmenkunden' },
              { label: 'Versicherungsschäden: Brand und Wasser', to: '/versicherungsschaeden' },
            ]}
          />
        </div>

        <div className="nova-services-stage stage-pin -ml-[var(--edge)] h-[34svh] shrink-0 lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:ml-0 lg:h-[calc(100svh-var(--head))]">
          <Stage key={active} scene="leistungen" state={{ focus: active, serviceTitle: services[active].title }} eager className="h-full"><label className="absolute top-3 left-4 z-20 lg:hidden"><span className="sr-only">Materialansicht auswählen</span><select className="field !w-auto max-w-[75vw] !min-h-11 !py-2 !text-sm" value={active} onChange={event=>setPointed(Number(event.target.value))}>{services.map((service,i)=><option value={i} key={service.id}>{service.title}</option>)}</select></label>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-ink/65 [mask-image:linear-gradient(0deg,#000_30%,transparent)]" />
          </Stage>
        </div>

        <div className="nova-services-list pr-[var(--edge)] lg:pr-0">
          <Reveal group className="pb-6 pt-12 lg:pb-7 lg:pt-8">
            <h2 className="h-section">Ein Leistungsspektrum für jedes wertvolle Stück.</h2>
            <p className="lead mt-5 text-cream/85">
              Von der täglichen Business-Garderobe bis zum Brautkleid: bei der Annahme besprechen wir, welche Leistungen zum jeweiligen Material passen.
            </p>
          </Reveal>
          <div className="nova-services-choose mb-5 flex flex-wrap gap-2" role="group" aria-label="Materialansicht auswählen">{services.map((service,i)=><button type="button" key={service.id} aria-pressed={i===active} onClick={()=>setPointed(i)} className="nova-visual-mode">{service.title}</button>)}</div><div ref={list} onPointerLeave={() => setPointed(null)}>
            {services.map((service, i) => (
              <Service
                key={service.id}
                {...service}
                active={i === active}
                onPoint={(event) => { if (event.pointerType === 'mouse') setPointed(i) }}
                onFocus={() => setPointed(i)}
                onBlur={() => setPointed(null)}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-cream/15 pb-16 pt-8 lg:pb-28">
            <Link to="/preise" className="btn btn-gold">Alle Preise ansehen</Link>
            <Link to="/kontakt" className="btn btn-line">Beratung anfragen</Link>
          </div>
        </div>
      </section>

      <figure className="relative h-[44svh] min-h-64 overflow-hidden bg-ink-800 lg:h-[62svh]">
        <img data-care-photo="true" src="/images/leistungen.webp" alt="" width="1600" height="1200" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_60%]" />
      </figure>
      <QualityPromise className="bg-ink-800" />
      <FAQ ids={['dauer', 'express', 'material-besonderheiten']} eyebrow="Fragen zur Textilpflege" title="Dauer, Express-Service und besondere Materialien." />
    </>
  )
}

function Service({ id, title, description, from, href, active, onPoint, onFocus, onBlur }) {
  return (
    <article id={id} onPointerEnter={onPoint} onFocus={onFocus} onBlur={onBlur} className="border-t border-cream/15 py-8 lg:py-[clamp(1.5rem,3svh,2.7rem)]">
      <div className="flex items-start justify-between gap-3 sm:gap-5">
        <h3 className={`min-w-0 hyphens-auto break-words font-display text-[clamp(1.4rem,0.5rem+4.5vw,1.6rem)] font-medium leading-[1.12] md:text-[clamp(1.6rem,1.2rem+1.5vw,2.6rem)] transition-colors duration-ui ${active ? 'text-gold-light' : ''}`}>{title}</h3>
        <Heart id={serviceId(id)} className="-mr-2 -mt-0.5" />
      </div>
      <p className="mt-3 max-w-[52ch] leading-relaxed text-cream/85 lg:text-lg">{description}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p className="num text-lg font-medium">{from}</p>
        {href && (
          <Link to={href} className="link group inline-flex min-h-11 items-center gap-2" aria-label={`${title}: Details ansehen`}>
            Details ansehen
            <ArrowRight className="h-4 w-4 transition-transform duration-ui ease-out group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  )
}
