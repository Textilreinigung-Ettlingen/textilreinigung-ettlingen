import { useEffect, useRef, useState } from 'react'
import assembled from '../../assets/v8/assembled.webp'
import body from '../../assets/v8/body.webp'
import left from '../../assets/v8/left.webp'
import right from '../../assets/v8/right.webp'
import cuffLeft from '../../assets/v8/cuffLeft.webp'
import cuffRight from '../../assets/v8/cuffRight.webp'
import suitBody from '../../assets/v8/suit-body.webp'
import suitLeft from '../../assets/v8/suit-left.webp'
import suitRight from '../../assets/v8/suit-right.webp'
import suitCuffLeft from '../../assets/v8/suit-cuffLeft.webp'
import suitCuffRight from '../../assets/v8/suit-cuffRight.webp'
import dressBody from '../../assets/v8/dress-body.webp'
import dressLeft from '../../assets/v8/dress-left.webp'
import dressRight from '../../assets/v8/dress-right.webp'
import swatch0 from '../../assets/v8/swatch-0.webp'
import swatch1 from '../../assets/v8/swatch-1.webp'
import swatch2 from '../../assets/v8/swatch-2.webp'
import swatch3 from '../../assets/v8/swatch-3.webp'
import swatch4 from '../../assets/v8/swatch-4.webp'
import swatch5 from '../../assets/v8/swatch-5.webp'
import damage0 from '../../assets/v8/damage-0.webp'
import damage1 from '../../assets/v8/damage-1.webp'
import linen0 from '../../assets/v8/linen-0.webp'
import linen1 from '../../assets/v8/linen-1.webp'
import linen2 from '../../assets/v8/linen-2.webp'
import linen3 from '../../assets/v8/linen-3.webp'
import './spatial-material.css'
const suitParts=[suitLeft,suitRight,suitBody,suitCuffLeft,suitCuffRight]
const shirtParts=[left,right,body,cuffLeft,cuffRight]
const swatches=[swatch0,swatch1,swatch2,swatch3,swatch4,swatch5]
const linens=[linen0,linen1,linen2,linen3]
export function materialKind(scene,index){
 if(scene==='leistungen')return ['suit','linen','dress',null,'damage','swatches'][index]||null
 if(scene==='preise')return 'swatches'
 if(scene==='brautkleid')return 'dress'
 if(scene==='hemden')return index===0?'shirt':null
 if(scene==='firmen')return 'linen'
 if(scene==='schaden')return 'damage'
 if(scene==='kontakt')return index===0?'suit':null
 return null
}
export default function SpatialMaterial({kind,index,scene,moving,visible,detail}){
 const [loaded,setLoaded]=useState(false);const root=useRef(null),refs=useRef({moving,visible,detail,index}),pointer=useRef({x:0,y:0});refs.current={moving,visible,detail,index}
 useEffect(()=>{
  const node=root.current;if(!node)return;let alive=true;Promise.all([...node.querySelectorAll('img')].map(img=>img.complete&&img.naturalWidth?Promise.resolve():img.decode())).then(()=>{if(alive)setLoaded(true)}).catch(()=>{});return()=>{alive=false}
 },[kind])
 useEffect(()=>{
  const node=root.current;if(!node)return;let raf=0,last=0,clock=0,depth=.2,edit=0,x=0,y=0,dead=false
  function draw(now){if(dead)return;if(last&&now-last<14){raf=requestAnimationFrame(draw);return}const dt=Math.min(.05,last?(now-last)/1000:0);last=now;const v=refs.current
   if(v.visible&&!document.hidden&&v.moving){clock+=dt;const force=kind==='shirt'?(.5-.5*Math.cos(clock*.82)):kind==='suit'?.35+.65*(.5-.5*Math.cos(clock*.82)): .5+.5*Math.sin(clock*.75),f=1-Math.exp(-dt*2.7);depth+=(force-depth)*f;edit+=((v.detail?1:0)-edit)*f;x+=(pointer.current.x-x)*f;y+=(pointer.current.y-y)*f;node.style.setProperty('--depth',depth.toFixed(3));node.style.setProperty('--edit',edit.toFixed(3));node.style.setProperty('--float',(Math.sin(clock*.78)*3).toFixed(2)+'px');node.style.setProperty('--ry',(Math.sin(clock*.4)*3.2+x*4).toFixed(2)+'deg');node.style.setProperty('--rx',(-y*3.5).toFixed(2)+'deg');const t=clock%8;const progress=t<1?0:t<5?((t-1)/4):t<7?1:(8-t);node.style.setProperty('--treatment',(-8+progress*116).toFixed(2)+'%');node.style.setProperty('--treatment-progress',progress.toFixed(3))};raf=requestAnimationFrame(draw)
  }raf=requestAnimationFrame(draw);return()=>{dead=true;cancelAnimationFrame(raf)}
 },[kind])
 const move=e=>{const r=root.current.getBoundingClientRect();pointer.current={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1}}
 let selected=scene==='leistungen'?0:index
 if(kind==='damage'&&scene==='leistungen')selected=0
 const partClasses=['spatial-sleeve-left','spatial-sleeve-right','spatial-body','spatial-cuff-left','spatial-cuff-right']
 return <div ref={root} className="spatial-material" data-kind={kind} data-layer-ready={loaded} data-active-item={selected} data-motion={moving} aria-hidden="true" onPointerMove={move} onPointerLeave={()=>{pointer.current={x:0,y:0}}}>
  <div className="spatial-aura"/><div className="spatial-orbit"/><div className="spatial-floor"/><span className="spatial-coord">{kind==='damage'?'VORPRÜFUNG':kind==='linen'?'TEXTILPFLEGE':'MATERIALPFLEGE'} / {String(selected+1).padStart(2,'0')}</span>
  <div className="spatial-object">{kind==='shirt'&&<img className="spatial-part spatial-complete" src={assembled} alt="" decoding="async"/>}
   {(kind==='suit'||kind==='shirt')&&(kind==='suit'?suitParts:shirtParts).map((src,i)=><img key={i} className={'spatial-part '+partClasses[i]} src={src} alt="" decoding="async" draggable="false"/>)}
   {kind==='dress'&&<><img className="spatial-part spatial-dress" src={dressBody} alt=""/><img className="spatial-part spatial-veil" src={dressLeft} alt=""/><img className="spatial-part spatial-lace" src={dressRight} alt=""/></>}
   {kind==='swatches'&&swatches.map((src,i)=><img key={i} className="spatial-part spatial-swatch" data-selected={i===selected} src={src} alt="" style={{'--col':i%3,'--row':Math.floor(i/3),'--n':i}}/>)}
   {kind==='damage'&&[damage0,damage1].map((src,i)=><img key={i} className="spatial-part spatial-damage" data-selected={selected===0||selected===i+1} src={src} alt="" style={{'--n':i}}/>)}
   {kind==='swatches'&&<div className="spatial-treatment spatial-treatment-swatch" style={{'--col':selected%3,'--row':Math.floor(selected/3),'--treat-mask':`url(${swatches[selected]})`}}/>}
   {kind==='damage'&&<div className="spatial-treatment spatial-treatment-damage" style={{'--n':selected===2?1:0,'--treat-mask':`url(${selected===2?damage1:damage0})`}}/>}
   {kind==='linen'&&<div className="spatial-treatment spatial-treatment-linen" style={{'--col':selected%2,'--row':Math.floor(selected/2),'--treat-mask':`url(${linens[selected]})`}}/>}
   {kind==='linen'&&linens.map((src,i)=><img key={i} className="spatial-part spatial-linen" data-selected={selected===i} src={src} alt="" style={{'--col':i%2,'--row':Math.floor(i/2),'--n':i}}/>)}
   {kind==='swatches'&&<img className="spatial-part spatial-swatch spatial-care-reveal" data-selected="true" src={swatches[selected]} alt="" style={{'--col':selected%3,'--row':Math.floor(selected/3),'--n':selected}}/>}
   {kind==='linen'&&<img className="spatial-part spatial-linen spatial-care-reveal" data-selected="true" src={linens[selected]} alt="" style={{'--col':selected%2,'--row':Math.floor(selected/2),'--n':selected}}/>}
  </div>
 </div>
}
