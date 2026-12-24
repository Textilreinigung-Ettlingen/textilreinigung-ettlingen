// Festive accents use the local date in Ettlingen (CET for these dates).
// Christmas through 24 December, the New Year from 1 through 7 January.
const start = Date.parse('2026-11-25T00:00:00+01:00')
const christmasEnd = Date.parse('2026-12-25T00:00:00+01:00')
const newYearsDay = Date.parse('2027-01-01T00:00:00+01:00')
const newYearEnd = Date.parse('2027-01-08T00:00:00+01:00')

export const seasonalTransitions = [start, christmasEnd, newYearsDay, newYearEnd]

export function seasonAt(time) {
  if (time >= start && time < christmasEnd) return 'christmas'
  if (time >= newYearsDay && time < newYearEnd) return 'new-year'
  return null
}
