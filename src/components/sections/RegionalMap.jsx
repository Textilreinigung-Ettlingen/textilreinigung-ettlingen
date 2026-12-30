import { useId } from 'react'

const pin = [210, 226]
const scale = 30
// Approximate local projection (30 px/km) of OSM place coordinates, 30 Dec 2026.
// North is up. Labels may use leader lines; markers themselves are not moved.
const places = [
  { label: 'Kernstadt', xy: [-.231,-.443], text:[229,256] },
  { label: 'Ettlingen-West', xy: [-2.224,-.245], text:[18,217] },
  { label: 'Ettlingenweier', xy: [-1.547,-1.861], text:[182,309] },
  { label: 'Bruchhausen', xy: [-2.983,-2.162], text:[14,292] },
  { label: 'Oberweier', xy: [-2.126,-3.523], text:[68,362] },
  { label: 'Spessart', xy: [1.539,-3.757], text:[211,385] },
  { label: 'Rüppurr', xy: [-.465,3.252], text:[101,144] },
  { label: 'Weiherfeld-Dammerstock', xy: [-1.323,4.378], text:[16,19], lines:['Weiherfeld-','Dammerstock','(Dammerstocksiedlung)'], groupPoints:[[-.792,4.409],[-.731,4.165]], anchor:[150,65] },
  { label: 'Grünwettersbach (Wettersbach)', xy: [4.220,1.331], text:[408,158], lines:['Grünwettersbach','(Wettersbach)'], align:'end',groupPoints:[[3.992,1.161]],anchor:[340,174] },
  { label: 'Wolfartsweier', xy: [3.370,3.579], text:[405,93], align:'end' },
  { label: 'Busenbach (Waldbronn)', xy: [3.679,-1.547], text:[405,289], lines:['Busenbach','(Waldbronn)'],align:'end',groupPoints:[[4.463,-1.79]],anchor:[332,268] },
  { label: 'Neurod', xy: [3.591,-3.478], text:[407,354], align:'end', edge:true },
]
const at = ([x,y]) => [pin[0]+x*scale,pin[1]-y*scale]

export default function RegionalMap() {
  const title = useId()
  const desc = useId()
  return (
    <figure className="mt-4 max-w-[32rem]" aria-label="Ortskarte zur Anfahrt">
      <svg viewBox="0 0 420 410" className="block h-auto w-full rounded-xl border border-cream/15" role="img" aria-labelledby={title+' '+desc} xmlns="http://www.w3.org/2000/svg">
        <title id={title}>Orte im Umkreis von rund 5 km Luftlinie um die Annahmestelle</title>
        <desc id={desc}>Schematische geografische Karte, Norden oben. Ortsmitten: Ettlingen Kernstadt, Ettlingen-West, Ettlingenweier, Bruchhausen, Oberweier, Spessart, Rüppurr, Weiherfeld-Dammerstock mit Dammerstocksiedlung, Grünwettersbach (Wettersbach), Wolfartsweier, Busenbach (Waldbronn), Neurod am Rand. Die Karte zeigt keine Straßen oder Fahrzeiten.</desc>
        <rect width="420" height="410" rx="12" fill="#22201d"/>
        <circle cx="210" cy="226" r="150" fill="#b68e4d" fillOpacity=".08" stroke="#d7bb7f" strokeOpacity=".7" strokeWidth="1.5" strokeDasharray="5 5"/>
        <circle cx="210" cy="226" r="75" fill="none" stroke="#d7bb7f" strokeOpacity=".13"/>
        <path d="M210 76v300M60 226h300" stroke="#d7bb7f" strokeOpacity=".12"/>
        <g fill="#e1c48b" fontSize="16" fontWeight="600">
          <text x="260" y="65" textAnchor="middle">5 km Luftlinie</text>
          <text x="392" y="28" textAnchor="middle">N ↑</text>
        </g>
        {places.map(({label,xy,text,lines,align='start',groupPoints=[],anchor,edge}) => {
          const [x,y]=at(xy)
          const [tx,ty]=text
          const [ax,ay]=anchor||[align==='end'?tx-26:tx+12,ty-5]
          return (
            <g key={label}>
              <path d={'M'+x+' '+y+' L'+ax+' '+ay} stroke="#bcae91" strokeOpacity=".68" strokeWidth="1" fill="none"/>
              {groupPoints.map((point,i)=>{const [px,py]=at(point);return <circle key={i} cx={px} cy={py} r="2.3" fill="#bcae91"/>})}
              {edge?<path d={'M'+x+' '+(y-5)+' l5 5 -5 5 -5 -5z'} fill="#22201d" stroke="#e1c48b" strokeWidth="1.5"/>:<circle cx={x} cy={y} r="3.7" fill="#e1c48b"/>}
              <text x={tx} y={ty} textAnchor={align} fontSize="15.5" fill="#f3e7d0" fontWeight="500" stroke="#22201d" strokeWidth="2.8" paintOrder="stroke">
                {(lines||[label]).map((line,i)=><tspan key={line} x={tx} dy={i?17:0}>{line}</tspan>)}
              </text>
            </g>
          )
        })}
        <circle cx="210" cy="226" r="9" stroke="#d7bb7f" strokeWidth="2" fill="#22201d"/>
        <circle cx="210" cy="226" r="4" fill="#f3e7d0"/>
        <text x="227" y="216" fontSize="16" fontWeight="700" fill="#f3e7d0" stroke="#22201d" strokeWidth="3" paintOrder="stroke">Annahmestelle</text>
        <g transform="translate(16 390)" stroke="#d7bb7f" fill="none" strokeWidth="1.8"><path d="M0 -4v8 M0 0h30 M30 -4v8"/></g>
        <text x="54" y="395" fontSize="15" fill="#e1c48b">1 km</text>
      </svg>
      <figcaption className="mt-2 text-sm leading-relaxed text-cream/80">Punkte = ungefähre Ortsmitten; Ringpunkt = Annahmestelle; Raute = Neurod in Grenzlage bei rund 5 km. Schematische Orientierung, keine Straßenkarte. <a className="link mt-1 inline-flex min-h-11 items-center" href="https://www.openstreetmap.org/copyright">Kartengrundlage: OpenStreetMap-Mitwirkende</a></figcaption>
    </figure>
  )
}