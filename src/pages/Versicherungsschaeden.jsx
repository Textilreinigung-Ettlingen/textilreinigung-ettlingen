import { Link } from 'react-router-dom'
import { Flame, Droplets, ShieldCheck, ClipboardList, ArrowUpRight } from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import CTAGroup from '../components/ui/CTAGroup'
import FAQ from '../components/sections/FAQ'
import { insuranceServiceCopy } from '../data/services'

const causes = [
  {
    icon: Flame,
    title: 'Brandschäden',
    text: 'Rauch, Ruß und Brandgeruch können Kleidung und Heimtextilien belasten, auch wenn sie äußerlich unversehrt erscheinen. Beschreiben Sie uns den Schaden telefonisch, damit wir gemeinsam den möglichen Umfang der Textilpflege besprechen können. Ob eine Reinigung sinnvoll ist, hängt vom jeweiligen Zustand ab.',
  },
  {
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

export default function Versicherungsschaeden() {
  useDocumentMeta('/versicherungsschaeden')

  return (
    <>
      <PageHero
        eyebrow="Versicherungsschäden"
        title="Brand- und Wasserschäden an Textilien in Ettlingen"
        subtitle="Wenn Kleidung, Teppiche oder Heimtextilien durch einen Schaden betroffen sind, stehen wir Ihnen mit persönlicher Vorberatung und der direkten Abwicklung mit Ihrer Versicherung zur Seite."
        image="/images/leistungen.webp"
        links={[
          { label: 'Kontakt und Öffnungszeiten', to: '/kontakt' },
          { label: 'Weitere Leistungen der Textilreinigung', to: '/leistungen' },
        ]}
      />
      <section className="bg-ink-800 py-16 text-cream md:py-24">
        <div className="container-premium">
          <div className="max-w-3xl">
            <span className="eyebrow text-gold-light">Textilpflege nach einem Schaden</span>
            <h2 className="mt-5 font-display text-3xl font-medium md:text-4xl">Brand und Wasser: zwei Schadensfälle, individuelle Beratung.</h2>
            <p className="mt-5 leading-relaxed text-cream/80">Ob Garderobe, Bettwäsche, Vorhänge oder Teppiche: In unserer Annahmestelle in Ettlingen klären wir mit Ihnen, welche Textilien betroffen sind und wie es weitergehen kann. Andere Schadensfälle fragen Sie bitte telefonisch bei uns an.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {causes.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-gold/25 bg-ink-700 p-7 md:p-9">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-gradient text-ink">
                  <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.6} />
                </div>
                <h3 className="mt-6 font-display text-2xl font-medium">{title}</h3>
                <p className="mt-4 leading-relaxed text-cream/80">{text}</p>
              </article>
            ))}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-cream/80">Bei noch nicht gesicherten Brand- oder Wasserschäden hat Ihre Sicherheit Vorrang. Bringen Sie stark belastete Textilien erst nach Rücksprache mit uns zur Annahmestelle.</p>
        </div>
      </section>
      <section className="border-t border-cream/10 bg-ink py-16 text-cream md:py-24">
        <div className="container-premium grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="eyebrow text-gold-light">Ihr Weg zu uns</span>
            <h2 className="mt-5 font-display text-3xl font-medium md:text-4xl">So unterstützen wir Sie.</h2>
            <ol className="mt-8 space-y-6">
              {steps.map(([title, text], index) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/50 text-sm font-medium text-gold-light">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display text-xl font-medium">{title}</h3>
                    <p className="mt-2 leading-relaxed text-cream/80">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside className="self-start rounded-2xl border border-gold/30 bg-ink-700 p-6 md:p-9">
            <ShieldCheck aria-hidden="true" className="h-8 w-8 text-gold-light" strokeWidth={1.5} />
            <h2 className="mt-4 font-display text-2xl font-medium">Direkte Abwicklung mit der Versicherung</h2>
            <p className="mt-4 leading-relaxed text-cream/80">{insuranceServiceCopy} Ob und in welchem Umfang Kosten übernommen werden, entscheidet Ihre Versicherung im Einzelfall. Eine Kostenzusage oder ein bestimmtes Reinigungsergebnis können wir nicht garantieren.</p>
            <div className="mt-6 border-t border-cream/10 pt-5">
              <h3 className="flex items-center gap-2 font-display text-lg font-medium"><ClipboardList aria-hidden="true" className="h-5 w-5 shrink-0 text-gold-light" /> Für die Vorberatung hilfreich</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-cream/80">
                <li>Eine kurze Beschreibung des Schadens</li>
                <li>Welche und wie viele Textilien betroffen sind</li>
                <li>Falls bereits vorhanden: Fotos, Schadennummer und Ansprechpartner der Versicherung</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
      <FAQ ids={['schaden-vor-abgabe', 'schaden-versicherung', 'schaden-umfang']} eyebrow="Fragen zu Versicherungsschäden" title="Das sollten Sie vor der Abgabe wissen." />
      <section className="border-t border-cream/10 bg-ink-800 py-16 text-cream md:py-24">
        <div className="container-premium">
          <h2 className="font-display text-3xl font-medium md:text-4xl">Sprechen Sie uns persönlich an.</h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-cream/80">Textilreinigung Ettlingen, Durlacher Str. 23, 76275 Ettlingen. Rufen Sie uns an oder schreiben Sie uns, bevor Sie betroffene Textilien abgeben.</p>
          <div className="mt-7"><CTAGroup /></div>
          <Link to="/kontakt" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-gold-light underline underline-offset-4">Kontakt und Anfahrt <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  )
}
