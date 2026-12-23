import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import Contact from '../components/sections/Contact'
import HolidayHours from '../components/sections/HolidayHours'

export default function Kontakt() {
  useDocumentMeta('/kontakt')

  return (
    <>
      <PageHero
        eyebrow="Kontakt"
        title="Kontakt und Öffnungszeiten in Ettlingen"
        subtitle="Rufen Sie an, schreiben Sie uns per WhatsApp oder besuchen Sie uns direkt in der Durlacher Str. 23 in Ettlingen."
        image="/images/handgebuegelt.webp"
        imagePosition="center 30%"
        links={[
          { label: 'Reinigungsleistungen im Überblick', to: '/leistungen' },
          { label: 'Preisliste vor der Abgabe', to: '/preise' },
        ]}
      />
      <HolidayHours />
      <Contact />
    </>
  )
}
