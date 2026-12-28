import { Link } from 'react-router-dom'
import Logo from '../ui/Logo'
import { navLinks } from '../../data/nav'
import { business, telHref, mailHref, temporaryClosure, isTemporaryClosureActive, holidayHours, holidayNoticeEnds } from '../../data/business'

const short = (day) => `${day.date.slice(8, 10)}.${day.date.slice(5, 7)}.${day.date.slice(0, 4)}`

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer id="kontakt-footer" className="on-stage border-t border-cream/10 bg-night">
      <div className="wrap grid-12 gap-y-12 py-16 md:py-24">
        <div className="col-span-12 md:col-span-6 lg:col-span-4">
          <Logo className="!h-16" loading="lazy" />
          <p className="mt-6 max-w-sm text-[0.9375rem] leading-relaxed text-cream/80">
            Annahmestelle für Business-Garderobe, Brautkleider und feine Textilien in Ettlingen. Persönliche Beratung, Abgabe und Abholung bei uns; die Reinigung erfolgt im Fachbetrieb.
          </p>
        </div>

        <div className="col-span-12 sm:col-span-6 lg:col-span-3 lg:col-start-6">
          <h3 className="label">Navigation</h3>
          <ul className="group-fade mt-4 grid grid-cols-2 gap-x-6">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="inline-flex min-h-11 items-center text-[0.9375rem] text-cream/90 hover:text-gold-light">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-12 sm:col-span-6 lg:col-span-4 lg:col-start-9">
          <h3 className="label">Kontakt</h3>
          <ul className="mt-4 text-[0.9375rem] text-cream/90">
            <li><a href={business.mapsUrl} target="_blank" rel="noreferrer" className="num inline-flex min-h-11 items-center hover:text-gold-light">{business.street}, {business.zip} {business.city}</a></li>
            <li><a href={telHref} className="num inline-flex min-h-11 items-center hover:text-gold-light">{business.phoneDisplay}</a></li>
            <li><a href={mailHref} className="inline-flex min-h-11 items-center break-all hover:text-gold-light">{business.email}</a></li>
          </ul>

          <h3 className="label mt-8">Öffnungszeiten</h3>
          <ul className="mt-3 space-y-2 text-[0.9375rem] text-cream/90">
            {business.hours.map((h) => (
              <li key={h.days} className="flex flex-wrap justify-between gap-x-6">
                <span>{h.days}</span>
                <span className="num text-cream/80">{h.time}</span>
              </li>
            ))}
          </ul>
          {Date.now() < holidayNoticeEnds && (
            <div className="num mt-5 text-sm leading-relaxed text-cream/85">
              <Link to="/kontakt" className="link">Sonderöffnungszeiten (haben Vorrang)</Link>
              <p className="mt-1">{holidayHours.filter((day) => day.opens).map(short).join(' / ')}: {holidayHours[0].opens}-{holidayHours[0].closes} Uhr</p>
              <p>{holidayHours.filter((day) => !day.opens).map(short).join(' / ')}: geschlossen</p>
            </div>
          )}
          {isTemporaryClosureActive() && (
            <p className="mt-4 rounded-field border border-gold-light/40 px-4 py-3 text-sm leading-relaxed text-gold-light">{temporaryClosure.noteText}</p>
          )}
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="wrap flex flex-col justify-between gap-2 py-5 pb-24 text-sm text-cream/80 md:flex-row md:items-center lg:pb-5">
          <p className="num">© {year} {business.name}. Alle Rechte vorbehalten.</p>
          <div className="flex items-center gap-6">
            <a href="/impressum.html" className="inline-flex min-h-11 items-center hover:text-gold-light">Impressum</a>
            <a href="/datenschutz.html" className="inline-flex min-h-11 items-center hover:text-gold-light">Datenschutz</a>
            <a href="/agb.html" className="inline-flex min-h-11 items-center hover:text-gold-light">AGB</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
