import { useRef } from 'react'
import { Moon, Sun } from 'lucide-react'
import { setTheme, useTheme } from '../../lib/prefs'

// Freiwilliger heller Lesemodus. Der Daumen gibt beim Drücken nach (toggle squash),
// die neue Ansicht öffnet sich als Kreis aus dem Schalter (dark mode wipe).
export default function ThemeSwitch() {
  const ref = useRef(null)
  const light = useTheme() === 'ivory'
  return (
    <button type="button" role="switch" aria-checked={light} onClick={() => setTheme(light ? 'dark' : 'ivory', ref.current)} className="group inline-flex min-h-9 items-center gap-2.5 font-medium text-cream hover:text-gold-light max-lg:min-h-11">
      Helle Ansicht
      <span ref={ref} className="switch" aria-hidden="true">
        <span className="switch__thumb">{light ? <Sun className="h-3 w-3" strokeWidth={2.4} /> : <Moon className="h-3 w-3" strokeWidth={2.4} />}</span>
      </span>
    </button>
  )
}
