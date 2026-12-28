import { Link } from 'react-router-dom'
import Icon from '../ui/Icon'
import Reveal from '../ui/Reveal'
import { trustPoints } from '../../data/services'

export default function TrustBar() {
  return (
    <section id="vertrauen" className="section-tight">
      <Reveal group className="wrap nova-trust-tiles">
        {trustPoints.map((point) => {
          const plastic = point.icon === 'leaf'
          return <div key={point.title} id={plastic ? 'plastikfrei' : undefined} className={`nova-trust-tile ${plastic ? 'nova-trust-tile--plastic' : ''}`}>
            <Icon name={point.icon} className="h-6 w-6 text-gold-light" strokeWidth={1.5} />
            <h3 className="h-item mt-3">{point.title}</h3>
            <p className="mt-2 leading-relaxed text-cream/90">{point.description}</p>
            {point.href && <Link to={point.href} className="link mt-1 inline-flex min-h-11 items-center">Hilfe bei Brand und Wasserschaden</Link>}
            {plastic && <details className="mt-2"><summary className="py-2">Mehr zu unserem Kleidersack</summary><div className="nova-plastic-detail"><h2 className="font-display text-lg">Bewusst plastikfrei — für ein sauberes Ettlingen.</h2><p className="mt-2">Uns liegt der Schutz unserer Umwelt und unserer Heimatstadt Ettlingen sehr am Herzen. Deshalb verzichten wir bewusst auf Einweg-Plastikfolie. Stattdessen erhalten Sie Ihre gereinigten Textilien auf Wunsch in einem wiederverwendbaren Kleidersack, den Sie einfach zur nächsten Abgabe und Abholung wieder mitbringen können.</p><img className="mt-3" src="/images/preise.webp" srcSet="/images/preise-480.webp 480w, /images/preise-800.webp 800w, /images/preise.webp 1200w" sizes="(max-width:640px) calc(100vw - 40px), 480px" fetchpriority="low" alt="" width="1200" height="1812" loading="lazy" decoding="async" /></div></details>}
          </div>
        })}
      </Reveal>
    </section>
  )
}