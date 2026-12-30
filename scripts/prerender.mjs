import { readFile,writeFile,mkdir } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'
import { SITE_URL, routeMeta } from '../src/data/seo.js'
import { routeSchema } from '../src/data/schema.js'
const base = await readFile('dist/index.html','utf8')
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
  page = page.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, json, close) => open + JSON.stringify(routeSchema(path)) + close)
  for (const [selector,value] of [['name="description"',meta.description],['property="og:title"',meta.title],['property="og:description"',meta.description],['property="og:url"',url],['name="twitter:title"',meta.title],['name="twitter:description"',meta.description]]) page=tag(page,selector,value)
  const markup=visibleMarkup(render(path))
  if (!markup.includes('<h1') || !markup.includes('<main') || markup.length<3000) throw new Error('Missing page content: '+path)
  page=page.replace('<div id="root"></div>',()=>'<div id="root">'+markup+'</div>')
  await writeFile(path==='/'?'dist/index.html':`dist/prerender${path}.html`,page)
}
let missing=base.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'').replace(/<title>[^<]*<\/title>/,'<title>Seite nicht gefunden | Textilreinigung Ettlingen</title>').replace(/<link rel="canonical"[^>]*>\s*/,'').replace(/<meta name="robots" content="[^"]*"[^>]*>/,'<meta name="robots" content="noindex, follow">')
missing=missing.replace('<div id="root"></div>',()=>'<div id="root">'+visibleMarkup(render('/nicht-gefunden'))+'</div>')
await writeFile('dist/404.html',missing)
console.log(`Prerendered ${Object.keys(routeMeta).length} pages and 404.`)
