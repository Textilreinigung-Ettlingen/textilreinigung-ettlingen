import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

// Seitenwechsel beginnt oben, Sprungmarken (z. B. /preise#hemden) landen an ihrer Stelle.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const previous = useRef(pathname)

  useEffect(() => {
    const changed = previous.current !== pathname
    previous.current = pathname
    if (hash) {
      const frame = requestAnimationFrame(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'instant', block: 'start' }))
      return () => cancelAnimationFrame(frame)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    if(changed){const frame=requestAnimationFrame(()=>document.getElementById('main')?.focus({preventScroll:true}));return ()=>cancelAnimationFrame(frame)}
    return undefined
  }, [pathname, hash])

  return null
}
