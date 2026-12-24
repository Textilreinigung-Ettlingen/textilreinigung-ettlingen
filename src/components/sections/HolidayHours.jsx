import { holidayHours, holidayNoticeEnds } from '../../data/business'

export default function HolidayHours() {
  if (Date.now() >= holidayNoticeEnds) return null

  return (
    <section aria-labelledby="holiday-hours" className="border-y border-gold-light/30 bg-ink px-5 py-7 text-cream">
      <div className="mx-auto max-w-3xl">
        <h2 id="holiday-hours" className="font-display text-xl font-medium text-gold-light">
          Öffnungszeiten über Weihnachten, Neujahr und Heilige Drei Könige
        </h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          {holidayHours.map(({ date, label, opens, closes }) => (
            <div key={date} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <dt>{label}</dt>
              <dd className="whitespace-nowrap font-medium">{opens ? `${opens}-${closes} Uhr` : 'Geschlossen'}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-cream/70">Die Sonderöffnungszeiten haben an diesen Tagen Vorrang. An allen anderen Tagen gelten die gewohnten Öffnungszeiten.</p>
      </div>
    </section>
  )
}
