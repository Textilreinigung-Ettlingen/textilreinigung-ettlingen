import { Link, useLocation } from 'react-router-dom'
import { localGuidance, sourceLinks } from '../../data/localGuidance'
import RegionalMap from './RegionalMap'
import { directionsHref } from '../../data/business'

export default function LocalGuidance() {
  const { pathname } = useLocation()
  const guide = localGuidance[pathname]
  if (!guide) return null
  const source = sourceLinks[guide.source]
  return (
    <section className="section-tight border-t border-cream/10" aria-labelledby="local-guidance-title">
      <div className="wrap">
        <div className="grid-12 gap-y-5">
          <div className="col-span-12 lg:col-span-7">
            <h2 className="h-item" id="local-guidance-title">{guide.heading}</h2>
            <p className="mt-4 max-w-[72ch] leading-relaxed text-cream/85">{guide.answer}</p>
            {pathname === '/kontakt' && (
              <div className="mt-5 max-w-[72ch] border-t border-cream/10 pt-4">
                <h3 className="h-item !text-lg">Orte im Umkreis von etwa 5 km</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/85">Unsere Annahmestelle befindet sich ausschließlich in Ettlingen. Im Umkreis von rund 5 km Luftlinie liegen auch Teile von Karlsruhe, etwa Rüppurr und Weiherfeld-Dammerstock, sowie Busenbach in Waldbronn. Die tatsächliche Anfahrt kann länger sein; bitte nutzen Sie den Routenplaner.</p>
                <RegionalMap />
                <p className="mt-3 text-sm leading-relaxed text-cream/85">Aus Rüppurr (Ostendorfplatz) verkehren die Stadtbahnlinien S1/S11 Richtung Ettlingen; Haltestellen dort sind unter anderem Erbprinz/Schloss und Ettlingen Stadt. Bitte prüfen Sie Ihre aktuelle Verbindung.</p>
                <div className="mt-1 flex flex-col items-start gap-1">
                  <a className="link mt-1 inline-flex min-h-11 items-center text-sm" href="https://www.kvv.de/fahrplan/fahrplanauskunft.html">Fahrplanauskunft beim KVV</a>
                  <a className="link mt-2 inline-flex min-h-11 items-center text-sm" href={directionsHref}>Route zur Annahmestelle in Ettlingen planen</a>
                </div>
              </div>
            )}
            {source && <a className="link mt-3 inline-flex min-h-11 items-center text-sm" href={source.url}>{source.label}</a>}
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <h3 className="label">Passende Informationen</h3>
            <ul className="mt-2">
              {guide.links.map(([to, label]) => <li key={to}><Link className="link inline-flex min-h-11 items-center text-sm" to={to}>{label}</Link></li>)}
            </ul>
          </div>
        </div>
        {pathname !== '/' && (
          <nav aria-label="Brotkrumennavigation" className="mt-5 border-t border-cream/10 pt-2 text-sm text-cream/80">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><Link className="link inline-flex min-h-11 items-center" to="/">Startseite</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{guide.short}</li>
            </ol>
          </nav>
        )}
      </div>
    </section>
  )
}
