import { useState } from 'react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import MiniCare from '../components/ui/MiniCare'
import PageLinks from '../components/ui/PageLinks'
import Segment from '../components/ui/Segment'
import Odometer from '../components/ui/Odometer'
import CTAGroup from '../components/ui/CTAGroup'
import Reveal from '../components/ui/Reveal'
import FAQ from '../components/sections/FAQ'

const plans = [
  { name: 'Einzelstück', detail: 'Ideal für den gelegentlichen Bedarf — ohne Bindung.', buegel: '5,90 €', gelegt: '6,90 €' },
  { name: '20er-Karte', detail: '98,00 € auf Bügel bzw. 118,00 € gelegt im Paket.', featured: true, buegel: '4,90 €', gelegt: '5,90 €' },
  { name: '40er-Karte', detail: '170,00 € auf Bügel bzw. 210,00 € gelegt im Paket.', buegel: '4,25 €', gelegt: '5,25 €' },
]
const variants = [{ value: 'buegel', label: 'Auf Bügel' }, { value: 'gelegt', label: 'Gelegt' }]

// Hemdenservice: ein Umschalter führt Bild und Preise zugleich.
export default function Hemdenservice() {
  useDocumentMeta('/hemdenservice')
  const [variant, setVariant] = useState('buegel')

  return (
    <>
      <section className="nova-shirt-hero on-stage split-r relative grid grid-cols-[minmax(0,1fr)] lg:min-h-[min(calc(100svh-var(--head)),60rem)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-x-[clamp(2rem,5vw,5.5rem)]">
        <div className="nova-shirt-art -mr-[var(--edge)] h-[40svh] min-h-64 lg:mr-0 lg:h-auto">
          <Stage scene="hemden" state={{ variant }} progress={(rect, height) => -(rect.top - 114) / height} eager control="bottom-4 right-4 lg:left-8 lg:right-auto" className="h-full">
            {/* Kante zum Text: die Bühne läuft in die Seite aus */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/4 bg-ink/65 [mask-image:linear-gradient(270deg,#000,transparent)] lg:block" />
          </Stage>
        </div>
        <div className="nova-shirt-copy pb-12 pl-[var(--edge)] pt-7 lg:flex lg:flex-col lg:justify-center lg:py-12 lg:pl-0">
          <div className="nova-shirt-intro"><p className="label">Hemdenservice</p>
          <h1 className="h-page mt-3 lg:text-[clamp(2.4rem,3.9vw,3.9rem)]">Hemdenreinigung und Bügelservice in Ettlingen</h1>
          <p className="lead mt-4 text-cream/90 lg:mt-5">
            Ob einzeln oder im Paket: Hemden auf Bügel oder gelegt, passend zu Ihrem Alltag. Wir beraten Sie bei der Annahme.
          </p>

          </div><div className="nova-shirt-plans"><Segment className="mt-7 self-start" label="Hemden auf Bügel oder gelegt" options={variants} value={variant} onChange={setVariant} />
          <dl className="mt-6 max-w-xl border-t border-cream/15">
            {plans.map((plan) => (
              <div key={plan.name} className="flex items-baseline justify-between gap-4 border-b border-cream/15 py-3">
                <dt className="text-cream/90">{plan.name}</dt>
                <dd className="font-display text-[clamp(1.6rem,1.3rem+1vw,2.2rem)] font-light leading-none">
                  <Odometer value={plan[variant]} /> <span className="font-sans text-[0.9375rem] font-normal text-cream/80">/ Hemd</span>
                </dd>
              </div>
            ))}
          </dl>
          <PageLinks
            className="mt-5"
            links={[
              { label: 'Preisliste der Textilreinigung', to: '/preise' },
              { label: 'Öffnungszeiten und Abgabe', to: '/kontakt' },
            ]}
          /></div></div>
      </section>

      <section id="hemden" className="nova-section-compact bg-ink-800">
        <div className="wrap grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-6">
            <Reveal group>
              <h2 className="h-section">Hemdenservice passend zu Ihrem Alltag.</h2>
              <p className="lead mt-5 text-cream/85">
                Mit unseren Abo-Karten sparen Sie pro Hemd und holen ab, wann es in Ihren Alltag passt — auf Bügel oder gelegt, ganz nach Wunsch.
              </p>
            </Reveal>
            <table className="mt-10 w-full border-collapse text-left lg:mt-14">
              <caption className="sr-only">Preise je Hemd, einzeln und mit Abo-Karte</caption>
              <thead>
                <tr className="border-b border-cream/25 text-[0.9375rem] text-cream/80">
                  <th scope="col" className="py-3 pr-3 font-normal"><span className="sr-only">Angebot</span></th>
                  {variants.map(({ value, label }) => <th key={value} scope="col" className={`w-[30%] py-3 text-right font-medium ${variant === value ? 'text-gold-light' : ''}`}>{label}</th>)}
                </tr>
              </thead>
              {plans.map((plan) => (
                <tbody key={plan.name} className="border-b border-cream/15">
                  <tr className="align-baseline">
                    <th scope="row" className="pr-3 pt-6 font-display text-xl font-medium lg:text-2xl">
                      <span className="mr-3">{plan.name}</span>
                      {plan.featured && <span className="inline-block translate-y-[-0.15em] rounded-full bg-gold-gradient px-2.5 py-1 align-middle font-sans text-[0.8125rem] font-semibold leading-none text-night">Paketpreis</span>}
                    </th>
                    {variants.map(({ value }) => (
                      <td key={value} className={`num pt-6 text-right font-display text-xl font-medium transition-colors duration-ui lg:text-2xl ${variant === value ? 'text-gold-light' : ''}`}>
                        {plan[value]}<span className="block font-sans text-sm font-normal text-cream/80 sm:ml-1.5 sm:inline">/ Hemd</span>
                      </td>
                    ))}
                  </tr>
                  <tr><td colSpan={3} className="num-text pb-6 pt-2 leading-relaxed text-cream/85">{plan.detail}</td></tr>
                </tbody>
              ))}
            </table>
            <CTAGroup className="mt-9" />
          </div>
          <Reveal className="col-span-12 lg:col-span-5 lg:col-start-8">
            <figure className="nova-material-figure aspect-[4/5] mb-5 lg:max-h-[440px]"><img data-care-photo="true" src="/images/nova-shirts-v3.webp" alt="Illustrative Aufnahme fein gefalteter Baumwollhemden" width="960" height="1200" loading="lazy" decoding="async"/>{variant!=='gelegt'&&<MiniCare kind="folded"/>}<figcaption className="nova-material-caption">Illustrative Materialaufnahme</figcaption></figure><div className="photo aspect-[4/3] lg:aspect-[5/3]">
              <img data-care-photo="true" src="/images/hemdenservice.webp" alt="Frisch gebügelte Hemden auf Bügeln — Hemdenservice Textilreinigung Ettlingen" width="1200" height="1800" loading="lazy" decoding="async" className="object-[50%_38%]" />
            </div>
          </Reveal>
        </div>
      </section>

      <FAQ ids={['hemden-karte', 'hemden-finish', 'hemden-flecken']} eyebrow="Fragen zum Hemdenservice" title="Einzeln, auf Bügel oder auf Karte?" />
    </>
  )
}
