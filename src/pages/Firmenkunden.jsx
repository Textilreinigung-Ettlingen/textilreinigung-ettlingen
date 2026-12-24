import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PageHero from '../components/layout/PageHero'
import Corporate from '../components/sections/Corporate'
import FAQ from '../components/sections/FAQ'

export default function Firmenkunden() {
  useDocumentMeta('/firmenkunden')

  return (
    <>
      <PageHero
        eyebrow="Firmenkunden"
        title="Textilpflege für Firmenkunden in Ettlingen"
        subtitle="Von der Arztpraxis bis zum Hotel: Wir besprechen die Textilpflege und den passenden Rhythmus für Ihren Betrieb."
        image="/images/firmenkunden.webp"
        links={[
          { label: 'Leistungen im Überblick', to: '/leistungen' },
          { label: 'Kontakt für Firmenkunden', to: '/kontakt' },
        ]}
      />
      <Corporate />
      <FAQ
        ids={['firmenkunden-termine', 'firmenkunden-anfrage', 'firmenkunden-preis', 'firmenkunden-praxis']}
        eyebrow="Fragen von Firmenkunden"
        title="Was Sie vor der Zusammenarbeit wissen sollten."
      />
    </>
  )
}
