import { insuranceServiceCopy } from './services.js'
import { pricingCategories } from './pricing.js'

const hemden = pricingCategories.find(category => category.id === 'hemden').items
const cents = price => Math.round(Number(price.split(' €')[0].replace(',', '.')) * 100)
const saving = (count, singleIndex, packageIndex) => ((count * cents(hemden[singleIndex].price) - cents(hemden[packageIndex].price)) / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
const bridalPrice = pricingCategories.find(category => category.id === 'anzuege').items.find(item => item.name === 'Brautkleid').price

export const faqs = [
  {
    id: 'dauer',
    question: 'Wie lange dauert eine Reinigung im Durchschnitt?',
    answer:
      'Für die chemische Reinigung planen wir in der Regel 7 Werktage ein, für Wäsche (z. B. Bettwäsche, Handtücher, Großwäsche) rund 14 Werktage. Wenn es schneller gehen muss, klären wir mit dem Fachbetrieb, ob ein Express-Service bis zum nächsten Tag gegen Aufpreis für Ihre Textilien verfügbar ist.',
  },
  {
    id: 'express',
    question: 'Gibt es einen Express-Service, wenn es schnell gehen muss?',
    answer:
      'Ein Express-Service bis zum nächsten Tag ist gegen Aufpreis je nach Textil und Verfügbarkeit möglich. Sprechen Sie uns bei der Abgabe oder telefonisch an, damit wir die Machbarkeit mit dem Fachbetrieb klären können.',
  },
  {
    id: 'teppich-abholung',
    question: 'Holen Sie Teppiche auch ab und liefern sie wieder aus?',
    answer:
      'Für Orient- und Wollteppiche sind Abholung und Lieferung nach Vereinbarung möglich. Kontaktieren Sie uns telefonisch oder per WhatsApp, um einen Termin abzustimmen.',
  },
  {
    id: 'schaden',
    question: 'Was kann ich bei Wasser- oder Brandschäden tun?',
    answer:
      `Rufen Sie uns vor der Abgabe an. ${insuranceServiceCopy} Über die Kostenübernahme entscheidet Ihre Versicherung.`,
  },
  {
    id: 'brautkleid-hand',
    question: 'Welche Reinigung ist bei einem empfindlichen Brautkleid sinnvoll?',
    answer:
      'Bei Spitze, Perlen, Seide und Stickereien besprechen wir bei der Abgabe die passende Reinigung und die Möglichkeiten zur Aufbewahrung.',
  },
  {
    id: 'brautkleid-dauer',
    question: 'Wann sollte ich mein Brautkleid zur Reinigung bringen?',
    answer:
      'Wir empfehlen, das Kleid zeitnah nach der Hochzeit und mit ausreichend Vorlauf zu bringen — insbesondere wenn eine spezielle Aufbewahrung gewünscht ist. Sprechen Sie uns gerne frühzeitig an.',
  },
  {
    id: 'firmenkunden-termine',
    question: 'Bieten Sie feste Abholtermine für Firmenkunden an?',
    answer:
      'Ja, nach Absprache. Für Praxen, Kanzleien, Hotellerie und Gastronomie stimmen wir mögliche wiederkehrende Abhol- und Lieferrhythmen mit Ihnen ab.',
  },
  {
    id: 'material-besonderheiten',
    question: 'Was passiert, wenn ein Kleidungsstück besondere Pflege braucht?',
    answer:
      'Bei Seide, Leinen oder Stücken mit empfindlichem Futter besprechen wir bei der Abgabe Material, Zustand und mögliche Pflegeleistungen im Fachbetrieb.',
  },
  {
    id: 'plastikfrei',
    question: 'Bekomme ich meine Kleidung noch in Plastikfolie zurück?',
    answer:
      'Nein — bewusst nicht. Uns liegen der Umweltschutz und unsere Heimatstadt Ettlingen sehr am Herzen, deshalb verzichten wir auf Einweg-Plastikfolie. Auf Wunsch erhalten Sie Ihre Textilien stattdessen in einem wiederverwendbaren Kleidersack, den Sie zur nächsten Abgabe und Abholung einfach wieder mitbringen können.',
  },
  // Service-specific questions belong to their own landing pages.
  {
    id: 'teppich-groesse',
    question: 'Welche Maße sollte ich für eine Teppich-Preisanfrage angeben?',
    answer: 'Für eine erste Preisbesprechung sind Länge und Breite hilfreich. Ein rechteckiger Teppich von 2 × 3 Metern hat beispielsweise 6 m². Bei runden oder unregelmäßig geformten Teppichen nennen Sie uns bitte die Maße und die Form. Die verbindliche Preisangabe erfolgt nach Abstimmung.',
  },
  {
    id: 'teppich-material',
    question: 'Was sollte ich vor der Abgabe eines Orient- oder Wollteppichs angeben?',
    answer: 'Nennen Sie uns das Material, soweit bekannt, und Besonderheiten wie Fransen, sichtbare Schäden oder Flecken. Ist das Material unklar, bringen Sie vorhandene Pflegehinweise mit. Eine mögliche Behandlung klären wir mit dem Fachbetrieb nach Zustand und Material.',
  },
  {
    id: 'hemden-karte',
    question: 'Welche Hemdenkarte lohnt sich für mich?',
    answer: `Bei gelegentlicher Abgabe können Sie Hemden einzeln reinigen lassen. Nach aktueller Preisliste sparen Sie gegenüber dem Einzelpreis mit der 20er-Karte ${saving(20, 0, 2)} auf Bügel bzw. ${saving(20, 1, 3)} gelegt, mit der 40er-Karte ${saving(40, 0, 4)} bzw. ${saving(40, 1, 5)}. Fragen zur Einlösung klären wir bei der Annahme.`,
  },
  {
    id: 'hemden-finish',
    question: 'Was ist der Unterschied zwischen Hemden auf Bügel und gelegt?',
    answer: 'Sie wählen, ob Sie die Hemden auf Bügel oder gelegt zurückerhalten möchten. Die beiden Varianten haben unterschiedliche Preise, auch bei den Hemdenkarten. Besprechen Sie zusätzliche Pflegewünsche, etwa Handbügeln, vor der Abgabe.',
  },
  {
    id: 'hemden-flecken',
    question: 'Kann ich besonders verschmutzte Hemden abgeben?',
    answer: 'Weisen Sie bei der Annahme auf Kragen, Manschetten, sichtbare Flecken oder empfindliche Stoffe hin. Wir besprechen, welche Behandlung und mögliche Zuschläge für das jeweilige Stück infrage kommen. Ein bestimmtes Reinigungsergebnis lässt sich nicht vorab zusichern.',
  },
  {
    id: 'firmenkunden-anfrage',
    question: 'Welche Angaben helfen bei einer Anfrage für meinen Betrieb?',
    answer: 'Nennen Sie die Textilarten, die ungefähre Stückzahl oder Menge und den gewünschten Rhythmus. Bei Hotelwäsche oder Gardinen helfen auch die Maße. Teilen Sie uns mit, ob Sie Abholung und Lieferung abstimmen möchten und ob besondere Pflegeanforderungen gelten.',
  },
  {
    id: 'firmenkunden-preis',
    question: 'Wie erhalte ich eine Preisangabe für regelmäßig anfallende Firmenwäsche?',
    answer: 'Die Preisliste gibt eine Orientierung für einzelne Textilien. Für wiederkehrende Firmenwäsche besprechen wir den Preis persönlich anhand des vereinbarten Leistungsumfangs.',
  },
  {
    id: 'firmenkunden-praxis',
    question: 'Welche Textilien aus Praxen und Kanzleien kann ich anfragen?',
    answer: 'Unsere Preisliste enthält beispielsweise Arztkittel und Talare. Geben Sie die Textilart und gegebenenfalls besondere Pflege- oder Hygieneanforderungen an. Ob diese Anforderungen erfüllt werden können, muss vor einer Annahme separat geklärt werden.',
  },
  {
    id: 'schaden-vor-abgabe',
    question: 'Kann ich Textilien nach einem Brand oder Wasserschaden direkt vorbeibringen?',
    answer: 'Bitte nehmen Sie vorher Kontakt auf und beschreiben Sie die Belastung durch Rauch, Ruß oder Wasser. Besonders nasse oder stark verschmutzte Textilien bringen Sie erst nach Rücksprache zur Annahmestelle. Ob eine Reinigung sinnvoll und möglich ist, hängt vom jeweiligen Zustand ab.',
  },
  {
    id: 'schaden-versicherung',
    question: 'Muss ich die Versicherung selbst kontaktieren?',
    answer: 'Melden Sie den Schaden entsprechend den Vorgaben Ihrer Versicherung. Wir beraten Sie vorab und übernehmen die direkte Abwicklung mit Ihrer Versicherung. Halten Sie, sofern bereits vorhanden, die Schadennummer und den Ansprechpartner bereit. Über eine Kostenübernahme entscheidet die Versicherung.',
  },
  {
    id: 'schaden-umfang',
    question: 'Ist die Reinigung nach einem Brand immer sinnvoll?',
    answer: 'Nicht jedes betroffene Stück lässt sich sinnvoll reinigen. Material, sichtbare Beschädigungen und die Belastung durch Rauch, Ruß oder Wasser müssen berücksichtigt werden. Teilen Sie uns mit, welche Textilien Ihnen besonders wichtig sind, damit die nächsten Schritte individuell besprochen werden können.',
  },
  {
    id: 'brautkleid-vorbereitung',
    question: 'Was sollte ich zur Brautkleidberatung mitbringen?',
    answer: 'Bringen Sie vorhandene Pflegehinweise mit und weisen Sie auf Spitze, Perlen, Stickereien, Flecken oder Schäden hin. Wenn das Kleid eine Schleppe hat oder besonders empfindliche Verzierungen aufweist, nennen Sie dies bei der Beratung. So lässt sich der mögliche Aufwand besser besprechen.',
  },
  {
    id: 'brautkleid-preis',
    question: 'Was kostet die Reinigung eines Brautkleids?',
    answer: `Die Preisliste nennt einen Richtwert ${bridalPrice}. Der tatsächliche Preis richtet sich nach Material, Zustand und Aufwand. Eine gewünschte Aufbewahrung besprechen wir separat.`,
  },
]
