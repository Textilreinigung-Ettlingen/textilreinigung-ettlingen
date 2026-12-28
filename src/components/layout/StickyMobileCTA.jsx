import { Phone, MessageCircle } from 'lucide-react'
import { business, telHref, whatsappHref } from '../../data/business'

export default function StickyMobileCTA() {
  return (
    <div className="on-stage no-print fixed inset-x-0 bottom-0 z-40 flex border-t border-cream/15 bg-night pb-[env(safe-area-inset-bottom)] lg:hidden">
      <a href={telHref} className="flex min-h-14 flex-1 items-center justify-center gap-2 border-r border-cream/15 text-[0.9375rem] font-medium text-cream active:bg-ink-700">
        <Phone className="h-4 w-4 text-gold-light" strokeWidth={2} aria-hidden="true" />
        Anrufen
      </a>
      <a href={whatsappHref} target="_blank" rel="noreferrer" className="flex min-h-14 flex-1 items-center justify-center gap-2 text-[0.9375rem] font-medium text-cream active:bg-ink-700">
        <MessageCircle className="h-4 w-4 text-gold-light" strokeWidth={2} aria-hidden="true" />
        WhatsApp
      </a>
      <span className="sr-only">{business.name}</span>
    </div>
  )
}
