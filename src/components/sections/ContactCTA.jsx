import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import CTAGroup from '../ui/CTAGroup'
import { business } from '../../data/business'
import logoFull from '../../assets/logo-full-web.png'

export default function ContactCTA() {
  return (
    <section className="on-stage section relative overflow-hidden bg-night">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,rgba(176,138,62,0.2),transparent_70%)]" />
      <div className="wrap relative text-center">
        <Reveal group>
          <img src={logoFull} alt="Textilreinigung Ettlingen" loading="lazy" className="mx-auto h-28 w-auto object-contain md:h-40" />
          <p className="label mt-10">Kontakt</p>
          <h2 className="h-section mx-auto mt-3 max-w-[16em]">Bringen Sie vorbei, was Ihnen wichtig ist.</h2>
          <p className="lead mx-auto mt-5 text-cream/85">
            {business.street}, {business.zip} {business.city} — rufen Sie an, schreiben Sie
            uns per WhatsApp oder besuchen Sie uns direkt.
          </p>
          <CTAGroup className="mt-9 justify-center" />
          <Link to="/kontakt" className="link mt-4 inline-flex min-h-11 items-center text-[0.9375rem]">Zur vollständigen Kontaktseite mit Karte & Formular</Link>
        </Reveal>
      </div>
    </section>
  )
}
