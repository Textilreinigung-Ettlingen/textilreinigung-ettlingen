import { read, store, useStore, write } from './prefs.js'
import { pricingCategories } from '../data/pricing.js'
import { services } from '../data/services.js'

// Merkliste: ausschließlich lokal im Browser, ohne Konto und ohne Übertragung.
// Gespeichert werden nur Kennungen. Name und Preis kommen immer frisch aus den Preisdaten.

const KEY = 'te-merkliste'
export const slug = (text) => text.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const priceId = (category, name) => `preis:${category}:${slug(name)}`
export const serviceId = (id) => `leistung:${id}`

const catalogue = new Map([
  ...pricingCategories.flatMap((cat) => cat.items.map((item) => [priceId(cat.id, item.name), { name: item.name, price: item.price, group: cat.category, to: `/preise#${cat.id}` }])),
  ...services.map((service) => [serviceId(service.id), { name: service.title, price: service.from, group: 'Leistung', to: service.href || '/leistungen' }]),
])
export const lookup = (id) => catalogue.get(id)

function load() {
  try {
    const ids = JSON.parse(read(KEY) || '[]')
    return Array.isArray(ids) ? ids.filter((id) => catalogue.has(id)) : []
  } catch {
    return []
  }
}

const EMPTY = []
const list = store(typeof window === 'undefined' ? EMPTY : load())
const save = (ids) => { list.set(ids); write(KEY, ids.length ? JSON.stringify(ids) : null) }
export const useMerkliste = () => useStore(list, EMPTY)

/* Meldungen als Stapel. Nur für echte Änderungen an der eigenen Liste. */
const toasts = store(EMPTY)
let counter = 0
export const useToasts = () => useStore(toasts, EMPTY)
export function notify(text, undo) {
  counter += 1
  const toast = { id: counter, text, undo }
  toasts.set((items) => [toast, ...items].slice(0, 4))
}
export const dismissToast = (id) => toasts.set((items) => items.filter((item) => item.id !== id))

export function toggleItem(id) {
  const ids = list.get()
  const item = lookup(id)
  if (!item) return
  if (ids.includes(id)) removeItem(id)
  else {
    save([...ids, id])
    notify(`„${item.name}“ gemerkt`, () => save(list.get().filter((other) => other !== id)))
  }
}

export function removeItem(id) {
  const ids = list.get()
  const index = ids.indexOf(id)
  if (index < 0) return
  save(ids.filter((other) => other !== id))
  notify(`„${lookup(id).name}“ entfernt`, () => {
    const now = list.get()
    if (!now.includes(id)) save([...now.slice(0, index), id, ...now.slice(index)])
  })
}

export function moveItem(from, to) {
  const ids = [...list.get()]
  if (to < 0 || to >= ids.length || from === to) return
  ids.splice(to, 0, ids.splice(from, 1)[0])
  save(ids)
}

export function clearItems() {
  const before = list.get()
  if (!before.length) return
  save([])
  notify('Merkliste geleert', () => save(before))
}

/* Offen/zu liegt ebenfalls hier, damit Kopfzeile und Meldungen dieselbe Liste öffnen */
const panel = store(false)
export const usePanel = () => useStore(panel, false)
export const openPanel = () => panel.set(true)
export const closePanel = () => panel.set(false)

export const asText = (ids) => ids.map((id) => { const item = lookup(id); return `- ${item.name} (${item.group}): ${item.price}` }).join('\n')
