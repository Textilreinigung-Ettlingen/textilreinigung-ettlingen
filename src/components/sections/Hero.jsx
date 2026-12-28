import { Link } from 'react-router-dom'
import { ChevronDown, ArrowUpRight } from 'lucide-react'
import SeasonalDecoration from '../ui/SeasonalDecoration'
import CTAGroup from '../ui/CTAGroup'
import MaterialLab from './MaterialLab'
import './material-lab.css'

export default function Hero() {
  return (
    <section id="top" data-track className="material-hero on-stage relative isolate overflow-hidden bg-night">
      <div className="material-copy">
        <p className="material-eyebrow"><span aria-hidden="true"/> TEXTILREINIGUNG · ETTLINGEN</p>
        <h1 className="material-title"><span className="sr-only">Textilreinigung Ettlingen – für </span><span>Textilien,</span>{' '}<span>die etwas</span>{' '}<em>bedeuten.</em></h1>
        <p className="material-lead">Persönliche Beratung in Ettlingen.</p>
        <Link to="/preise" className="material-primary-link">Preise ansehen <ArrowUpRight size={18} aria-hidden="true"/></Link>
      </div>
      <MaterialLab />
      <div className="material-info">
        <p className="material-description">Ihre Annahmestelle für Textilreinigung in Ettlingen: Von Anzügen über Brautkleider bis zur Firmenwäsche beraten wir Sie und nehmen Ihre Textilien entgegen. Die Reinigung erfolgt im Fachbetrieb.</p>
        <CTAGroup className="material-contact" />
        <div className="material-address"><span className="num">Durlacher Straße 23, 76275 Ettlingen</span> <Link to="/kontakt" className="link">Öffnungszeiten & Anfahrt</Link></div>
        <div className="material-foot"><span>Vor Ort <span>Persönliche Beratung</span></span><a href="#vertrauen" aria-label="Entdecken, weiter scrollen">Entdecken <ChevronDown size={16} aria-hidden="true"/></a></div>
      </div>
      <SeasonalDecoration />
    </section>
  )
}
