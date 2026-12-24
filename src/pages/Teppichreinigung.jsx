import { Link } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import CTAGroup from '../components/ui/CTAGroup'
import FAQ from '../components/sections/FAQ'

export default function Teppichreinigung() {
  useDocumentMeta('/teppichreinigung')
  return (
    <>
      <PageHero eyebrow="Teppichreinigung" title="Teppichreinigung in Ettlingen" subtitle="Orient- und Wollteppiche verdienen besondere Sorgfalt. Lassen Sie sich in unserer Annahmestelle beraten – zur Reinigung, zum Preis und zum weiteren Ablauf." />
      <section className="bg-ink-800 py-16 text-cream md:py-24">
        <div className="container-premium grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-medium">Wie läuft die Teppichreinigung ab?</h2>
            <ol className="mt-6 list-decimal space-y-4 pl-5 text-cream/80">
              <li>Bringen Sie Ihren Teppich in die Durlacher Straße 23 in Ettlingen oder vereinbaren Sie eine Abholung.</li>
              <li>Wir besprechen Material, Zustand, Größe und den passenden Umfang der Reinigung.</li>
              <li>Sie erhalten eine Auskunft über Preis und voraussichtliche Fertigstellung.</li>
              <li>Holen Sie den gereinigten Teppich ab oder stimmen Sie eine Lieferung mit uns ab.</li>
            </ol>
          </div>
          <div className="rounded-2xl border border-gold/25 bg-ink-700 p-7 md:p-9">
            <h2 className="font-display text-2xl font-medium">Preis und Beratung</h2>
            <p className="mt-4 leading-relaxed text-cream/75">Der Preis richtet sich nach Größe, Material, Zustand und gewünschter Behandlung. Kontaktieren Sie uns für eine verbindliche Auskunft. Abholung und Lieferung stimmen wir persönlich mit Ihnen ab.</p>
            <Link to="/kontakt" className="mt-4 inline-block text-sm font-medium text-gold-light underline underline-offset-4">Anfahrt und Öffnungszeiten</Link>
            <div className="mt-6"><CTAGroup /></div>
            <Link to="/preise" className="mt-6 inline-block text-gold-light underline underline-offset-4">Alle Reinigungspreise ansehen</Link>
          </div>
        </div>
      </section>
      <FAQ ids={['teppich-abholung', 'teppich-groesse', 'teppich-material']} eyebrow="Häufige Fragen" title="Maße, Material und Abholung" />
    </>
  )
}
