import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import CareSequence from '../components/stage/CareSequence'
import PageLinks from '../components/ui/PageLinks'
import CTAGroup from '../components/ui/CTAGroup'
import Reveal from '../components/ui/Reveal'
import TiltPhoto from '../components/ui/TiltPhoto'
import Heart from '../components/ui/Heart'
import FAQ from '../components/sections/FAQ'
import { priceId } from '../lib/merkliste'


export default function Brautkleid() {
  useDocumentMeta('/brautkleid')
  return (
    <>
      <section className="nova-page-hero nova-bridal-hero on-stage">
        <div className="wrap nova-page-hero-grid">
          <div className="nova-page-copy">
            <div className="nova-bridal-intro"><p className="label">Brautkleidreinigung</p>
            <h1 className="h-page mt-3">Brautkleidreinigung in Ettlingen</h1>
            <p className="lead mt-5 text-cream/90 lg:mt-7">Vom ersten Tanz bis zur späteren Aufbewahrung: In unserer Annahmestelle beraten wir Sie zur Reinigung und Pflege Ihres Brautkleids.</p>
            </div><div className="nova-bridal-tools"><PageLinks className="mt-4 lg:mt-6" links={[{label:'Preisliste für die Reinigung',to:'/preise'},{label:'Abgabe und Beratung in Ettlingen',to:'/kontakt'}]} />
          </div></div>
          <div className="nova-page-model" aria-label="Pflegefilm zum Brautkleid">
            <Stage scene="brautkleid" eager className="h-full"><div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-[20%] bg-ink/65 [mask-image:linear-gradient(90deg,#000,transparent)] lg:block"/></Stage>
          </div>
        </div>
      </section>
      <section className="nova-section-compact bg-ink-800">
        <div className="wrap grid-12 items-center gap-y-7">
          <Reveal className="col-span-12 lg:col-span-5">
            <div className="nova-material-figure aspect-[4/5] max-h-[550px]"><img data-care-photo="true" src="/images/nova-bridal-v3.webp" alt="Illustrative Nahaufnahme eines Brautkleides mit feiner Spitze" width="960" height="1200" loading="lazy" decoding="async"/><span className="nova-material-caption">Illustrative Materialaufnahme</span></div>
          </Reveal>
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <Reveal group>
              <h2 className="h-section">Ein Kleid, das nur einen Tag getragen wird — und ein Leben lang bleibt.</h2>
              <p className="lead mt-5 text-cream/90">Spitze, Perlen, Seide und feine Stickereien benötigen besondere Aufmerksamkeit. Bringen Sie Ihr Brautkleid zur Annahmestelle in Ettlingen. Wir besprechen die passende Reinigung, den Aufwand und die Möglichkeiten zur langfristigen Aufbewahrung.</p>
            </Reveal>
            <dl className="mt-7 grid grid-cols-2 gap-x-8">
              <div className="col-span-2 mb-6 border-y border-cream/20 py-5"><dt className="label">Ab Preis</dt><dd className="num-text mt-2 flex items-center gap-3 font-display text-[clamp(2.6rem,2rem+3vw,4.4rem)] font-light leading-none">195,00 € <Heart id={priceId('anzuege','Brautkleid')} /></dd></div>
              <Fact label="Pflege" value="Persönliche Beratung"/><Fact label="Aufbewahrung" value="Auf Anfrage"/>
            </dl>
            <h3 className="mt-7 font-medium text-gold-light">Optional: spezielle Aufbewahrungsbox</h3>
            <p className="mt-1.5 max-w-[52ch] leading-relaxed text-cream/90">Wenn Sie eine spezielle Aufbewahrungsbox für Ihr Brautkleid wünschen, sprechen Sie uns bei der Abgabe an. Möglichkeiten und Preis klären wir auf Anfrage.</p>
            <CTAGroup className="mt-6"/>
          </div>
        </div>
      </section>
      <section className="nova-section-compact">
        <div className="wrap care-original-compare"><p className="label">Vorher / Nachher</p><h2 className="h-section mt-3">Vom beanspruchten Saum zur gepflegten Spitze.</h2><p className="lead mt-3 mb-5 text-cream/85">Verschieben Sie den Regler oder wählen Sie Vorher und Nachher. Die KI-Beispieldarstellung zeigt eine mögliche Pflege; das Ergebnis hängt von Stoff, Pflegekennzeichnung und Zustand ab.</p><CareSequence kind="bridal-detail" manual/></div>
        <div className="wrap grid-12 items-center gap-y-5">
          <Reveal className="col-span-7 md:col-span-6 lg:col-span-7"><TiltPhoto><div className="photo aspect-square bg-black lg:aspect-[7/5]"><img data-care-photo="true" src="/images/brautkleid.webp" alt="Brautkleid auf Schneiderpuppe" width="1100" height="1100" loading="lazy" decoding="async" className="!object-cover object-[72%_45%]"/></div></TiltPhoto></Reveal>
          <Reveal className="col-span-5 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9"><div className="photo aspect-[3/4]"><img data-care-photo="true" src="/images/v9-bridal-fabric.webp" alt="Illustrative Nahaufnahme von Brautkleidspitze und Futter" width="900" height="1350" loading="lazy" decoding="async" className="object-[50%_35%]"/></div></Reveal>
        </div>
      </section>
      <FAQ ids={['brautkleid-hand','brautkleid-dauer','brautkleid-vorbereitung','brautkleid-preis']} eyebrow="Fragen zum Brautkleid" title="Häufige Fragen zur Brautkleidreinigung."/>
    </>
  )
}
function Fact({label,value}) {return <div className="flex flex-col"><dt className="text-[0.9375rem] text-cream/80">{label}</dt><dd className="order-first font-display text-lg font-medium lg:text-xl">{value}</dd></div>}