import { useLayoutEffect, useRef, useState } from 'react'

const useIsoLayout = typeof window === 'undefined' ? () => {} : useLayoutEffect

// Tab pill glide: eine Pille gleitet zum aktiven Eintrag. Misst beim Wechsel und bei Größenänderung.
export function usePill(active) {
  const track = useRef(null)
  const [pill, setPill] = useState(null)
  useIsoLayout(() => {
    const element = track.current
    if (!element) return undefined
    const measure = () => {
      const item = element.querySelector('[data-active="true"]')
      if (item) setPill({ transform: `translateX(${item.offsetLeft}px)`, width: item.offsetWidth })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [active])
  return [track, pill]
}
