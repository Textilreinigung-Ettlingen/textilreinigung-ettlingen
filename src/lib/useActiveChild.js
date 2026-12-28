import { useEffect, useState } from 'react'

// Welches Kind liegt gerade auf der Leselinie? `line` ist der Anteil der Fensterhöhe von oben.
export function useActiveChild(ref, line = 0.5) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const children = ref.current?.children
      if (!children) return
      const limit = window.innerHeight * line
      let index = 0
      for (let i = 1; i < children.length; i += 1) if (children[i].getBoundingClientRect().top < limit) index = i
      setActive(index)
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', request); window.removeEventListener('resize', request) }
  }, [ref, line])
  return active
}
