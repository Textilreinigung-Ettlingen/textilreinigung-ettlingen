import { insuranceServiceCopy } from './services.js'

export const processSteps = [
  {
    step: '01',
    title: 'Abgabe',
    description: 'Bringen Sie Ihre Textilien vorbei oder vereinbaren Sie eine Abholung — persönlich, telefonisch oder per WhatsApp.',
  },
  {
    step: '02',
    title: 'Beratung',
    description: 'Wir besprechen Material, Zustand und gewünschte Behandlung bei der Abgabe.',
  },
  {
    step: '03',
    title: 'Reinigung',
    description: 'Wir besprechen die passende Reinigungsleistung und informieren Sie zum weiteren Ablauf.',
  },
  {
    step: '04',
    title: 'Qualitätskontrolle',
    description: 'Vor der Ausgabe prüfen wir jedes Textil ein zweites Mal auf Sauberkeit, Fall und Finish.',
  },
  {
    step: '05',
    title: 'Veredelung',
    description: 'Auf Wunsch mit Premium Finish, Imprägnierung oder Handbügelservice — der letzte Schliff.',
  },
  {
    step: '06',
    title: 'Abholung & Lieferung',
    description: 'Fertig zur Abholung bei uns oder direkt zu Ihnen geliefert — ganz wie es in Ihren Alltag passt.',
  },
]

export const qualityPromises = [
  {
    title: 'Persönliche Beratung',
    description: 'Ihre Fragen zur Pflege und zur Annahme besprechen wir persönlich.',
  },
  {
    title: 'Materialschutz',
    description: 'Jedes Textil wird nach seinem Material behandelt, nie nach Schema F.',
  },
  {
    title: 'Transparente Preise',
    description: 'Klare Kalkulation ohne versteckte Kosten — vor der Reinigung wie danach.',
  },
  {
    title: 'Schadensfälle',
    description: insuranceServiceCopy,
  },
]

export const corporateIndustries = [
  {
    title: 'Hotellerie & Gastronomie',
    description: 'Tischwäsche, Bettwäsche und Berufsbekleidung im wiederkehrenden Rhythmus.',
  },
  {
    title: 'Praxen & Kanzleien',
    description: 'Arztkittel, Talare und repräsentative Berufskleidung — hygienisch und makellos.',
  },
  {
    title: 'Hotels & Pensionen',
    description: 'Zuverlässige Großwäsche mit festen Abhol- und Lieferzeiten.',
  },
  {
    title: 'Einzelhandel & Boutiquen',
    description: 'Schaufenster- und Vorführware in stets makellosem Zustand.',
  },
]
