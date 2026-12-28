import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '../../lib/prefs'

// Zählwerk: jede Ziffer rollt einzeln. Der echte Wert steht als normaler Text im HTML und ist auch
// ohne JavaScript sichtbar. `enter` rollt die Ziffern beim ersten Hereinscrollen einmal hoch.
const digits = Array.from({ length: 10 }, (_, i) => i)

export default function Odometer({ value, enter = false, className = '' }) {
  const ref = useRef(null)
  const [zero, setZero] = useState(false)

  useEffect(() => {
    if (!enter || reducedMotion()) return undefined
    const element = ref.current
    if (element.getBoundingClientRect().top < window.innerHeight) return undefined
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      setZero(true)
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => setZero(false)) })
    })
    observer.observe(element)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [enter])

  // Im vorgerenderten HTML steht nur der Wert, nicht die Ziffernrollen
  if (typeof window === 'undefined') return <span className={`num ${className}`}>{value}</span>

  return (
    <span className={`num ${className}`} style={enter ? { '--t-odo': '1900ms' } : undefined}>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" className="odo">
        {[...value].map((char, i) => (/\d/.test(char)
          ? (
            <span key={i} className="odo__col" style={zero ? { transform: 'translateY(0)', transition: 'none' } : { transform: `translateY(-${char}em)`, transitionDelay: `${i * 45}ms` }}>
              {digits.map((d) => <span key={d}>{d}</span>)}
            </span>
          )
          : <span key={i} className="whitespace-pre">{char}</span>))}
      </span>
    </span>
  )
}
