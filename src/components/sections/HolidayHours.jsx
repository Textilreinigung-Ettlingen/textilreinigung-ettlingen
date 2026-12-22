const holidayHours = [
  ['24.12.2026 · Heiligabend', '09:00–13:00 Uhr'],
  ['25. und 26.12.2026 · Weihnachten', 'Geschlossen'],
  ['31.12.2026 · Silvester', '09:00–13:00 Uhr'],
  ['1. und 2.01.2027', 'Geschlossen'],
]

// 4. Januar, 00:00 Uhr in Ettlingen (MEZ)
const holidayNoticeEnds = Date.parse('2027-01-04T00:00:00+01:00')

export default function HolidayHours() {
  if (Date.now() >= holidayNoticeEnds) return null

  return (
    <section aria-labelledby="holiday-hours" className="border-y border-gold-light/30 bg-ink px-5 py-7 text-cream">
      <div className="mx-auto max-w-3xl">
        <h2 id="holiday-hours" className="font-display text-xl font-medium text-gold-light">
          Öffnungszeiten über Weihnachten und Neujahr
        </h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          {holidayHours.map(([date, hours]) => (
            <div key={date} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <dt>{date}</dt>
              <dd className="whitespace-nowrap font-medium">{hours}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-cream/70">Ab Montag, 4. Januar 2027, gelten wieder die gewohnten Öffnungszeiten.</p>
      </div>
    </section>
  )
}
