import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import CTAGroup from '../components/ui/CTAGroup'
import Reveal from '../components/ui/Reveal'
import FAQ from '../components/sections/FAQ'
import { useScrollProgress } from '../lib/useScrollProgress'

const steps = [
  'Bringen Sie Ihren Teppich in die Durlacher Straße 23 in Ettlingen oder vereinbaren Sie eine Abholung.',
  'Wir besprechen Material, Zustand, Größe und den passenden Umfang der Reinigung.',
  'Sie erhalten eine Auskunft über Preis und voraussichtliche Fertigstellung.',
  'Holen Sie den gereinigten Teppich ab oder stimmen Sie eine Lieferung mit uns ab.',
]

// Ein Fortschritt für Teppich und Schritte: breit über die Laufstrecke, schmal über die Schrittliste
const unroll = (rect, height) => Math.min(1, Math.max(0, (height * 0.73 - rect.top) / Math.max(280, rect.height * .64)))

// Teppichreinigung: Der Teppich rollt sich über die volle Breite aus, darunter laufen die vier Schritte mit.
export default function Teppichreinigung() {
  useDocumentMeta('/teppichreinigung')
  const track = useRef(null)
  const lines = useRef([])
  const [step, setStep] = useState(0)

  useScrollProgress(track, unroll, (value) => {
    lines.current.forEach((line, i) => { if (line) line.style.transform = `scaleX(${Math.min(1, Math.max(0, value * 4 - i))})` })
    setStep(Math.min(3, Math.floor(value * 4)))
  })

  return (
    <>
      <section className="nova-rug-intro wrap grid-12 items-end gap-y-4 pb-9 pt-8 lg:pb-12 lg:pt-14">
        <div className="col-span-12 lg:col-span-7">
          <p className="label">Teppichreinigung</p>
          <h1 className="h-page mt-3">Teppichreinigung in Ettlingen</h1>
        </div>
        <div className="col-span-12 lg:col-span-5 lg:pb-2"><p className="lead text-cream/90">
          Orient- und Wollteppiche verdienen besondere Sorgfalt. Lassen Sie sich in unserer Annahmestelle beraten – zur Reinigung, zum Preis und zum weiteren Ablauf.
        </p></div>
      </section>

      <section ref={track} data-track aria-labelledby="ablauf-teppich" className="on-stage bg-night nova-carpet-track">
        <div className="lg:grid lg:grid-rows-[minmax(0,1fr)_auto]">
          <div className="nova-rug-art relative h-[40svh] min-h-60 lg:h-[min(50vw,550px)]">
            <Stage scene="teppich" progress={unroll} eager className="h-full" control="bottom-4 right-4 lg:bottom-auto lg:right-8 lg:top-6">
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-night to-transparent" />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 hidden h-1/2 w-2/3 bg-ink/65 [mask-image:radial-gradient(farthest-side_at_0%_100%,#000_30%,transparent)] lg:block" />
            </Stage>
          </div>
          <div className="wrap relative z-[1] pb-10 pt-6 lg:z-10 lg:pb-9 lg:pt-4">
            <h2 id="ablauf-teppich" className="h-section lg:text-[clamp(1.6rem,2.2vw,2.3rem)]">Wie läuft die Teppichreinigung ab?</h2>
            <ol className="mt-6 grid lg:mt-7 lg:grid-cols-4 lg:gap-x-[clamp(1.25rem,2.4vw,2.5rem)]">
              {steps.map((text, i) => (
                <li key={text} aria-current={i === step ? 'step' : undefined} className="relative py-7 lg:py-0 lg:pt-5">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-cream/20" />
                  <span aria-hidden="true" ref={(node) => { lines.current[i] = node }} className="absolute inset-x-0 top-0 h-0.5 origin-left bg-gold-light" style={{ transform: 'scaleX(0)' }} />
                  <p className={`max-w-[34ch] text-lg leading-relaxed transition-colors duration-ui lg:text-[1.0625rem] ${i <= step ? 'text-cream' : 'text-cream/75'}`}>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="nova-section-compact bg-ink-800">
        <div className="wrap grid-12 gap-y-6">
          <div className="col-span-12 lg:col-span-5"><h2 className="h-page">Preis und Beratung</h2><figure className="nova-material-figure mt-6 aspect-[4/3]"><img data-care-photo="true" src="/images/nova-rug-v3.webp" alt="Illustrative Detailaufnahme eines gewebten Wollteppichs" width="960" height="1200" loading="lazy" decoding="async"/><figcaption className="nova-material-caption">Illustrative Materialaufnahme</figcaption></figure></div>
          <Reveal group className="col-span-12 lg:col-span-6 lg:col-start-7">
            <p className="text-[clamp(1.15rem,1rem+0.7vw,1.6rem)] leading-relaxed">Der Preis richtet sich nach Größe, Material, Zustand und gewünschter Behandlung. Kontaktieren Sie uns für eine verbindliche Auskunft. Abholung und Lieferung stimmen wir persönlich mit Ihnen ab.</p>
            <CTAGroup className="mt-8" />
            <div className="mt-5 flex flex-wrap gap-x-7">
              <Link to="/kontakt" className="link inline-flex min-h-11 items-center">Anfahrt und Öffnungszeiten</Link>
              <Link to="/preise" className="link inline-flex min-h-11 items-center">Alle Reinigungspreise ansehen</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <FAQ ids={['teppich-abholung', 'teppich-groesse', 'teppich-material']} eyebrow="Häufige Fragen" title="Maße, Material und Abholung" />
    </>
  )
}
