import { useOpenStatus } from '../../lib/useOpenStatus'
import { holidayHours, holidayNoticeEnds } from '../../data/business'

// Sonderzeiten als ruhiges Band. Der heutige Sondertag ist hervorgehoben, vergangene treten zurück.
export default function HolidayHours() {
  const today = useOpenStatus()?.date
  if (Date.now() >= holidayNoticeEnds) return null

  return (
    <section aria-labelledby="holiday-hours" className="border-y border-gold/50 bg-ink-800">
      <div className="wrap grid-12 gap-y-5 py-9 md:py-12">
        <div className="col-span-12 lg:col-span-4">
          <h2 id="holiday-hours" className="h-item text-gold-light">
            Öffnungszeiten über Weihnachten, Neujahr und Heilige Drei Könige
          </h2>
          <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-cream/80">Die Sonderöffnungszeiten haben an diesen Tagen Vorrang. An allen anderen Tagen gelten die gewohnten Öffnungszeiten.</p>
        </div>
        <dl className="num col-span-12 grid content-start gap-x-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {holidayHours.map(({ date, label, opens, closes }) => (
            <div key={date} data-today={date === today || undefined} className={`flex flex-wrap items-baseline justify-between gap-x-4 border-b border-cream/12 py-2.5 text-[0.9375rem] ${date === today ? 'font-semibold text-gold-light' : today && date < today ? 'text-cream/70' : ''}`}>
              <dt>{label}</dt>
              <dd className="whitespace-nowrap font-medium">{opens ? `${opens}-${closes} Uhr` : 'Geschlossen'}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
