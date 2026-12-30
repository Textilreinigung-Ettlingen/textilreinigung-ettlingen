import { useEffect } from 'react'
import { Link } from 'react-router-dom'

// 404: ein leerer Bügel, ein Satz, ein Weg zurück.
export default function NotFound() {
  useEffect(() => {
    document.title = 'Seite nicht gefunden | Textilreinigung Ettlingen'
    document.querySelector('meta[name="robots"]')?.setAttribute('content', 'noindex, follow')
    document.querySelector('link[rel="canonical"]')?.remove()
    document.querySelector('script[type="application/ld+json"]')?.remove()
  }, [])
  return (
    <section className="wrap grid-12 min-h-[calc(100svh-var(--head)-6rem)] items-center gap-y-10 py-16">
      <div className="col-span-12 lg:col-span-6">
        <h1 className="h-page">Seite nicht gefunden</h1>
        <p className="lead mt-5 text-cream/85">Diese Adresse gibt es nicht oder sie wurde verschoben. Hier finden Sie unsere aktuellen Leistungen und Preise.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link className="btn btn-gold" to="/">Zur Startseite</Link>
          <Link className="btn btn-line" to="/leistungen">Leistungen</Link>
          <Link className="btn btn-line" to="/preise">Preise</Link>
        </div>
      </div>
      <svg viewBox="0 0 320 190" aria-hidden="true" className="order-first col-span-8 w-full text-gold-light lg:order-none lg:col-span-5 lg:col-start-8" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M160 72V58c0-9 17-12 17-27a17 17 0 0 0-34 0" />
        <path d="M160 72 22 146c-14 8-9 26 7 26h262c16 0 21-18 7-26Z" />
      </svg>
    </section>
  )
}
