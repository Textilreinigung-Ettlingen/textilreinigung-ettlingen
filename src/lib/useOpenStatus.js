import { useEffect, useState } from 'react'
import { openStatus } from './hours'

// Echter Öffnungsstatus in Ettlinger Ortszeit, inklusive Sondertagen. Im vorgerenderten HTML steht
// bewusst kein Status, weil er vom Zeitpunkt des Besuchs abhängt.
export function useOpenStatus() {
  const [status, setStatus] = useState(() => (typeof window === 'undefined' ? null : openStatus()))
  useEffect(() => {
    const sync = () => setStatus(openStatus())
    sync()
    const timer = window.setInterval(sync, 30000)
    document.addEventListener('visibilitychange', sync)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', sync) }
  }, [])
  return status
}
