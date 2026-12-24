import { premiumPricing } from './pricing.js'

export const insuranceServiceCopy = 'Wir beraten vorab und wickeln Versicherungsschäden direkt mit der Versicherung ab.'

export const services = [
  {
    id: 'textilreinigung',
    title: 'Textilreinigung',
    description:
      'Textilreinigung für Anzüge, Hemden und feine Stoffe. Wir beraten Sie zur passenden Pflege.',
    from: 'ab 5,90 €',
    icon: 'hanger',
  },
  {
    id: 'waescherei',
    title: 'Wäscherei',
    description:
      'Groß- und Kleinwäsche mit professioneller Trocknung. Express-Optionen für alles, das keine Zeit hat zu warten.',
    from: 'ab 9,00 €',
    icon: 'wash',
  },
  {
    id: 'brautkleid',
    title: 'Brautkleidreinigung',
    description:
      'Brautkleidreinigung und Beratung zur Pflege und Aufbewahrung für das Kleid Ihres Lebens.',
    from: 'ab 195,00 €',
    icon: 'dress',
    href: '/brautkleid',
  },
  {
    id: 'teppich',
    title: 'Teppichreinigung',
    description:
      'Orient- und Wollteppiche mit Abholung und Lieferung. Tiefenreinigung, die Farben und Fasern erhält statt strapaziert.',
    from: 'auf Anfrage',
    icon: 'rug',
    href: '/teppichreinigung',
  },
  {
    id: 'schaden',
    title: 'Versicherungsschäden',
    description:
      insuranceServiceCopy,
    from: 'Beratung inklusive',
    icon: 'shield',
    href: '/versicherungsschaeden',
  },
  {
    id: 'service-extras',
    title: 'Service & Extras',
    description:
      'Premium Finish, Fleckenbehandlung, Imprägnierung und Handbügelservice — die Details, die Qualität ausmachen.',
    from: 'ab 3,00 €',
    icon: 'sparkle',
  },
]

export const trustPoints = [
  {
    title: 'Professionell',
    description: 'Persönliche Beratung und Annahme Ihrer Textilien in Ettlingen.',
    icon: 'hand',
  },
  {
    title: 'Transparent',
    description: 'Klare, offen einsehbare Preise ohne versteckte Aufschläge oder Überraschungen.',
    icon: 'tag',
  },
  {
    title: 'Schadensfälle',
    description: insuranceServiceCopy,
    icon: 'shield',
    href: '/versicherungsschaeden',
  },
  {
    title: 'Plastikfrei',
    description: 'Bewusst ohne Einwegfolie — auf Wunsch im wiederverwendbaren Kleidersack, für ein sauberes Ettlingen.',
    icon: 'leaf',
  },
]

export const premiumServices = [
  {
    title: 'Premium Finish',
    description: 'Veredelndes Pflegepaket für langlebigen Glanz und perfekten Fall Ihrer Textilien.',
    price: premiumPricing.finish,
    image: '/images/premium-finish.webp',
    alt: 'Fließende Seidenstoff-Textur mit sanftem Glanz',
  },
  {
    title: 'Handgebügelt',
    description: 'Von Hand geführtes Finish für Stoffe, die keine Presse vertragen.',
    price: premiumPricing.handIroning,
    image: '/images/handgebuegelt.webp',
    alt: 'Hemd wird von Hand gebügelt',
  },
  {
    title: 'Imprägnierung',
    description: 'Wetterschutz für Ski- und Outdoorbekleidung.',
    priceLines: [
      `${premiumPricing.impregnationOnly} ohne Reinigung`,
      `${premiumPricing.impregnationWithCleaning} zusätzlich zur Reinigung`,
    ],
    image: '/images/impraegnierung.webp',
    alt: 'Regentropfen auf einer imprägnierten Oberfläche',
  },
]
