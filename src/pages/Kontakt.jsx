import { useState } from 'react'
import { ArrowUpRight, Send } from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import Stage from '../components/stage/Stage'
import PageLinks from '../components/ui/PageLinks'
import OpenStatus from '../components/ui/OpenStatus'
import CTAGroup from '../components/ui/CTAGroup'
import Reveal from '../components/ui/Reveal'
import HolidayHours from '../components/sections/HolidayHours'
import { business, mailHref, telHref, temporaryClosure, isTemporaryClosureActive } from '../data/business'

// Kontakt: Wer hier landet, will Adresse, Zeiten oder Nummer. Das steht zuerst, die Bühne ist nur eine schmale Nische.
export default function Kontakt() {
  useDocumentMeta('/kontakt')

  return (
    <>
      <section className="nova-contact-hero on-stage split-l flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(18rem,29vw,34rem)] lg:gap-x-[clamp(2rem,5vw,6rem)]">
        <div className="nova-contact-copy pb-10 pr-[var(--edge)] pt-7 lg:py-14 lg:pr-0">
          <div className="nova-contact-intro"><p className="label">Kontakt</p>
          <h1 className="h-page mt-3 lg:text-[clamp(2.5rem,4.1vw,4.1rem)]">Kontakt und Öffnungszeiten in Ettlingen</h1>
          <p className="lead mt-4 text-cream/90">
            Rufen Sie an, schreiben Sie uns per WhatsApp oder besuchen Sie uns direkt in der Durlacher Str. 23 in Ettlingen.
          </p>
          </div><div className="nova-contact-details"><p className="mt-6 text-lg font-medium text-gold-light lg:text-xl"><OpenStatus fallback="Öffnungszeiten" /></p>

          <dl className="num-text mt-5 border-b border-cream/15">
            <Row label="Öffnungszeiten">
              {business.hours.map((h) => (
                <span key={h.days} className="flex flex-wrap justify-between gap-x-6 py-0.5 sm:max-w-md"><span>{h.days}:</span> <span className="num">{h.time}</span></span>
              ))}
              {isTemporaryClosureActive() && <span className="mt-2 block text-[0.9375rem] text-gold-light">{temporaryClosure.noteText}</span>}
            </Row>
            <Row label="Adresse">
              <span className="block">{business.street}</span>
              <span className="block">{business.zip} {business.city}</span>
              <a href={business.mapsUrl} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center gap-1.5">
                In Google Maps öffnen
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </a>
            </Row>
            <Row label="Telefon"><a href={telHref} className="link inline-flex min-h-11 items-center lg:min-h-8">{business.phoneDisplay}</a></Row>
            <Row label="E-Mail"><a href={mailHref} className="link inline-flex min-h-11 items-center break-all lg:min-h-8">{business.email}</a></Row>
          </dl>
          <CTAGroup className="mt-7" />
          <PageLinks
            className="mt-4"
            links={[
              { label: 'Reinigungsleistungen im Überblick', to: '/leistungen' },
              { label: 'Preisliste vor der Abgabe', to: '/preise' },
            ]}
          />
        </div></div>
        <div className="nova-contact-art -ml-[var(--edge)] h-[34svh] min-h-60 lg:sticky lg:top-[var(--head)] lg:ml-0 lg:h-[calc(100svh-var(--head))]">
          <Stage scene="kontakt" eager className="h-full">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-ink/65 [mask-image:linear-gradient(0deg,#000,transparent)]" />
          </Stage>
        </div>
      </section>

      <HolidayHours />

      <section id="kontakt" className="section">
        <div className="wrap grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-6">
            <Reveal group>
              <h2 className="h-section">Bringen Sie vorbei, was Ihnen wichtig ist.</h2>
              <p className="lead mt-5 text-cream/85">Rufen Sie an, schreiben Sie uns per WhatsApp oder besuchen Sie uns direkt in Ettlingen.</p>
              <p className="lead mt-4 text-cream/85">
                Kein Termin nötig — kommen Sie während unserer Öffnungszeiten einfach vorbei.
                Nur für Lieferung und Abholung (z. B. Teppiche oder Firmenkunden) stimmen wir
                gerne einen Termin mit Ihnen ab.
              </p>
            </Reveal>
            <div className="photo mt-10 aspect-[4/3] lg:mt-14 lg:aspect-[5/4]">
              <img data-care-photo="true" src="/images/handgebuegelt.webp" alt="" width="900" height="1350" loading="lazy" decoding="async" className="object-[50%_30%]" />
            </div>
          </div>
          <MessageForm />
        </div>
      </section>
    </>
  )
}

function Row({ label, children }) {
  return (
    <div className="grid gap-x-6 border-t border-cream/15 py-3 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
      <dt className="text-[0.9375rem] leading-7 text-cream/80">{label}</dt>
      <dd className="leading-7">{children}</dd>
    </div>
  )
}

// Öffnet nur das eigene E-Mail-Programm. Die Seite versendet und speichert nichts.
function MessageForm() {
  const [form, setForm] = useState({ name: '', message: '' })
  const [handed, setHanded] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    const subject = encodeURIComponent(`Anfrage von ${form.name || 'Website'}`)
    const body = encodeURIComponent(form.message)
    setHanded(true)
    window.location.href = `${mailHref}?subject=${subject}&body=${body}`
  }
  const set = (key) => (e) => { setHanded(false); setForm((f) => ({ ...f, [key]: e.target.value })) }

  return (
    <div className="col-span-12 self-start rounded-panel bg-ink-800 p-6 shadow-soft sm:p-8 lg:sticky lg:top-[calc(var(--head)+2rem)] lg:col-span-5 lg:col-start-8 lg:p-9">
      <h3 className="h-item">Kurze Nachricht vorbereiten</h3>
      <p className="mt-2 leading-relaxed text-cream/80">Öffnet Ihr E-Mail-Programm mit vorausgefüllter Nachricht an uns. Bitte anschließend dort auf Senden tippen.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label htmlFor="contact-name" className="mb-2 block font-medium">Ihr Name</label>
          <input id="contact-name" name="name" autoComplete="name" type="text" required placeholder="Ihr Name" value={form.name} onChange={set('name')} className="field" />
        </div>
        <div>
          <label htmlFor="contact-message" className="mb-2 block font-medium">Ihre Nachricht</label>
          <textarea id="contact-message" name="message" required rows={6} placeholder="Ihre Nachricht" value={form.message} onChange={set('message')} className="field resize-y" />
        </div>
        <button type="submit" className="btn btn-gold w-full sm:w-auto">
          <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          E-Mail-Entwurf öffnen
        </button>
        <p role="status" className="min-h-[3rem] text-[0.9375rem] leading-relaxed text-cream/85">
          {handed && <>Ihr E-Mail-Programm sollte sich jetzt öffnen. Gesendet wird erst dort. Falls nichts passiert: <a href={mailHref} className="link">{business.email}</a></>}
        </p>
      </form>
    </div>
  )
}
