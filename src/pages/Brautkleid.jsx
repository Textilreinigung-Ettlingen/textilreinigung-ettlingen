import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import Bridal from '../components/sections/Bridal'
import Process from '../components/sections/Process'
import FAQ from '../components/sections/FAQ'

export default function Brautkleid() {
  useDocumentMeta('/brautkleid')

  return (
    <>
      <PageHero
        eyebrow="Brautkleidreinigung"
        title="Brautkleidreinigung in Ettlingen"
        subtitle="Vom ersten Tanz bis zur späteren Aufbewahrung: In unserer Annahmestelle beraten wir Sie zur Reinigung und Pflege Ihres Brautkleids."
        image="/images/premium-finish.webp"
        imagePosition="center 35%"
        links={[
          { label: 'Preisliste für die Reinigung', to: '/preise' },
          { label: 'Abgabe und Beratung in Ettlingen', to: '/kontakt' },
        ]}
      />
      <Bridal />
      <Process />
      <FAQ
        ids={['brautkleid-hand', 'brautkleid-dauer', 'material-besonderheiten']}
        eyebrow="Fragen zum Brautkleid"
        title="Was Bräute uns am häufigsten fragen."
      />
    </>
  )
}
