import { useEffect } from 'react'
import { SITE_URL, routeMeta } from '../data/seo'

export function useDocumentMeta(path) {
  useEffect(() => {
    const meta = routeMeta[path]
    if (!meta) return
    const url = `${SITE_URL}${path}`
    document.title = meta.title
    for (const [selector, value] of [
      ['meta[name="description"]', meta.description],
      ['meta[property="og:title"]', meta.title],
      ['meta[property="og:description"]', meta.description],
      ['meta[property="og:url"]', url],
      ['meta[name="twitter:title"]', meta.title],
      ['meta[name="twitter:description"]', meta.description],
    ]) document.querySelector(selector)?.setAttribute('content', value)
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url
    document.querySelector('meta[name="robots"]')?.setAttribute('content', 'index, follow, max-image-preview:large')
  }, [path])
}
