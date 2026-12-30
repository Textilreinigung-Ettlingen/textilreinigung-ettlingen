import { business, specialOpeningHoursSpecification } from './business.js'
import { SITE_URL, routeMeta } from './seo.js'
import { localGuidance } from './localGuidance.js'
import { services, insuranceServiceCopy } from './services.js'
import { googleReviewUrl } from './reviews.js'

// Exact Google Maps business URI obtained from the connected, owner-managed
// Business Profile (30.12.2026), not a directory or inferred identity.
const mapsProfile = googleReviewUrl
const businessId = SITE_URL + '/#business'
const websiteId = SITE_URL + '/#website'
const ref = id => ({ '@id': id })
const serviceRoutes = [
  ['textilreinigung', '/leistungen#textilreinigung'],
  ['waescherei', '/leistungen#waescherei'],
  ['brautkleid', '/brautkleid'],
  ['teppich', '/teppichreinigung'],
  ['schaden', '/versicherungsschaeden'],
  ['service-extras', '/leistungen#service-extras'],
]
const makeService = (name, description, path) => ({
  '@type': 'Service', '@id': SITE_URL + path + (path.includes('#') ? '-service' : '#service'),
  name, description, url: SITE_URL + path, provider: ref(businessId),
})
const catalog = [
  ...serviceRoutes.map(([id,path]) => {
    const item = services.find(s => s.id === id)
    return makeService(item.title, id === 'schaden' ? insuranceServiceCopy : item.description, path)
  }),
  makeService('Hemdenservice', routeMeta['/hemdenservice'].description, '/hemdenservice'),
  makeService('Textilpflege für Firmenkunden', routeMeta['/firmenkunden'].description, '/firmenkunden'),
]
export function routeSchema(path) {
  const meta = routeMeta[path]
  if (!meta) return null
  const url = SITE_URL + path
  const shop = {
    '@type': 'DryCleaningOrLaundry',
    '@id': businessId,
    name: business.name,
    description: 'Annahmestelle für Textilreinigung in Ettlingen: persönliche Beratung, Abgabe und Abholung bei uns; die Reinigung erfolgt im Fachbetrieb.',
    logo: SITE_URL + '/icon-512.png',
    image: SITE_URL + '/og-image.jpg',
    url: SITE_URL + '/',
    telephone: business.phone,
    email: business.email,
    address: { '@type': 'PostalAddress', streetAddress: business.street, postalCode: business.zip, addressLocality: business.city, addressRegion: business.region, addressCountry: business.country },
    areaServed: ['Ettlingen', 'Karlsruhe'],
    priceRange: '€€',
    sameAs: [mapsProfile],
    hasMap: mapsProfile,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '13:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '15:00', closes: '18:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '10:00', closes: '14:00' },
    ],
    specialOpeningHoursSpecification,
    hasOfferCatalog: {
      '@type': 'OfferCatalog', '@id': SITE_URL + '/#leistungen', name: 'Leistungen',
      itemListElement: catalog.map(itemOffered => ({ '@type':'Offer', itemOffered })),
    },
  }
  const graph = [shop]
  const page = {
    '@type': path === '/kontakt' ? 'ContactPage' : path === '/leistungen' || path === '/preise' ? 'CollectionPage' : 'WebPage',
    '@id': url + '#webpage', url, name: meta.title, description: meta.description,
    inLanguage: 'de-DE', isPartOf: ref(websiteId), about: ref(businessId),
  }
  if (path === '/') {
    graph.push({ '@type':'WebSite', '@id':websiteId, name:business.name, url:SITE_URL+'/', publisher:ref(businessId), inLanguage:'de-DE' })
    page.mainEntity = ref(businessId)
  } else {
    const crumbId = url + '#breadcrumbs'
    graph.push({
      '@type':'BreadcrumbList','@id':crumbId,
      itemListElement:[
        {'@type':'ListItem',position:1,name:localGuidance['/'].short,item:SITE_URL+'/'},
        {'@type':'ListItem',position:2,name:localGuidance[path].short,item:url},
      ],
    })
    page.breadcrumb = ref(crumbId)
    const service = catalog.find(s => s.url === url)
    if (service) page.mainEntity = ref(service['@id'])
    if (path === '/leistungen') page.mainEntity = ref(shop.hasOfferCatalog['@id'])
    if (path === '/kontakt') page.mainEntity = ref(businessId)
  }
  graph.push(page)
  return {'@context':'https://schema.org','@graph':graph}
}
