import { holidayHours } from '../data/business.js'

// Öffnungsstatus aus den vorhandenen Zeiten, immer in Ettlinger Ortszeit.
// Reihenfolge: Sondertag vor Feiertag vor Wochenplan. Sonn- und Feiertage gelten als „nach Vereinbarung“.

const weekly = {
  1: [['09:00', '13:00'], ['15:00', '18:00']],
  2: [['09:00', '13:00'], ['15:00', '18:00']],
  3: [['09:00', '13:00'], ['15:00', '18:00']],
  4: [['09:00', '13:00'], ['15:00', '18:00']],
  5: [['09:00', '13:00'], ['15:00', '18:00']],
  6: [['10:00', '14:00']],
  0: [],
}
const dayNames = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
const DAY = 86400000
const pad = (n) => String(n).padStart(2, '0')
const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
const iso = (utc) => new Date(utc).toISOString().slice(0, 10)

// Ostersonntag nach der gregorianischen Osterformel
function easter(year) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114
  return Date.UTC(year, Math.floor(f / 31) - 1, (f % 31) + 1)
}

// Gesetzliche Feiertage in Baden-Württemberg
export function publicHoliday(date) {
  const year = Number(date.slice(0, 4))
  if (['01-01', '01-06', '05-01', '10-03', '11-01', '12-25', '12-26'].includes(date.slice(5))) return true
  const e = easter(year)
  return [-2, 1, 39, 50, 60].some((offset) => iso(e + offset * DAY) === date)
}

function local(now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map((part) => [part.type, part.value]))
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minute: Number(parts.hour) * 60 + Number(parts.minute) }
}

export function slotsFor(date) {
  const special = holidayHours.find((day) => day.date === date)
  if (special) return special.opens ? [[special.opens, special.closes]] : []
  if (publicHoliday(date)) return []
  return weekly[new Date(`${date}T12:00:00Z`).getUTCDay()]
}

const clock = (time) => `${Number(time.slice(0, 2))}:${time.slice(3, 5)}`

// Liefert { open, text, next } – `text` ist der kurze Satz für die Oberfläche
export function openStatus(now = new Date()) {
  const { date, minute } = local(now)
  const slots = slotsFor(date)
  const current = slots.find(([from, to]) => minute >= minutes(from) && minute < minutes(to))
  if (current) return { open: true, date, text: `Jetzt geöffnet bis ${clock(current[1])} Uhr` }
  const later = slots.find(([from]) => minutes(from) > minute)
  if (later) return { open: false, date, text: `Geschlossen, öffnet heute um ${clock(later[0])} Uhr` }
  for (let i = 1; i <= 14; i += 1) {
    const utc = Date.parse(`${date}T12:00:00Z`) + i * DAY
    const day = iso(utc)
    const [slot] = slotsFor(day)
    if (slot) {
      const when = i === 1 ? 'morgen' : `${dayNames[new Date(utc).getUTCDay()]}, ${pad(new Date(utc).getUTCDate())}.${pad(new Date(utc).getUTCMonth() + 1)}.`
      return { open: false, date, text: `Geschlossen, öffnet ${when} um ${clock(slot[0])} Uhr` }
    }
  }
  return { open: false, date, text: 'Geschlossen' }
}

export const todayInEttlingen = (now = new Date()) => local(now).date
