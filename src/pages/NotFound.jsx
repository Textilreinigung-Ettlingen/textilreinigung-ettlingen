import { useEffect } from 'react'
import { Link } from 'react-router-dom'
export default function NotFound() {
  useEffect(() => {
    document.title = 'Seite nicht gefunden | Textilreinigung Ettlingen'
    document.querySelector('meta[name="robots"]')?.setAttribute('content','noindex, follow')
  }, [])
  return <section className="bg-ink min-h-[65vh] pt-36 pb-20 text-cream"><div className="container-premium"><h1 className="font-display text-4xl">Seite nicht gefunden</h1><p className="mt-5 max-w-lg text-cream/80">Diese Adresse gibt es nicht oder sie wurde verschoben. Hier finden Sie unsere aktuellen Leistungen und Preise.</p><Link className="btn-primary mt-7 inline-flex" to="/">Zur Startseite</Link></div></section>
}
