import { useEffect, useRef, useState } from 'react'
import shirtBefore from '../../assets/v9/shirt-before.webp'
import shirtAfter from '../../assets/v8/assembled.webp'
import suitBefore from '../../assets/v9/suit-before.webp'
import suitAfter from '../../assets/v6/suit.webp'
import ironBefore from '../../assets/v9/iron-before.webp'
import ironAfter from '../../assets/v9/iron-clean.webp'
import ironTool from '../../assets/v9/iron-tool.webp'
import rugBefore from '../../assets/v9/rug-before.webp'
import rugAfter from '../../assets/v7/rugopen.webp'
import rugTool from '../../assets/v9/rug-tool.webp'
import dressBefore from '../../assets/v9/bridal-before.webp'
import dressAfter from '../../assets/v8/dress-body.webp'
import originalBefore from '../../assets/v9/bridal-original-before.webp'
import originalAfter from '../../assets/v9/bridal-original-after.webp'
import foldedResult from '../../assets/v7/folded.webp'
import { useMotion } from '../../lib/prefs'
import './care-sequence.css'
const scenes={
 shirt:{before:shirtBefore,after:shirtAfter,type:'cutout',label:'Textilpflege',beforeLabel:'Vor der Pflege',afterLabel:'Nach der Pflege'},
 suit:{before:suitBefore,after:suitAfter,type:'photo',label:'Anzugpflege',beforeLabel:'Getragene Garderobe',afterLabel:'Gepflegte Garderobe'},
 iron:{before:ironBefore,after:ironAfter,tool:ironTool,type:'photo',label:'Bügelfinish',beforeLabel:'Zerknittert',afterLabel:'Glatt gebügelt'},
 rug:{before:rugBefore,after:rugAfter,tool:rugTool,type:'photo',label:'Teppichpflege',beforeLabel:'Vor der Reinigung',afterLabel:'Nach der Reinigung'},
 dress:{before:dressBefore,after:dressAfter,type:'cutout',label:'Brautkleidpflege',beforeLabel:'Saum vor der Pflege',afterLabel:'Gepflegter Saum'},
 'bridal-detail':{before:originalBefore,after:originalAfter,type:'photo',label:'Beispiel: Saum im Detail',beforeLabel:'Vorher',afterLabel:'Nachher'},
}
export function careKind(scene,index){
 if(scene==='leistungen')return ['suit',null,'dress','rug',null,'iron'][index]||null
 if(scene==='brautkleid')return index===2?'bridal-detail':'dress'
 if(scene==='hemden')return 'iron'
 if(scene==='teppich')return 'rug'
 if(scene==='kontakt')return 'suit'
 return null
}
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
const dots=Array.from({length:14},(_,i)=>({x:(i*17.3)%100,y:(i*43.7)%100,delay:(i*.137)%1.3}))
export default function CareSequence({kind,index=0,moving=true,visible=true,controlled,manual=false}){
 const globalMotion=useMotion(),localVisible=useRef(true);moving=moving&&globalMotion;const spec=scenes[kind]||scenes.shirt,root=useRef(null),settings=useRef({moving,visible,controlled,index}),[loaded,setLoaded]=useState(false),[value,setValue]=useState(0),[dragging,setDragging]=useState(false),[shown,setShown]=useState('before'),manualRef=useRef(null)
 settings.current={moving,visible,controlled,index};manualRef.current=manual&&dragging?value/100:null
 useEffect(()=>{const n=root.current;if(!n)return;let alive=true;const observer='IntersectionObserver' in window?new IntersectionObserver(([e])=>{localVisible.current=e.isIntersecting},{threshold:.03}):null;observer?.observe(n);Promise.all([...n.querySelectorAll('img')].map(i=>i.complete&&i.naturalWidth?Promise.resolve():i.decode())).then(()=>{if(alive)setLoaded(true)}).catch(()=>{});return()=>{alive=false;observer?.disconnect()}},[kind])
 useEffect(()=>{
  const node=root.current;if(!node)return;let frame=0,last=0,clock=0,p=0,dead=false,lastLabel='before',lastIndex=-1,lastControl=undefined,lastSlider=-10
  const render=now=>{if(dead)return;if(last&&now-last<14){frame=requestAnimationFrame(render);return}const dt=Math.min(.05,last?(now-last)/1000:0);last=now;const v=settings.current;let active=false;
   if(v.visible&&localVisible.current&&!document.hidden){
    const manualValue=manualRef.current;const controlChanged=v.controlled!==lastControl,indexChanged=v.index!==lastIndex,changed=controlChanged||indexChanged;if(controlChanged&&v.controlled===true&&v.moving)p=0;if(indexChanged&&lastIndex>=0&&v.controlled===undefined){if(v.moving){clock=0;p=0}else if(kind==='iron'&&v.index===1)p=1;}lastIndex=v.index;lastControl=v.controlled
    if(manualValue!==null){p=manualValue;active=true}
    else if(v.controlled!==undefined){const t=v.controlled?1:0;if(v.moving){p+=(t-p)*(1-Math.exp(-dt*1.65));clock+=dt;active=true}else if(changed){p=t;active=true}}
    else if(v.moving){clock+=dt;const t=clock%11.2;p=t<1.6?0:t<6.9?smooth((t-1.6)/5.3):t<10.1?1:1-smooth((t-10.1)/1.1);active=true}
    if(indexChanged&&!v.moving)active=true;if(active){const resultLabel=p<.06?'before':p>.94?'after':'process';if(resultLabel!==lastLabel){lastLabel=resultLabel;setShown(resultLabel)}node.style.setProperty('--care-p',p.toFixed(4));const wideRug=kind==='rug'&&node.clientWidth>850;node.style.setProperty('--care-wipe',(wideRug?25+p*83:-9+p*118).toFixed(2)+'%');node.style.setProperty('--tool-x',(wideRug?32+p*60:10+p*80).toFixed(2)+'%');node.style.setProperty('--tool-y',(43+3.4*Math.sin(p*8)).toFixed(2)+'%');node.style.setProperty('--tool-alpha',kind==='iron'||kind==='rug'?Math.max(0,Math.sin(p*Math.PI)*1.4).toFixed(3):'0');node.style.setProperty('--care-yaw',(Math.sin(clock*.38)*2.1+(kind==='dress'?Math.sin(p*Math.PI)*9:0)).toFixed(2)+'deg');node.style.setProperty('--care-lift',(Math.sin(clock*.65)*2).toFixed(2)+'px');node.dataset.progress=p.toFixed(3);if(manual&&manualValue===null&&Math.abs(Math.round(p*100)-lastSlider)>=3){lastSlider=Math.round(p*100);setValue(lastSlider)}}
   }frame=requestAnimationFrame(render)
  };frame=requestAnimationFrame(render);return()=>{dead=true;cancelAnimationFrame(frame)}
 },[kind,manual])
 const label=shown==='before'?spec.beforeLabel:shown==='after'?spec.afterLabel:spec.label
 return <div ref={root} className={`care-sequence care-sequence--${spec.type} ${manual?'care-sequence--manual':''}`} data-kind={kind} data-care-ready={loaded} data-care-moving={moving} data-care-index={index} data-progress="0" aria-label={`${spec.label}: illustrative Gegenüberstellung`}>
  <div className="care-sequence-glow" aria-hidden="true"/>
  <div className="care-sequence-media" aria-hidden="true"><div className="care-sequence-plane"><img className="care-sequence-before" src={spec.before} alt="" decoding="async"/><img className="care-sequence-after" src={spec.after} alt="" decoding="async"/><div className="care-sequence-light" style={spec.type==='cutout'?{'--care-mask':`url(${spec.after})`}:undefined}/>{spec.tool&&<><img className="care-sequence-tool" src={spec.tool} alt="" draggable="false" decoding="async"/><div className="care-steam">{dots.map((p,i)=><i key={i} style={{'--px':p.x+'%','--py':p.y+'%','--delay':p.delay+'s'}}/>)}</div></>}</div></div>
  {kind==='iron'&&index===1&&<div className="care-folded-result" aria-hidden="true"><img src={foldedResult} alt="" decoding="async"/><span>Gelegt · nach dem Finish</span></div>}
  <div className="care-sequence-label" aria-hidden="true"><span>{manual?'KI-BEISPIELDARSTELLUNG':'PFLEGEILLUSTRATION'}</span><strong>{label}</strong></div>
  <div className="care-sequence-note">{manual?'KI-Beispieldarstellung · Ergebnis abhängig von Stoff und Zustand':'Illustration · Reinigung im Fachbetrieb'}</div>
  {manual&&<div className="care-slider-notches"><button type="button" className="care-slider-choice" aria-pressed={dragging&&value===0} onClick={()=>{setDragging(true);setValue(0)}}>Vorher</button><input aria-label="Vorher-Nachher Vergleich" type="range" min="0" max="100" value={value} onChange={e=>{setDragging(true);setValue(+e.target.value)}} onPointerDown={()=>setDragging(true)}/><button type="button" className="care-slider-choice" aria-pressed={dragging&&value===100} onClick={()=>{setDragging(true);setValue(100)}}>Nachher</button><button type="button" className="care-slider-play" onClick={()=>{setDragging(false)}}>{dragging?'Auto':'Auto an'}</button></div>}
 </div>
}
