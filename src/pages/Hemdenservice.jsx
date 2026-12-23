import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import ShirtService from '../components/sections/ShirtService'
import Process from '../components/sections/Process'

export default function Hemdenservice() {
  useDocumentMeta('/hemdenservice')

  return (
    <>
      <PageHero
        eyebrow="Hemdenservice"
        title="Hemdenreinigung und Bügelservice in Ettlingen"
        subtitle="Ob einzeln oder im Paket: Ihre Hemden sind bei uns in besten Händen, auf Bügel oder gelegt, ganz nach Ihrem Alltag."
        image="/images/hemdenservice.webp"
        links={[
          { label: 'Preisliste der Textilreinigung', to: '/preise' },
          { label: 'Öffnungszeiten und Abgabe', to: '/kontakt' },
        ]}
      />
      <ShirtService />
      <Process />
    </>
  )
}
