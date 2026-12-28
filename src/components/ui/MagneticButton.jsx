import { useEffect, useRef } from 'react'
import { finePointer, reducedMotion } from '../../lib/prefs'

// Zieht sich leicht zum Mauszeiger, höchstens sechs Pixel. Nur mit Maus, nie auf Touch und
// nie bei reduzierter Bewegung. Die Klickfläche bleibt dabei unter dem Zeiger.
export default function MagneticButton({ children, className = '', ...props }) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!finePointer() || reducedMotion()) return undefined
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0
    const tick = () => {
      x += (tx - x) * 0.18
      y += (ty - y) * 0.18
      const rest = Math.abs(tx - x) + Math.abs(ty - y) < 0.05
      element.style.translate = rest && !tx && !ty ? '' : `${x.toFixed(2)}px ${y.toFixed(2)}px`
      frame = rest ? 0 : requestAnimationFrame(tick)
    }
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }
    const move = (event) => {
      const rect = element.getBoundingClientRect()
      tx = Math.max(-6, Math.min(6, (event.clientX - rect.left - rect.width / 2) * 0.12))
      ty = Math.max(-4, Math.min(4, (event.clientY - rect.top - rect.height / 2) * 0.18))
      wake()
    }
    const leave = () => { tx = 0; ty = 0; wake() }
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', leave)
    }
  }, [])

  return <a ref={ref} className={className} {...props}>{children}</a>
}
