import { useSyncExternalStore } from 'react'

// Kleine lokale Einstellungen. Nichts davon verlässt den Browser.

export function read(key) {
  try { return window.localStorage.getItem(key) } catch { return null }
}

export function write(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, value)
  } catch {
    // Gesperrter Speicher (z. B. privater Modus): die Wahl gilt dann nur bis zum nächsten Laden.
  }
}

export function store(initial) {
  let value = initial
  const listeners = new Set()
  return {
    get: () => value,
    set(next) { value = typeof next === 'function' ? next(value) : next; listeners.forEach((fn) => fn()) },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
  }
}

export const useStore = (source, server) => useSyncExternalStore(source.subscribe, source.get, () => server)

const browser = typeof window !== 'undefined'
// The 960px master has full native 24fps and is sized for phone viewports.
 // This also works for Safari and Firefox without the Network Information API.
export function preferLightVideo(){
 const c=typeof navigator==='undefined'?null:navigator.connection
 const narrow=typeof window!=='undefined'&&(window.matchMedia('(max-width: 767px)').matches||window.matchMedia('(pointer: coarse) and (max-width: 1024px)').matches)
 return !!(narrow||c?.saveData||/^(slow-2g|2g|3g)$/.test(c?.effectiveType||'')||(Number.isFinite(c?.downlink)&&c.downlink>0&&c.downlink<3.5&&Number.isFinite(c?.rtt)&&c.rtt>=150))
}

export const reducedMotion = () => browser && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const finePointer = () => browser && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/* Bewegung der Bühne: läuft standardmäßig, eine bewusst gewählte Pause bleibt gespeichert */
const MOTION_KEY = 'te-motion'
const motion = store(browser ? read(MOTION_KEY) !== 'paused' : true)
export const useMotion = () => useStore(motion, true)
export function setMotion(running) {
  motion.set(running)
  write(MOTION_KEY, running ? null : 'paused')
}

/* Ansicht: dunkel ist die Marke, „Elfenbein“ der freiwillige helle Lesemodus */
export const THEME_KEY = 'te-ansicht'
const theme = store(browser && document.documentElement.dataset.theme === 'ivory' ? 'ivory' : 'dark')
export const useTheme = () => useStore(theme, 'dark')

function applyTheme(next) {
  const root = document.documentElement
  if (next === 'ivory') root.dataset.theme = 'ivory'
  else delete root.dataset.theme
  theme.set(next)
}

// Dark mode wipe: neue Ansicht öffnet sich als Kreis aus dem Schalter
export function setTheme(next, origin) {
  write(THEME_KEY, next === 'ivory' ? 'ivory' : null)
  if (!document.startViewTransition || reducedMotion() || !origin) { applyTheme(next); return }
  const rect = origin.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const transition = document.startViewTransition(() => applyTheme(next))
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', pseudoElement: '::view-transition-new(root)' },
    )
  }).catch(() => {
    // Übergang vom Browser übersprungen (z. B. verborgener Tab): die Ansicht ist trotzdem gewechselt.
  })
}
