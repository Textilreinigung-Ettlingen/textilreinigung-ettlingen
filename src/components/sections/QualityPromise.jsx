import Reveal from '../ui/Reveal'
import { qualityPromises } from '../../data/process'

export default function QualityPromise({ className = '' }) {
  return (
    <section className={`section ${className}`}>
      <div className="wrap grid-12 gap-y-10">
        <Reveal group className="col-span-12 lg:sticky lg:top-40 lg:col-span-4 lg:self-start">
          <p className="label">Unser Service</p>
          <h2 className="h-section mt-3">Darauf legen wir bei Beratung und Annahme Wert.</h2>
        </Reveal>
        <div className="group-fade col-span-12 lg:col-span-7 lg:col-start-6">
          {qualityPromises.map((item, i) => (
            <div key={item.title} className={`grid gap-x-8 gap-y-2 border-cream/15 py-7 md:grid-cols-[2fr_3fr] md:py-9 ${i ? 'border-t' : 'lg:pt-1'}`}>
              <h3 className="h-item">{item.title}</h3>
              <p className="leading-relaxed text-cream/85 md:pt-1 md:text-lg">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
