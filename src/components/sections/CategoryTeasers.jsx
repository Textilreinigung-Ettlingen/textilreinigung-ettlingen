import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from '../ui/Reveal'
import TiltPhoto from '../ui/TiltPhoto'
import MiniCare from '../ui/MiniCare'

// Drei Bereiche als Bildstrecke mit wechselnden Formaten. Der Text steht neben den Fotos, nie darauf.
export default function CategoryTeasers() {
  return (
    <section className="section modern-category bg-ink-800">
      <div className="wrap">
        <Reveal group className="grid-12 gap-y-4">
          <p className="label col-span-12">Im Detail</p>
          <h2 className="h-section col-span-12 lg:col-span-7">Für jede Kategorie der richtige Anspruch.</h2>
          <p className="lead col-span-12 self-end text-cream/85 lg:col-span-4 lg:col-start-9">Drei Bereiche mit weiteren Informationen zu Pflege, Leistungen und Beratung.</p>
        </Reveal>

        <div className="modern-category-grid grid-12 mt-12 gap-y-14 lg:mt-20">
          <Teaser
            className="col-span-12 lg:col-span-6 lg:row-span-2"
            to="/brautkleid" title="Brautkleidreinigung" text="Brautkleidreinigung und Beratung zur Pflege und Aufbewahrung."
            care="bridal-detail" image="/images/brautkleid.webp" alt="Brautkleid auf Schneiderpuppe" width="1100" height="1100"
            frame="aspect-square lg:aspect-[5/6]" imageClass="object-[50%_100%]"
          />
          <Teaser
            className="col-span-12 sm:col-span-7 lg:col-span-5 lg:col-start-8"
            to="/hemdenservice" title="Hemdenservice" text="Hemdenservice mit Karten für Ihren Alltag, auf Bügel oder gelegt."
            care="iron" image="/images/hemdenservice.webp" alt="Frisch gebügelte Hemden auf Bügeln — Hemdenservice Textilreinigung Ettlingen" width="1200" height="1800"
            frame="aspect-[4/3]" imageClass="object-[50%_38%]"
          />
          <Teaser
            className="col-span-12 sm:col-span-5 lg:col-span-4 lg:col-start-9"
            to="/firmenkunden" title="Firmenkunden" text="Textilpflege im abgestimmten Rhythmus Ihres Betriebs."
            care="linen" image="/images/firmenkunden.webp" alt="Gefaltete Handtücher für Hotellerie und Gastronomie — Firmenkunden Textilreinigung Ettlingen" width="1200" height="808"
            frame="aspect-[4/3] sm:aspect-[5/4]"
          />
        </div>

        <ul className="group-fade mt-16 border-t border-cream/15">
          {[
            ['/teppichreinigung', 'Teppichreinigung in Ettlingen'],
            ['/leistungen', 'Alle Leistungen im Überblick'],
            ['/preise', 'Preisliste ansehen'],
          ].map(([to, label]) => (
            <li key={to} className="border-b border-cream/15">
              <Link to={to} className="group flex min-h-16 items-center justify-between gap-4 font-display text-xl font-medium hover:text-gold-light md:min-h-20 md:text-2xl">
                {label}
                <ArrowRight className="h-5 w-5 shrink-0 text-gold-light transition-transform duration-ui ease-out group-hover:translate-x-1.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Teaser({ to, title, text, image, alt, width, height, frame, imageClass = '', className, care }) {
  return (
    <Reveal className={`modern-category-item ${className}`}>
      <Link to={to} className="modern-category-link group block rounded-panel">
        <TiltPhoto>
          <div className={`modern-category-photo photo bg-black ${frame}`}>
            <img data-care-photo="true" src={image} srcSet={`${image.replace(/\.webp$/,'-480.webp')} 480w, ${image.replace(/\.webp$/,'-800.webp')} 800w, ${image} ${width}w`} sizes="(min-width:1024px) 600px, (min-width:640px) 50vw, calc(100vw - 40px)" fetchpriority="low" alt={alt} width={width} height={height} loading="lazy" decoding="async" className={imageClass} />{care&&<MiniCare kind={care}/>}
          </div>
        </TiltPhoto>
        <div className="modern-category-copy"><h3 className="h-item mt-5 group-hover:text-gold-light">{title}</h3>
        <p className="mt-1.5 max-w-md leading-relaxed text-cream/85">{text}</p>
        <span className="link mt-2 inline-flex min-h-11 items-center">Entdecken <ArrowRight size={14} className="ml-2" aria-hidden="true"/></span></div>
      </Link>
    </Reveal>
  )
}
