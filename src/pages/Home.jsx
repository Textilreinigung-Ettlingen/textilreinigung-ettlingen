import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Hero from '../components/sections/Hero'
import TrustBar from '../components/sections/TrustBar'
import CategoryTeasers from '../components/sections/CategoryTeasers'
import PremiumServices from '../components/sections/PremiumServices'
import Process from '../components/sections/Process'
import QualityPromise from '../components/sections/QualityPromise'
import Reviews from '../components/sections/Reviews'
import FAQ from '../components/sections/FAQ'
import ContactCTA from '../components/sections/ContactCTA'

import HolidayHours from '../components/sections/HolidayHours'

export default function Home() {
  useDocumentMeta('/')

  return (
    <>
      <Hero />
      <HolidayHours />
      <TrustBar />
      <CategoryTeasers />
      <PremiumServices />
      <Process />
      <QualityPromise />
      <Reviews />
      <FAQ ids={['schaden', 'plastikfrei']} />
      <ContactCTA />
    </>
  )
}
