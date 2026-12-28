import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import PageLinks from '../components/ui/PageLinks'
import CTAGroup from '../components/ui/CTAGroup'
import Reveal from '../components/ui/Reveal'
import FAQ from '../components/sections/FAQ'
import { corporateIndustries } from '../data/process'

// Firmenkunden: Das Wäscheregal läuft als Band über die Seite, darunter liegen Angebot und Branchen.
// Die gewählte Branche holt ihr Fach ins Licht.
export default function Firmenkunden() {
  useDocumentMeta('/firmenkunden')

  return (
    <>
      <section className="nova-business-hero on-stage">
        <div className="nova-business-art"><Stage scene="firmen" progress={(rect, height) => -(rect.top - 114) / height} eager className="h-full">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/4 bg-ink/65 [mask-image:linear-gradient(90deg,#000,transparent)] lg:block" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/4 bg-ink/65 [mask-image:linear-gradient(270deg,#000,transparent)] lg:block" />
        </Stage></div>
        <div className="wrap nova-business-copy grid-12 gap-y-8 pb-12 pt-7 lg:pb-12 lg:pt-10">
          <div className="col-span-12 nova-business-intro">
            <p className="label">Firmenkunden</p>
            <h1 className="h-page mt-3 lg:text-[clamp(2.4rem,3.9vw,3.9rem)]">Textilpflege für Firmenkunden in Ettlingen</h1>
            <p className="lead mt-5 text-cream/90">
              Von der Arztpraxis bis zum Hotel: Wir besprechen die Textilpflege und den passenden Rhythmus für Ihren Betrieb.
            </p>
            <PageLinks
              className="mt-4"
              links={[
                { label: 'Leistungen im Überblick', to: '/leistungen' },
                { label: 'Kontakt für Firmenkunden', to: '/kontakt' },
              ]}
            />

          </div>
          <ul className="col-span-12 nova-business-industries">
            {corporateIndustries.map((item) => (
              <li key={item.title} className="relative border-t border-cream/15 last:border-b">
                <div className="py-4">
                  <h2 className="font-display text-xl font-medium lg:text-[1.375rem]">
                    {/* Die ganze Zeile ist die Schaltfläche */}
                    {item.title}
                  </h2>
                  <p className="mt-1 leading-relaxed text-cream/85">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="firmenkunden" className="bg-ink-800">
        <div className="split-r grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-x-[clamp(2rem,6vw,6.5rem)]">
          <div className="-mr-[var(--edge)] overflow-hidden h-[46svh] min-h-72 lg:mr-0 lg:h-auto lg:min-h-[38rem]">
            <img data-care-photo="true" src="/images/firmenkunden.webp" alt="Gefaltete Handtücher für Hotellerie und Gastronomie — Firmenkunden Textilreinigung Ettlingen" width="1200" height="808" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </div>
          <Reveal group className="py-14 pl-[var(--edge)] lg:self-center lg:py-24 lg:pl-0">
            <h2 className="h-section">Verlässliche Textilpflege im Takt Ihres Betriebs.</h2>
            <p className="lead mt-5 text-cream/85">
              Für Praxen, Hotellerie, Gastronomie und Einzelhandel organisieren wir die Annahme von Berufskleidung und Wäsche im abgestimmten Rhythmus.
            </p>
            <CTAGroup className="mt-8" />
          </Reveal>
        </div>
      </section>

      <FAQ
        ids={['firmenkunden-termine', 'firmenkunden-anfrage', 'firmenkunden-preis', 'firmenkunden-praxis']}
        eyebrow="Fragen von Firmenkunden"
        title="Was Sie vor der Zusammenarbeit wissen sollten."
      />
    </>
  )
}
