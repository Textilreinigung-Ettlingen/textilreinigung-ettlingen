import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import DepthCarousel from '../ui/DepthCarousel'
import { premiumServices } from '../../data/services'

export default function PremiumServices() {
  const [index, setIndex] = useState(0)
  return (
    <section className="section overflow-x-clip">
      <div className="wrap grid-12 items-center gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <Reveal group>
            <p className="label">Premium Services</p>
            <h2 className="h-section mt-3">Zusätzliche Pflegeleistungen für Ihre Textilien.</h2>
            <p className="lead mt-5 text-cream/85">Wir beraten Sie bei der Annahme zu Premium Finish, Handbügelservice und Imprägnierung. Welche Veredelung geeignet ist, hängt vom jeweiligen Textil ab.</p>
          </Reveal>
          {/* Alle drei Leistungen bleiben immer lesbar; die Auswahl dreht nur das Bild nach vorn */}
          <ul className="mt-8 border-t border-cream/15">
            {premiumServices.map((item, i) => (
              <li key={item.title} className={`relative border-b border-cream/15 py-4 transition-[padding] duration-ui ease-out ${i === index ? 'pl-5' : ''}`}>
                <span aria-hidden="true" className={`absolute bottom-4 left-0 top-4 w-0.5 origin-top rounded-full bg-gold-light transition-transform duration-panel ease-out ${i === index ? 'scale-y-100' : 'scale-y-0'}`} />
                <h3 className="h-item">
                  <button type="button" className="min-h-11 text-left hover:text-gold-light" aria-pressed={i === index} onClick={() => setIndex(i)}>{item.title}</button>
                </h3>
                <p className="leading-relaxed text-cream/85">{item.description}</p>
                <p className="num mt-1.5 font-medium text-gold-light">
                  {(item.priceLines || [item.price]).map((price) => <span className="block" key={price}>{price}</span>)}
                </p>
              </li>
            ))}
          </ul>
          <Link to="/kontakt" className="btn btn-gold mt-8">Beratung anfragen</Link>
        </div>
        <div className="col-span-12 lg:col-span-7">
          <DepthCarousel items={premiumServices} index={index} onIndex={setIndex} label="Premium Services im Bild" /><p className="text-center text-xs text-cream/70 mt-3">Illustrative Materialaufnahmen · Reinigung im Fachbetrieb.</p>
        </div>
      </div>
    </section>
  )
}
