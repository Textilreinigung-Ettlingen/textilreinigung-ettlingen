import { useEffect, useRef } from 'react'
import { finePointer, reducedMotion } from '../../lib/prefs'

// Velocity tilt: das Foto neigt sich mit der Geschwindigkeit der Maus, nicht mit ihrer Position.
// Höchstens vier Grad, danach pendelt es in die Ruhelage zurück. Ohne Maus bleibt es still.
const LIMIT = 4
const clamp = (v) => Math.max(-LIMIT, Math.min(LIMIT, v))

export default function TiltPhoto({ className = '', children }) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!finePointer() || reducedMotion()) return undefined
    let rx = 0, ry = 0, tx = 0, ty = 0, frame = 0, last = null
    const tick = () => {
      tx *= 0.94
      ty *= 0.94
      rx += (tx - rx) * 0.2
      ry += (ty - ry) * 0.2
      const rest = Math.abs(rx) + Math.abs(ry) + Math.abs(tx) + Math.abs(ty) < 0.02
      element.style.transform = rest ? '' : `perspective(1100px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`
      frame = rest ? 0 : requestAnimationFrame(tick)
    }
    const move = (event) => {
      if (last) {
        const dt = Math.max(8, event.timeStamp - last.t)
        ty = clamp(ty + (event.clientX - last.x) / dt * 1.5)
        tx = clamp(tx - (event.clientY - last.y) / dt * 1.5)
      }
      last = { x: event.clientX, y: event.clientY, t: event.timeStamp }
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const leave = () => { last = null }
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', leave)
    }
  }, [])

  return <div ref={ref} className={`will-change-transform ${className}`}>{children}</div>
}
