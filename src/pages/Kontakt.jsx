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
        title="Wir freuen uns auf Sie."
        subtitle="Rufen Sie an, schreiben Sie uns per WhatsApp oder besuchen Sie uns direkt in der Durlacher Str. 23 in Ettlingen."
        image="/images/handgebuegelt.webp"
        imagePosition="center 30%"
      />
      <HolidayHours />
      <Contact />
    </>
  )
}
