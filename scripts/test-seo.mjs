import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { SITE_URL, routeMeta } from '../src/data/seo.js'
import { seasonAt } from '../src/data/seasonal.js'
import { holidayHours, holidayNoticeEnds } from '../src/data/business.js'
import { premiumPricing, pricingCategories } from '../src/data/pricing.js'
import { premiumServices, insuranceServiceCopy } from '../src/data/services.js'
import { faqs } from '../src/data/faq.js'
import { routeSchema } from '../src/data/schema.js'
import { localGuidance, sourceLinks } from '../src/data/localGuidance.js'
import { business } from '../src/data/business.js'
const seasonCases = [
  ['2026-11-24T23:59:59+01:00', null],
  ['2026-11-25T00:00:00+01:00', 'christmas'],
  ['2026-12-24T00:00:00+01:00', 'christmas'],
  ['2026-12-24T23:59:59+01:00', 'christmas'],
  ['2026-12-25T00:00:00+01:00', null],
  ['2026-12-31T23:59:59+01:00', null],
  ['2026-12-31T22:59:59Z', null],
  ['2026-12-31T23:00:00Z', 'new-year'],
  ['2027-01-01T00:00:00+01:00', 'new-year'],
  ['2027-01-07T23:59:59+01:00', 'new-year'],
  ['2027-01-08T00:00:00+01:00', null],
]
for (const [timestamp, expected] of seasonCases) {
  assert.equal(seasonAt(Date.parse(timestamp)), expected, timestamp)
}
console.log('PASS', seasonCases.length, 'season boundary cases')
const h1Topics = {
  '/': 'Textilreinigung Ettlingen',
  '/leistungen': 'Textilreinigung und W\u00e4scherei in Ettlingen',
  '/preise': 'Preise f\u00fcr die Textilreinigung in Ettlingen',
  '/brautkleid': 'Brautkleidreinigung in Ettlingen',
  '/hemdenservice': 'Hemdenreinigung und B\u00fcgelservice in Ettlingen',
  '/firmenkunden': 'Textilpflege f\u00fcr Firmenkunden in Ettlingen',
  '/kontakt': 'Kontakt und \u00d6ffnungszeiten in Ettlingen',
  '/teppichreinigung': 'Teppichreinigung in Ettlingen',
  '/versicherungsschaeden': 'Brand- und Wasserschäden an Textilien in Ettlingen',
}
const contextualLinks = {
  '/': ['/versicherungsschaeden'],
  '/leistungen': ['/preise','/hemdenservice','/firmenkunden','/versicherungsschaeden'],
  '/preise': ['/brautkleid','/hemdenservice','/teppichreinigung'],
  '/brautkleid': ['/preise','/kontakt'],
  '/hemdenservice': ['/preise','/kontakt'],
  '/firmenkunden': ['/leistungen','/kontakt'],
  '/kontakt': ['/leistungen','/preise'],
  '/teppichreinigung': ['/preise','/kontakt'],
  '/versicherungsschaeden': ['/kontakt','/leistungen'],
}
const expectedHolidayHours = [
  ['2026-12-24','09:00','13:00'], ['2026-12-25','00:00','00:00'], ['2026-12-26','00:00','00:00'],
  ['2026-12-31','09:00','13:00'], ['2027-01-01','00:00','00:00'], ['2027-01-02','00:00','00:00'], ['2027-01-06','00:00','00:00'],
]
assert.deepEqual(holidayHours.map(day => [day.date, day.opens || '00:00', day.closes || '00:00']), expectedHolidayHours)
assert.equal(holidayNoticeEnds, Date.parse('2027-01-07T00:00:00+01:00'))
assert.deepEqual(premiumPricing, { finish: 'ab 8,50 \u20ac', handIroning: 'ab 5,00 \u20ac', impregnationOnly: '14,00 \u20ac', impregnationWithCleaning: '7,00 \u20ac' })
const priceItems = Object.fromEntries(pricingCategories.flatMap(cat => cat.items.map(item => [item.name, item.price])))
assert.equal(priceItems['Premium Finish (Pflegepaket)'], premiumServices[0].price)
assert.equal(priceItems['Handgeb\u00fcgelt'], premiumServices[1].price)
assert(premiumServices[2].priceLines.includes(`${priceItems['Nur Impr\u00e4gnieren, ohne Reinigung']} ohne Reinigung`))
assert(premiumServices[2].priceLines.includes(`${priceItems['Impr\u00e4gnierung zus\u00e4tzlich zur Reinigung']} zus\u00e4tzlich zur Reinigung`))
assert.equal(insuranceServiceCopy, 'Wir beraten vorab und wickeln Versicherungssch\u00e4den direkt mit der Versicherung ab.')
const expectedFAQ = {
  '/': ['schaden','plastikfrei'],
  '/leistungen': ['dauer','express','material-besonderheiten'],
  '/brautkleid': ['brautkleid-hand','brautkleid-dauer','brautkleid-vorbereitung','brautkleid-preis'],
  '/hemdenservice': ['hemden-karte','hemden-finish','hemden-flecken'],
  '/firmenkunden': ['firmenkunden-termine','firmenkunden-anfrage','firmenkunden-preis','firmenkunden-praxis'],
  '/teppichreinigung': ['teppich-abholung','teppich-groesse','teppich-material'],
  '/versicherungsschaeden': ['schaden-vor-abgabe','schaden-versicherung','schaden-umfang'],
}
assert.equal(new Set(faqs.map(faq => faq.id)).size, faqs.length)
assert.equal(Object.values(expectedFAQ).flat().length, faqs.length, 'No duplicate FAQ placement')
assert.equal(new Set(Object.values(expectedFAQ).flat()).size, faqs.length, 'Questions must be assigned uniquely to service pages')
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
  const h1 = html.match(/<h1(?:\s[^>]*|)>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g, '')
  assert(h1?.includes(h1Topics[path]), `H1 must describe the actual local service: ${path}`)
  const mainContent = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || ''
  const summaries = [...mainContent.matchAll(/<summary\b[^>]*>[\s\S]*?<\/summary>/g)].map(match => match[0])
  const visibleFaq = summaries.filter(item => !item.includes('Mehr zu unserem Kleidersack'))
  assert.equal(summaries.length-visibleFaq.length,path==='/'?1:0,'Only the new plastic-free information tile may use a non-FAQ summary')
  if(path==='/') assert(mainContent.includes('id="plastikfrei"') && mainContent.includes('Bewusst plastikfrei — für ein sauberes Ettlingen.') && mainContent.includes('/images/preise.webp'), 'Plastic-free text and image must be on the home page')
  if(path==='/preise') assert(mainContent.includes('href="/#plastikfrei"'), 'Price page must link to the relocated information')
  assert.equal(visibleFaq.length, (expectedFAQ[path] || []).length, `Unexpected FAQ count: ${path}`)
  for (const id of expectedFAQ[path] || []) {
    const faq = faqs.find(item => item.id === id)
    assert(visibleFaq.some(item => item.includes(faq.question)), `Missing specific FAQ ${id} on ${path}`)
  }
  if (path === '/leistungen') assert(mainContent.includes('7 Werktage') && mainContent.includes('14 Werktage') && mainContent.includes('Verfügbarkeit'))
  if (path === '/brautkleid') assert(mainContent.includes('Richtwert ab 195,00 €'))
  if (path === '/hemdenservice') assert(mainContent.includes('20,00') && mainContent.includes('66,00'))
  if (path !== '/') assert(!mainContent.includes('<section id="ablauf"'), `Generic process is duplicated: ${path}`)
  for (const link of contextualLinks[path] || []) {
    assert(mainContent.includes(`href="${link}"`), `Missing contextual link ${path} -> ${link}`)
    assert(Object.hasOwn(routeMeta, link), `Unknown linked route ${link}`)
  }
  const guide = localGuidance[path]
  assert(guide && mainContent.includes(guide.heading), 'Visible direct-answer passage missing: ' + path)
  for(const [to,label] of guide.links) { assert(Object.hasOwn(routeMeta,to)); assert(mainContent.includes('href="'+to+'"') && mainContent.includes(label), 'Missing descriptive related link: ' + to) }
  if(guide.source) assert(mainContent.includes('href="'+sourceLinks[guide.source].url+'"'), 'Practical external source missing')
  assert(html.includes('href="/fonts/fonts.css"') && !/fonts\.(?:googleapis|gstatic)\.com/.test(html))
  assert(!html.includes('<div id="root"></div>'))
  assert(!/style="[^"]*opacity:0(?:;|")/.test(html),'Invisible static content')
  assert(html.includes('Durlacher Str. 23')); assert(html.includes('07243 3644717'))
  assert(!/Handarbeit|Handreinigung|Meisterhandwerk|seit Generationen|Versicherte Abwicklung|professionelle Abwicklung direkt|Handwerksverständnis|prüfen wir jedes Textil ein zweites Mal|Tiefenreinigung, die Farben und Fasern erhält|perfektem Ergebnis|perfekten Fall|stets makellosem Zustand|gleichbleibender Qualität/i.test(html), `Unverified operational claim: ${path}`)
  assert(html.includes('Annahmestelle'), `Intake station identity missing: ${path}`)
  assert(/Reinigung erfolgt im Fachbetrieb/i.test(html), `Cleaning provider disclosure missing: ${path}`)
  if (path === '/') assert(mainContent.includes('filmstudio-grade') && /Reinigung erfolgt im Fachbetrieb/i.test(mainContent), 'Startseite: contrast scrim and intake disclosure missing')
  else assert(mainContent.includes('filmstudio-grade'), `Hero contrast scrim missing: ${path}`)
  if (path === '/') {
    const processContent = mainContent.match(/<section id="ablauf"[\s\S]*?<\/section>/)?.[0] || ''
    assert(processContent.includes('Veredelung') && processContent.indexOf('Veredelung') < processContent.indexOf('Rückfragen vor der Ausgabe'), `Incorrect process order: ${path}`)
  }
  assert(html.includes('href="/impressum.html"') && html.includes('href="/datenschutz.html"'))
  assert(html.includes('href="/teppichreinigung"'))
  assert(html.includes('href="/versicherungsschaeden"'))
  for(const a of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) await access('dist'+a[1])
  for(const data of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const parsed = JSON.parse(data[1]);
    const localBusiness = parsed['@graph'].find(item => item['@type'] === 'DryCleaningOrLaundry')
    const websites = parsed['@graph'].filter(item => item['@type'] === 'WebSite')
    assert.equal(websites.length, path === '/' ? 1 : 0)
    assert.deepEqual(parsed, routeSchema(path), 'Same shared schema builder in prerender and client navigation')
    if (path === '/') assert.equal(websites[0]['@id'], SITE_URL + '/#website')
    assert.equal(localBusiness['@id'], SITE_URL + '/#business')
    assert.equal(localBusiness.name, business.name); assert.equal(localBusiness.telephone, business.phone)
    assert.equal(localBusiness.address.streetAddress, business.street)
    assert.equal(localBusiness.address.postalCode, business.zip)
    assert.equal(localBusiness.address.addressLocality, business.city)
    assert.equal(localBusiness.address.addressCountry, 'DE')
    assert.equal(localBusiness.telephone, '+49 7243 3644717')
    assert.equal(localBusiness.sameAs[0], 'https://maps.google.com/maps?cid=15111201641179252062')
    assert.equal(localBusiness.hasMap, localBusiness.sameAs[0])
    assert(!JSON.stringify(parsed).includes('aggregateRating'), 'No self-serving rating markup')
    const page = parsed['@graph'].find(item => ['WebPage','ContactPage','CollectionPage'].includes(item['@type']))
    assert.equal(page.url, SITE_URL + path); assert.equal(page.name, meta.title)
    assert.equal(page.about['@id'], localBusiness['@id'])
    assert.equal(page.isPartOf['@id'], SITE_URL + '/#website')
    assert(localBusiness.hasOfferCatalog.itemListElement.every(offer => offer.itemOffered.provider['@id'] === localBusiness['@id'] && offer.itemOffered.url.startsWith(SITE_URL + '/')))
    assert.equal(mainContent.includes('aria-label="Brotkrumennavigation"'), path !== '/')
    if (path !== '/') {
      const crumbs = parsed['@graph'].find(item => item['@type'] === 'BreadcrumbList')
      assert.equal(page.breadcrumb['@id'],crumbs['@id'])
      assert.deepEqual(crumbs.itemListElement.map(item => [item.position,item.name,item.item]), [[1,'Startseite',SITE_URL+'/'],[2,localGuidance[path].short,SITE_URL+path]])
      assert(mainContent.includes(localGuidance[path].short))
    }
    const ids = new Set([localBusiness['@id'],localBusiness.hasOfferCatalog['@id'],...localBusiness.hasOfferCatalog.itemListElement.map(offer => offer.itemOffered['@id'])])
    if(page.mainEntity) assert(ids.has(page.mainEntity['@id']), 'Dangling mainEntity reference')

    assert.deepEqual(localBusiness.specialOpeningHoursSpecification.map(day => [day.validFrom, day.opens, day.closes]), expectedHolidayHours)
    assert(localBusiness.specialOpeningHoursSpecification.every(day => day.validFrom === day.validThrough))
    const insurance = localBusiness.hasOfferCatalog.itemListElement.find(offer => offer.itemOffered.name === 'Versicherungssch\u00e4den').itemOffered
    assert.equal(insurance.description, insuranceServiceCopy)
    assert.equal(insurance.url, SITE_URL + '/versicherungsschaeden')
  }
  if (path === '/') {
    assert(mainContent.includes(premiumPricing.finish) && mainContent.includes(premiumPricing.handIroning))
    assert(mainContent.includes(`${premiumPricing.impregnationOnly} ohne Reinigung`) && mainContent.includes(`${premiumPricing.impregnationWithCleaning} zus\u00e4tzlich zur Reinigung`))
  }
  if (path === '/preise') {
    for (const [label, price] of Object.entries(priceItems).filter(([label]) => ['Premium Finish (Pflegepaket)', 'Handgeb\u00fcgelt', 'Nur Impr\u00e4gnieren, ohne Reinigung','Impr\u00e4gnierung zus\u00e4tzlich zur Reinigung'].includes(label))) {
      assert([...mainContent.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/g)].some(row => row[0].includes(label) && row[0].includes(price)), `Wrong visible price for ${label}`)
    }
  }
  if (path === '/' || path === '/leistungen' || path === '/versicherungsschaeden') assert(mainContent.includes(insuranceServiceCopy))
  if (path === '/versicherungsschaeden') {
    for (const term of ['Brandschäden','Wasserschäden','Schadennummer','Vorberatung','Versicherung']) {
      assert(mainContent.toLowerCase().includes(term.toLowerCase()), `Missing insurance content: ${term}`)
    }
    assert(mainContent.includes('können wir nicht garantieren') && mainContent.includes('entscheidet Ihre Versicherung'))
  }
  assert(html.includes('06.01.2027') && html.includes('geschlossen'), `Missing visible January 6 closure: ${path}`)
  if (path === '/' || path === '/kontakt') {
    assert(mainContent.match(/06\.01\.2027 - Heilige Drei K[oö]nige<\/dt><dd[^>]*>Geschlossen<\/dd>/), `Missing visible January 6 date/closure: ${path}`)
    assert(!mainContent.includes('Ab Montag, 4. Januar 2027'))
  }
  if (path === '/kontakt') {
    for (const name of ['Kernstadt','Ettlingen-West','Ettlingenweier','Bruchhausen','Oberweier','Spessart','Rüppurr','Weiherfeld-Dammerstock','Dammerstocksiedlung','Grünwettersbach','Wolfartsweier','Busenbach','Neurod']) {
      assert(mainContent.includes(name), 'Regional orientation missing: ' + name)
    }
    assert(!mainContent.includes('Verwaltungsgrenzen am Kartenrand anzeigen') && mainContent.includes('5 km Luftlinie'))
    assert(mainContent.includes('Ortskarte zur Anfahrt'))
    assert(mainContent.includes('Aus Rüppurr (Ostendorfplatz) verkehren die Stadtbahnlinien S1/S11 Richtung Ettlingen; Haltestellen dort sind unter anderem Erbprinz/Schloss und Ettlingen Stadt.'))
    assert(mainContent.includes('href="https://www.kvv.de/fahrplan/fahrplanauskunft.html"'))
    assert(html.includes('for="contact-name"') && html.includes('id="contact-name"') && html.toLowerCase().includes('autocomplete="name"'))
    assert(html.includes('for="contact-message"') && html.includes('id="contact-message"'))
  }
  console.log('PASS', path, html.length, meta.title)
}
assert.equal([...sitemap.matchAll(/<loc>/g)].length, Object.keys(routeMeta).length)
const htaccess = await readFile('dist/.htaccess','utf8')
assert(htaccess.includes('RewriteRule ^schaden\\.html$ https://textilreinigung-ettlingen.de/versicherungsschaeden'))
assert(htaccess.includes('versicherungsschaeden)$ /prerender/$1.html'))
const fontCss = await readFile('dist/fonts/fonts.css','utf8')
assert(!fontCss.includes('https://') && fontCss.includes('font-display: swap'))
const fontPaths = [...new Set([...fontCss.matchAll(/url\((\/fonts\/[^)]+\.woff2)\)/g)].map(m => m[1]))]
assert.equal(fontPaths.length,13)
for (const fontPath of fontPaths) { const font = await readFile('dist'+fontPath); assert.equal(font.subarray(0,4).toString(),'wOF2') }
for (const license of ['fraunces-OFL.txt','inter-OFL.txt']) assert((await readFile('dist/fonts/'+license,'utf8')).includes('SIL OPEN FONT LICENSE'))
const missing=await readFile('dist/404.html','utf8'); assert(missing.includes('noindex, follow') && missing.includes('Seite nicht gefunden') && !missing.includes('rel="canonical"') && !missing.includes('application/ld+json'))
for(const file of ['impressum.html','datenschutz.html','agb.html','google9b2d521d5356f497.html']) await access('dist/'+file)
console.log('PASS 404 + legal pages + verification file')
