import { useEffect, useRef } from 'react'
import { reducedMotion } from '../../lib/prefs'

// Eintritt beim Hereinscrollen. Im HTML ist alles von Anfang an sichtbar: nichts wird vorab versteckt,
// die Bewegung startet erst, wenn die Oberkante den Bildschirm erreicht.
// `group` staffelt die direkten Kinder (Gruppen-Fade): der erste führt, die Abstände werden kürzer.
const steps = [0, 70, 125, 170, 205, 235]
const easing = 'cubic-bezier(0.23, 1, 0.32, 1)'

export default function Reveal({ as: Tag = 'div', group = false, distance = 18, children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!element?.animate || element.getBoundingClientRect().top < window.innerHeight) return undefined
    const still = reducedMotion()
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const targets = group ? Array.from(element.children) : [element]
      targets.forEach((target, i) => {
        const from = still ? { opacity: 0 } : { opacity: 0, transform: `translateY(${i === 0 ? distance : distance * 0.7}px)` }
        const to = still ? { opacity: 1 } : { opacity: 1, transform: 'none' }
        target.animate([from, to], { duration: still ? 200 : 620, delay: still ? 0 : steps[Math.min(i, steps.length - 1)], easing, fill: 'backwards' })
      })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [group, distance])

  return <Tag ref={ref} {...rest}>{children}</Tag>
}
