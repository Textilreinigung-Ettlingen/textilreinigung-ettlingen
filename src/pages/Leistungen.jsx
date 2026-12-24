import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import Services from '../components/sections/Services'
import QualityPromise from '../components/sections/QualityPromise'
import FAQ from '../components/sections/FAQ'

export default function Leistungen() {
  useDocumentMeta('/leistungen')

  return (
    <>
      <PageHero
        eyebrow="Leistungen"
        title="Textilreinigung und Wäscherei in Ettlingen"
        subtitle="Persönliche Beratung und Annahme für Business-Garderobe, Haushaltstextilien und besondere Textilien. Sprechen Sie uns in Ettlingen auf die passende Reinigung an."
        image="/images/leistungen.webp"
        links={[
          { label: 'Preise der Textilreinigung', to: '/preise' },
          { label: 'Hemdenservice und Abo-Karten', to: '/hemdenservice' },
          { label: 'Textilpflege für Firmenkunden', to: '/firmenkunden' },
          { label: 'Versicherungsschäden: Brand und Wasser', to: '/versicherungsschaeden' },
        ]}
      />
      <Services />
      <QualityPromise />
      <FAQ ids={['dauer', 'express', 'material-besonderheiten']} eyebrow="Fragen zur Textilpflege" title="Dauer, Express-Service und besondere Materialien." />
    </>
  )
}
