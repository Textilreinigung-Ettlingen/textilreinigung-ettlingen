import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { SITE_URL, routeMeta } from '../src/data/seo.js'
const titles = new Set(), descriptions = new Set()
const sitemap = await readFile('dist/sitemap.xml','utf8')
for (const [path,meta] of Object.entries(routeMeta)) {
  const file=path==='/'?'dist/index.html':`dist/prerender${path}.html`
  const html=await readFile(file,'utf8')
  const title=html.match(/<title>(.*?)<\/title>/)?.[1]
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert(title && description && !titles.has(title) && !descriptions.has(description),`Duplicate or missing metadata: ${path}`)
  titles.add(title); descriptions.add(description)
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1)
  assert(html.includes(`rel="canonical" href="${SITE_URL}${path}"`))
  assert(sitemap.includes(`<loc>${SITE_URL}${path}</loc>`))
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1)
  assert(!html.includes('<div id="root"></div>'))
  assert(!/style="[^"]*opacity:0(?:;|")/.test(html),'Invisible static content')
  assert(html.includes('Durlacher Str. 23')); assert(html.includes('07243 3644717'))
  assert(html.includes('href="/impressum.html"') && html.includes('href="/datenschutz.html"'))
  assert(html.includes('href="/teppichreinigung"'))
  for(const a of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) await access('dist'+a[1])
  for(const data of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(data[1])
  console.log('PASS', path, html.length, meta.title)
}
const missing=await readFile('dist/404.html','utf8'); assert(missing.includes('noindex, follow') && missing.includes('Seite nicht gefunden') && !missing.includes('rel="canonical"'))
for(const file of ['impressum.html','datenschutz.html','agb.html','google9b2d521d5356f497.html']) await access('dist/'+file)
console.log('PASS 404 + legal pages + verification file')
