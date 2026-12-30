// Service-specific decision aids, not additional keyword pages. All service and
// price facts derive from existing owner-approved data; links are practical sources.
import { pricingCategories } from './pricing.js'

const price = (group, item) => pricingCategories.find(c => c.id === group).items.find(row => row.name === item).price
export const sourceLinks = {
  care: { label: 'Pflegekennzeichen erklärt (GINETEX Germany)', url: 'https://ginetex.de/pflegekennzeichnung/pflegesymbole/' },
  travel: { label: 'Anfahrt, Parken und ÖPNV (Stadt Ettlingen)', url: 'https://www.ettlingen.de/erleben/gaeste/anfahrt_%2Bparken_%2Boepnv' },
}
export const localGuidance = {
  '/': {
    short: 'Startseite',
    heading: 'Welche Reinigung passt zu Ihrem Textil?',
    answer: 'Für Anzüge, empfindliche Kleidung und die alltägliche Wäsche beraten wir Sie in unserer Annahmestelle. Für Hemden, Brautkleider, Teppiche oder Textilien nach einem Schaden finden Sie eigene Informationen zu Abgabe, Preisen und Besonderheiten. Wenn Sie eine Textilreinigung nahe Karlsruhe-Rüppurr suchen, können Sie Ihre Kleidung und Heimtextilien bei uns in Ettlingen abgeben. Unser Angebot betrifft Textilpflege, nicht Gebäudereinigung.',
    links: [['/leistungen','Textilien und Leistungen auswählen'],['/preise','Richtpreise vergleichen'],['/kontakt','Anfahrt, Abgabe und Öffnungszeiten']],
  },
  '/leistungen': {
    short: 'Leistungen',
    heading: 'Worin unterscheiden sich chemische Reinigung und professionelle Nassreinigung?',
    answer: 'Bei der chemischen Reinigung (Trockenreinigung) kommen organische Lösemittel zum Einsatz; professionelle Nassreinigungsverfahren arbeiten mit Wasser und speziellen Verfahren. Die Angaben auf dem Pflegeetikett, Material und Zustand helfen bei der Auswahl: Welche Behandlung der Fachbetrieb anbieten kann, klären wir mit Ihnen bei der Annahme. Bringen Sie bei empfindlichen Stücken vorhandene Pflegehinweise mit.',
    source: 'care',
    links: [['/preise','Preisliste mit Textilarten'],['/hemdenservice','Hemdenreinigung und Bügelservice'],['/kontakt','Materialberatung anfragen']],
  },
  '/preise': {
    short: 'Preise',
    heading: 'Was kostet es, einen Anzug oder eine Jacke reinigen zu lassen?',
    answer: `Zur ersten Orientierung: ein zweiteiliger Anzug kostet laut Preisliste ${price('anzuege','Anzug 2-teilig / Kostüm')}, ein Sakko ${price('anzuege','Sakko')}, eine Hose ${price('hosen','Hose')}, eine Jacke ${price('jacken','Jacke')} und eine Daunenjacke ${price('jacken','Daunenjacke')}. Alle Beträge sind Richtwerte inklusive MwSt.; die verbindliche Auskunft erhalten Sie bei der Annahme oder telefonisch.`,
    links: [['/leistungen','Welche Leistungen passen zum Textil?'],['/hemdenservice','Einzelhemd oder Hemdenkarte'],['/kontakt','Verbindliche Preisangabe anfragen']],
  },
  '/brautkleid': {
    short: 'Brautkleidreinigung',
    heading: 'Brautkleid nach der Hochzeit: worauf bei der Abgabe achten?',
    answer: 'Ein Saum kann anders beansprucht sein als Spitze, Perlen oder Stickereien. Zeigen Sie die betreffenden Stellen und nennen Sie besondere Materialien bei der Annahme. Wenn Sie das Kleid anschließend aufbewahren möchten, besprechen wir die Möglichkeiten vor der Reinigung; Aufwand und Preis hängen von Material und Zustand ab.',
    links: [['/preise','Richtpreis für Brautkleid und Festmode'],['/leistungen','Pflege empfindlicher Textilien'],['/kontakt','Brautkleidberatung und Abgabe']],
  },
  '/hemdenservice': {
    short: 'Hemdenservice',
    heading: 'Was kostet ein gereinigtes Hemd mit Bügelservice?',
    answer: `Ein Hemd auf Bügel steht mit ${price('hemden','Hemd, auf Bügel')} in unserer Preisliste, ein gelegt zurückgegebenes Hemd mit ${price('hemden','Hemd, gelegt')}. Bei regelmäßigem Bedarf vergleichen Sie die 20er- und 40er-Karte. Besprechen Sie bei besonderen Stoffen oder sichtbaren Flecken die geeignete Behandlung vor der Abgabe.`,
    links: [['/preise','Hemdenpreise im Überblick'],['/firmenkunden','Textilpflege für beruflichen Bedarf'],['/kontakt','Fragen zur Hemdenkarte klären']],
  },
  '/firmenkunden': {
    short: 'Firmenkunden',
    heading: 'Wie planen Betriebe ihre regelmäßige Firmenwäsche?',
    answer: 'Für eine Anfrage helfen Textilarten, geschätzte Mengen, der gewünschte Rhythmus und besondere Pflegeanforderungen. Praxen, Kanzleien, Hotels und Gastronomie können die möglichen Abhol- und Lieferrhythmen mit uns abstimmen. Spezielle Hygieneanforderungen oder Leistungen müssen vor der Annahme separat geklärt werden.',
    links: [['/leistungen','Textilarten und Pflegeleistungen'],['/hemdenservice','Hemdenservice für regelmäßigen Bedarf'],['/kontakt','Individuelle Firmenanfrage']],
  },
  '/teppichreinigung': {
    short: 'Teppichreinigung',
    heading: 'Wie lässt sich der Preis einer Teppichreinigung anfragen?',
    answer: 'Geben Sie bei einem Orient- oder Wollteppich Länge, Breite, das bekannte Material und sichtbare Flecken oder Schäden an. Eine Preisangabe hängt von Fläche, Material, Zustand und gewünschter Behandlung ab. Abholung und Lieferung stimmen wir nach Vereinbarung mit Ihnen ab.',
    links: [['/leistungen','Weitere Heimtextilien und Textilpflege'],['/preise','Richtpreise und Hinweise'],['/kontakt','Teppichmaße und Abholung besprechen']],
  },
  '/versicherungsschaeden': {
    short: 'Versicherungsschäden',
    heading: 'Textilien mit Brand- oder Wasserschaden: was zuerst klären?',
    answer: 'Vor dem Transport rufen Sie bitte an und beschreiben Sie Rauch-, Ruß- oder Wassereinwirkung sowie den Zustand der Textilien. Halten Sie, wenn vorhanden, die Schadennummer und den Ansprechpartner Ihrer Versicherung bereit. Wir beraten vorab und wickeln Versicherungsschäden direkt mit der Versicherung ab. Über eine Kostenübernahme entscheidet die Versicherung.',
    links: [['/kontakt','Vor Abgabe telefonisch Kontakt aufnehmen'],['/leistungen','Betroffene Textilien zuordnen']],
  },
  '/kontakt': {
    short: 'Kontakt',
    heading: 'Wie erreiche ich die Annahmestelle in Ettlingen?',
    answer: 'Die Annahmestelle befindet sich in der Durlacher Str. 23, 76275 Ettlingen. Wenn Sie aus Karlsruhe kommen, etwa aus dem Stadtteil Rüppurr, wählen Sie für die Routenplanung bitte diesen Standort in Ettlingen. Während der regulären Öffnungszeiten können Sie ohne Termin vorbeikommen; Sonderöffnungszeiten haben Vorrang. Für die Anfahrt mit öffentlichen Verkehrsmitteln oder dem Auto finden Sie bei der Stadt Ettlingen aktuelle Hinweise zur Mobilität.',
    source: 'travel',
    links: [['/leistungen','Vor der Abgabe Leistungen ansehen'],['/preise','Richtpreise vor der Anfahrt']],
  },
}
