import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Droplets, Flame, Phone, TriangleAlert } from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import PageLinks from '../components/ui/PageLinks'
import CTAGroup from '../components/ui/CTAGroup'
import Reveal from '../components/ui/Reveal'
import FAQ from '../components/sections/FAQ'
import { insuranceServiceCopy } from '../data/services'
import { business, telHref } from '../data/business'

const causes = [
  {
    sample: 'russ',
    icon: Flame,
    title: 'Brandschäden',
    text: 'Rauch, Ruß und Brandgeruch können Kleidung und Heimtextilien belasten, auch wenn sie äußerlich unversehrt erscheinen. Beschreiben Sie uns den Schaden telefonisch, damit wir gemeinsam den möglichen Umfang der Textilpflege besprechen können. Ob eine Reinigung sinnvoll ist, hängt vom jeweiligen Zustand ab.',
  },
  {
    sample: 'wasser',
    icon: Droplets,
    title: 'Wasserschäden',
    text: 'Nach Rohrbruch, Leitungswasser oder Löschwasser können Textilien durchnässt oder verunreinigt sein. Kontaktieren Sie uns vor der Abgabe, besonders bei stark verschmutzten oder noch nassen Stücken. Wir besprechen individuell die Möglichkeiten und Grenzen der Reinigung.',
  },
]

const steps = [
  ['Kontakt aufnehmen', 'Schildern Sie uns, was passiert ist und welche Textilien betroffen sind.'],
  ['Vorab beraten lassen', 'Wir besprechen Material, Zustand und die mögliche weitere Behandlung. Bitte melden Sie stark belastete Textilien vor der Abgabe an.'],
  ['Mit der Versicherung abstimmen', 'Sofern vorhanden, halten Sie die Schadennummer und den Ansprechpartner Ihrer Versicherung bereit. Wir beraten Sie vorab und übernehmen die direkte Abwicklung mit Ihrer Versicherung.'],
]

const helpful = [
  'Eine kurze Beschreibung des Schadens',
  'Welche und wie viele Textilien betroffen sind',
  'Falls bereits vorhanden: Fotos, Schadennummer und Ansprechpartner der Versicherung',
]


// Versicherungsschäden: sachlich und ruhig. Zuerst der Anruf, dann zwei Stoffproben zwischen ihren Erklärungen.
export default function Versicherungsschaeden() {
  useDocumentMeta('/versicherungsschaeden')

  return (
    <>
      <section className="nova-damage-shell on-stage">
        <div className="nova-damage-intro">
        <div className="nova-damage-heading"><div className="nova-damage-heading-text">
          <p className="label">Versicherungsschäden</p>
          <h1 className="h-page mt-3 lg:text-[clamp(2.5rem,4.1vw,4.1rem)]">Brand- und Wasserschäden an Textilien in Ettlingen</h1>
          <p className="lead mt-5 text-cream/90">
            Wenn Kleidung, Teppiche oder Heimtextilien durch einen Schaden betroffen sind, stehen wir Ihnen mit persönlicher Vorberatung und der direkten Abwicklung mit Ihrer Versicherung zur Seite.
          </p>
          </div>
          <PageLinks className="nova-damage-links mt-4"
            links={[
              { label: 'Kontakt und Öffnungszeiten', to: '/kontakt' },
              { label: 'Weitere Leistungen der Textilreinigung', to: '/leistungen' },
            ]}
          />
        </div>
        <div className="nova-damage-warning rounded-panel border border-warn/45 bg-ink-800 p-6">
          <p className="nova-damage-notice flex items-center gap-2.5 font-medium text-warn"><TriangleAlert className="h-5 w-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />Vor der Abgabe anrufen</p>
          <p className="nova-damage-safety mt-3 leading-relaxed text-cream/90">Bei noch nicht gesicherten Brand- oder Wasserschäden hat Ihre Sicherheit Vorrang. Bringen Sie stark belastete Textilien erst nach Rücksprache mit uns zur Annahmestelle.</p>
          <a href={telHref} className="nova-damage-call btn btn-gold num mt-5 w-full" aria-label={`Anrufen: ${business.phoneDisplay}`}><Phone className="h-4 w-4" strokeWidth={2} aria-hidden="true" />{business.phoneDisplay}</a>
        </div></div>
        <div className="nova-damage-film">
        <Stage scene="schaden" eager className="nova-damage-art min-h-64">
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-2/5 bg-ink/65 [mask-image:linear-gradient(90deg,#000_55%,transparent)] xl:block" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 bg-ink/65 [mask-image:linear-gradient(270deg,#000_55%,transparent)] xl:block" />

        </Stage>
        <div className="wrap nova-damage-copy pb-12 pt-5">
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {causes.map(({ icon: Icon, title, text }) => (
              <article
                key={title}

                className="min-w-0"
              >
                <h2 className={`flex items-center gap-3 font-display text-2xl font-medium transition-colors duration-ui lg:text-[1.75rem]`}>
                  <Icon aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={1.6} />
                  {title}
                </h2>
                <p className="mt-3 leading-relaxed text-cream/90">{text}</p>
              </article>
            ))}
          </div>
        </div></div>
      </section>

      <section className="section">
        <div className="wrap grid-12 gap-y-4">
          <p className="label col-span-12">Textilpflege nach einem Schaden</p>
          <h2 className="h-section col-span-12 lg:col-span-6">Brand und Wasser: zwei Schadensfälle, individuelle Beratung.</h2>
          <p className="lead col-span-12 self-end text-cream/85 lg:col-span-5 lg:col-start-8">Ob Garderobe, Bettwäsche, Vorhänge oder Teppiche: In unserer Annahmestelle in Ettlingen klären wir mit Ihnen, welche Textilien betroffen sind und wie es weitergehen kann. Andere Schadensfälle fragen Sie bitte telefonisch bei uns an.</p>
        </div>

        <div className="wrap grid-12 mt-16 gap-y-14 lg:mt-24">
          <div className="col-span-12 lg:col-span-6">
            <p className="label">Ihr Weg zu uns</p>
            <h2 className="h-section mt-3">So unterstützen wir Sie.</h2>
            <ol className="mt-8 border-b border-cream/15">
              {steps.map(([title, text], index) => (
                <li key={title} className="grid grid-cols-[3.25rem_minmax(0,1fr)] border-t border-cream/15 py-6 md:py-7">
                  <span aria-hidden="true" className="num pt-0.5 font-display text-xl font-light text-gold-light">{index + 1}</span>
                  <div>
                    <h3 className="h-item">{title}</h3>
                    <p className="mt-2 max-w-[54ch] leading-relaxed text-cream/85">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside className="col-span-12 lg:col-span-5 lg:col-start-8">
            <h2 className="h-item">Direkte Abwicklung mit der Versicherung</h2>
            <p className="mt-4 leading-relaxed text-cream/90">{insuranceServiceCopy} Ob und in welchem Umfang Kosten übernommen werden, entscheidet Ihre Versicherung im Einzelfall. Eine Kostenzusage oder ein bestimmtes Reinigungsergebnis können wir nicht garantieren.</p>
            <Checklist />
          </aside>
        </div>
      </section>

      <FAQ className="border-t border-cream/10" ids={['schaden-vor-abgabe', 'schaden-versicherung', 'schaden-umfang']} eyebrow="Fragen zu Versicherungsschäden" title="Das sollten Sie vor der Abgabe wissen." />

      <section className="bg-ink-800">
        <div className="split-l grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-x-[clamp(2rem,6vw,6.5rem)]">
          <Reveal group className="py-14 pr-[var(--edge)] lg:self-center lg:py-24 lg:pr-0">
            <h2 className="h-section">Sprechen Sie uns persönlich an.</h2>
            <p className="lead num-text mt-5 text-cream/85">Textilreinigung Ettlingen, Durlacher Str. 23, 76275 Ettlingen. Rufen Sie uns an oder schreiben Sie uns, bevor Sie betroffene Textilien abgeben.</p>
            <CTAGroup className="mt-8" />
            <Link to="/kontakt" className="link group mt-4 inline-flex min-h-11 items-center gap-2">
              Kontakt und Anfahrt
              <ArrowRight className="h-4 w-4 transition-transform duration-ui ease-out group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </Reveal>
          <div className="-ml-[var(--edge)] overflow-hidden h-[40svh] min-h-64 lg:ml-0 lg:h-auto lg:min-h-[34rem]">
            <img data-care-photo="true" src="/images/leistungen.webp" alt="" width="1600" height="1200" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </>
  )
}

// Merkhilfe zum Abhaken. Der Haken zeichnet sich, gespeichert oder gesendet wird nichts.
function Checklist() {
  const [done, setDone] = useState([])
  const toggle = (i) => setDone((list) => (list.includes(i) ? list.filter((n) => n !== i) : [...list, i]))
  return (
    <fieldset className="mt-8 rounded-panel bg-ink-800 px-5 pb-3 pt-5 lg:px-7 lg:pt-6">
      <legend className="float-left w-full"><h3 className="font-display text-xl font-medium">Für die Vorberatung hilfreich</h3></legend>
      <ul className="clear-both pt-2">
        {helpful.map((text, i) => (
          <li key={text} className="border-t border-cream/15 first:border-0">
            <label className="flex min-h-12 cursor-pointer items-start gap-3.5 py-3 leading-relaxed">
              <input type="checkbox" className="peer sr-only" checked={done.includes(i)} onChange={() => toggle(i)} />
              <span aria-hidden="true" className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border transition-colors duration-ui peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-focus-visible:outline-gold-light ${done.includes(i) ? 'border-gold-light bg-gold/25' : 'border-cream/40'}`}>
                <svg viewBox="0 0 24 24" data-on={done.includes(i)} className="tick h-4 w-4 text-gold-light" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path pathLength="1" d="m5 12.5 4.4 4.5L19 7.5" /></svg>
              </span>
              <span>{text}</span>
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
