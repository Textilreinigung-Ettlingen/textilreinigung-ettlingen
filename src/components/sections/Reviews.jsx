import { ArrowUpRight, Star } from 'lucide-react'
import Reveal from '../ui/Reveal'
import Odometer from '../ui/Odometer'
import { googleReviewUrl, googleReviewSnapshot, brandQuotes } from '../../data/reviews'

// Links der belegte Google-Stand als große Zahl, rechts die eigenen Grundsätze (keine Kundenstimmen).
export default function Reviews() {
  const { rating, count, verifiedOn } = googleReviewSnapshot
  const displayRating = rating.toFixed(1).replace('.', ',')
  const displayDate = verifiedOn.split('-').reverse().join('.')
  return (
    <section className="section bg-ink-800">
      <div className="wrap">
        <Reveal group className="grid-12 gap-y-4">
          <p className="label col-span-12">Vertrauen</p>
          <h2 className="h-section col-span-12 lg:col-span-7">Was uns antreibt — und wo Sie es nachlesen können.</h2>
          <p className="lead col-span-12 text-cream/85 lg:col-span-4 lg:col-start-9 lg:self-end">Persönliche Beratung und offen einsehbare Richtpreise. Lesen Sie die Erfahrungen unserer Kundinnen und Kunden direkt bei Google.</p>
        </Reveal>

        <div className="grid-12 mt-14 gap-y-14 lg:mt-20">
          <div className="col-span-12 md:col-span-5">
            <div aria-hidden="true" className="font-display text-[clamp(6.5rem,17vw,14rem)] font-light leading-none tracking-[-0.03em] text-gold-light"><Odometer value={displayRating} enter /></div>
            <p className="num mt-4 text-lg"><strong className="font-medium text-gold-light">{displayRating} von 5 Sternen</strong> aus {count} Google-Bewertungen <span className="block text-[0.9375rem] text-cream/80">(Stand {displayDate})</span></p>
            <a href={googleReviewUrl} target="_blank" rel="noreferrer" className="btn btn-line mt-6 !whitespace-normal py-3 text-left">
              <Star className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              Echte Google Bewertungen ansehen
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
          <div className="col-span-12 space-y-10 md:col-span-6 md:col-start-7">
            {brandQuotes.map((item, i) => (
              <Reveal key={item.quote} as="figure" className={['', 'lg:pl-12', 'lg:pl-24'][i]}>
                <p className="quote text-balance font-display text-[clamp(1.375rem,1.1rem+1vw,1.9rem)] font-medium italic leading-snug">{item.quote}</p>
                <figcaption className="mt-2 text-[0.9375rem] text-cream/80">{item.context}</figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
