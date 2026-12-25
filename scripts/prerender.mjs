import { readFile,writeFile,mkdir } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'
import { SITE_URL, routeMeta } from '../src/data/seo.js'
import { specialOpeningHoursSpecification } from '../src/data/business.js'
import { insuranceServiceCopy } from '../src/data/services.js'
const template = await readFile('dist/index.html','utf8')
const base = template.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, json, close) => {
  const data = JSON.parse(json)
  const business = data['@graph'].find(item => item['@type'] === 'DryCleaningOrLaundry')
  if (!business) throw new Error('Missing local business structured data')
  business.specialOpeningHoursSpecification = specialOpeningHoursSpecification
  const insurance = business.hasOfferCatalog.itemListElement.find(offer => offer.itemOffered.name === 'Versicherungsschäden')
  if (!insurance) throw new Error('Missing insurance service structured data')
  insurance.itemOffered.description = insuranceServiceCopy
  insurance.itemOffered.url = SITE_URL + '/versicherungsschaeden'
  return open + JSON.stringify(data) + close
})
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function tag(html,selector,value) {
  const re = new RegExp(`(<meta\\s+${selector}\\s+content=")[^"]*("\\s*/?>)`)
  if (!re.test(html)) throw new Error('Missing metadata '+selector)
  return html.replace(re,(_,a,b)=>a+esc(value)+b)
}
function visibleMarkup(markup) {
  return markup.replace(/style="([^"]*)"/g,(full,style)=> {
    if (!/(^|;)opacity:0(?:;|$)/.test(style)) return full
    return 'style="'+style.replace(/(^|;)opacity:0(?=;|$)/,'$1opacity:1').replace(/(^|;)transform:[^;]*/g,'$1transform:none')+'"'
  })
}
await mkdir('dist/prerender',{recursive:true})
for (const [path,meta] of Object.entries(routeMeta)) {
  const url=SITE_URL+path
  let page=base.replace(/<title>[^<]*<\/title>/,`<title>${esc(meta.title)}</title>`).replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/,(_,a,b)=>a+url+b)
  // Google's site-name signal belongs to the domain's canonical homepage.
  if (path === '/') {
    page = page.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, json, close) => {
      const data = JSON.parse(json)
      const business = data['@graph'].find(item => item['@type'] === 'DryCleaningOrLaundry')
      data['@graph'].push({ '@type': 'WebSite', name: business.name, url })
      return open + JSON.stringify(data) + close
    })
  }
  for (const [selector,value] of [['name="description"',meta.description],['property="og:title"',meta.title],['property="og:description"',meta.description],['property="og:url"',url],['name="twitter:title"',meta.title],['name="twitter:description"',meta.description]]) page=tag(page,selector,value)
  const markup=visibleMarkup(render(path))
  if (!markup.includes('<h1') || !markup.includes('<main') || markup.length<3000) throw new Error('Missing page content: '+path)
  page=page.replace('<div id="root"></div>',()=>'<div id="root">'+markup+'</div>')
  await writeFile(path==='/'?'dist/index.html':`dist/prerender${path}.html`,page)
}
let missing=base.replace(/<title>[^<]*<\/title>/,'<title>Seite nicht gefunden | Textilreinigung Ettlingen</title>').replace(/<link rel="canonical"[^>]*>\s*/,'').replace(/<meta name="robots" content="[^"]*"[^>]*>/,'<meta name="robots" content="noindex, follow">')
missing=missing.replace('<div id="root"></div>',()=>'<div id="root">'+visibleMarkup(render('/nicht-gefunden'))+'</div>')
await writeFile('dist/404.html',missing)
console.log(`Prerendered ${Object.keys(routeMeta).length} pages and 404.`)
