import { MapPin, MessageCircle, Phone } from 'lucide-react'
import MagneticButton from './MagneticButton'
import { business, telHref, whatsappHref, directionsHref } from '../../data/business'

// Feste Reihenfolge: Anrufen, WhatsApp, Route
export default function CTAGroup({ className = '' }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-3 ${className}`}>
      <MagneticButton href={telHref} className="btn btn-gold num" aria-label={`Anrufen: ${business.phoneDisplay}`}>
        <Phone className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        {business.phoneDisplay}
      </MagneticButton>
      <MagneticButton href={whatsappHref} target="_blank" rel="noreferrer" className="btn btn-line">
        <MessageCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        WhatsApp
      </MagneticButton>
      <a href={directionsHref} target="_blank" rel="noreferrer" className="link inline-flex min-h-12 items-center gap-1.5 px-2 text-[0.9375rem]">
        <MapPin className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        Route planen
      </a>
    </div>
  )
}
