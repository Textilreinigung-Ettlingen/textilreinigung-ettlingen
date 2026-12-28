export const business = {
  name: 'Textilreinigung Ettlingen',
  legalName: 'Textilreinigung Ettlingen',
  street: 'Durlacher Str. 23',
  zip: '76275',
  city: 'Ettlingen',
  region: 'Baden-Württemberg',
  country: 'DE',
  phone: '+49 7243 3644717',
  phoneDisplay: '07243 3644717',
  whatsapp: '+49 160 4138492',
  whatsappDisplay: '0160 4138492',
  email: 'info@textilreinigung-ettlingen.de',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Durlacher+Str.+23+76275+Ettlingen',
  hours: [
    { days: 'Montag – Freitag', time: '09:00 – 13:00 & 15:00 – 18:00 Uhr' },
    { days: 'Samstag', time: '10:00 – 14:00 Uhr' },
    { days: 'Sonn- & Feiertage', time: 'nach Vereinbarung' },
  ],
}

// Verified exceptional opening hours for Christmas/New Year 2026-27.
export const holidayHours = [
  { date: '2026-12-24', label: '24.12.2026 – Heiligabend', opens: '09:00', closes: '13:00' },
  { date: '2026-12-25', label: '25.12.2026 – Weihnachten' },
  { date: '2026-12-26', label: '26.12.2026 – Weihnachten' },
  { date: '2026-12-31', label: '31.12.2026 – Silvester', opens: '09:00', closes: '13:00' },
  { date: '2027-01-01', label: '01.01.2027 – Neujahr' },
  { date: '2027-01-02', label: '02.01.2027' },
  { date: '2027-01-06', label: '06.01.2027 - Heilige Drei Könige' },
]
export const holidayNoticeEnds = Date.parse('2027-01-07T00:00:00+01:00')
export const specialOpeningHoursSpecification = holidayHours.map(({ date, opens, closes }) => ({
  '@type': 'OpeningHoursSpecification', validFrom: date, validThrough: date,
  opens: opens || '00:00', closes: closes || '00:00',
}))

export const directionsHref = 'https://www.google.com/maps/dir/?api=1&destination=Durlacher%20Stra%C3%9Fe%2023%2C%2076275%20Ettlingen'
export const telHref = `tel:${business.phone.replace(/\s+/g, '')}`
export const whatsappHref = `https://wa.me/${business.whatsapp.replace(/[^\d]/g, '')}`
export const mailHref = `mailto:${business.email}`

// Befristete Mittagspause (Montag–Freitag), z. B. wegen Personalengpass o. Ä.
// Nach `endDate` verschwindet der Hinweis automatisch, keine manuelle Rücknahme nötig.
export const temporaryClosure = {
  startDate: '2026-09-01',
  endDate: '2026-10-15',
  rangeLabel: '01.09. – 15.10.2026',
  weekdayHours: '09:00 – 13:00 Uhr und 15:00 – 18:00 Uhr',
  weekdayHoursShort: '09:00 – 13:00 & 15:00 – 18:00 Uhr',
  breakHours: '13:00 – 15:00 Uhr',
  bannerHeadline: 'Befristete Mittagspause',
  noteText:
    'Vom 01.09. bis 15.10.2026 sind wir Montag – Freitag von 13:00 – 15:00 Uhr mittags geschlossen.',
}

export function isTemporaryClosureActive(now = new Date()) {
  const start = new Date(`${temporaryClosure.startDate}T00:00:00`)
  const end = new Date(`${temporaryClosure.endDate}T23:59:59`)
  return now >= start && now <= end
}
