import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import ShirtService from '../components/sections/ShirtService'
import FAQ from '../components/sections/FAQ'

export default function Hemdenservice() {
  useDocumentMeta('/hemdenservice')

  return (
    <>
      <PageHero
        eyebrow="Hemdenservice"
        title="Hemdenreinigung und Bügelservice in Ettlingen"
        subtitle="Ob einzeln oder im Paket: Hemden auf Bügel oder gelegt, passend zu Ihrem Alltag. Wir beraten Sie bei der Annahme."
        image="/images/hemdenservice.webp"
        links={[
          { label: 'Preisliste der Textilreinigung', to: '/preise' },
          { label: 'Öffnungszeiten und Abgabe', to: '/kontakt' },
        ]}
      />
      <ShirtService />
      <FAQ ids={['hemden-karte', 'hemden-finish', 'hemden-flecken']} eyebrow="Fragen zum Hemdenservice" title="Einzeln, auf Bügel oder auf Karte?" />
    </>
  )
}
