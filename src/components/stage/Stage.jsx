import { Children, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pause, Play } from 'lucide-react'
import { useMotion, setMotion, preferLightVideo } from '../../lib/prefs'
import './filmstudio.css'
import './cinema-stage.css'

const descriptions={
 home:['Anzug · Materialpflege','Fleckenpflege · Textilbehandlung','Brautkleid · behutsame Pflege'],
 leistungen:['Garderobe','Wäsche & Textilien','Brautkleider','Woll- & Orientteppiche','Materialprüfung','Feine Stoffdetails'],
 preise:['Popeline','Köper','Satin','Frottier','Ripstop','Leinen'],
 brautkleid:['Pflegefilm'],
 hemden:['Auf Bügel','Gelegt'],
 firmen:['Wäschepflege'],
 teppich:['Teppichpflege'],
 schaden:['Materialprüfung'],
 kontakt:['Materialprüfung vor der Pflege']
}
const photos={
 shirt:'/images/hemdenservice.webp',suit:'/images/leistungen.webp',dress:'/images/brautkleid.webp',iron:'/images/handgebuegelt.webp',
 folded:'/images/hemdenservice.webp',outdoor:'/images/impraegnierung.webp',linen:'/images/firmenkunden.webp',rug:'/images/nova-rug-v3.webp',damage:'/images/leistungen.webp',macro:'/images/premium-finish.webp',spot:'/images/hemdenservice.webp',frottier:'/images/firmenkunden.webp'
}
function pick(scene,state){
 switch(scene){
 case 'home':return state?.focus||0
 case 'leistungen':return state?.focus||0
 case 'preise':return state?.swatch||0
 case 'hemden':return state?.variant==='gelegt'?1:0
 default:return 0
 }
}
export default function Stage({scene,state,className='',control='bottom-4 right-4',controlLayer,eager=false,children}){
 const root=useRef(null),video=useRef(null),dip=useRef(null),moving=useMotion(),[visible,setVisible]=useState(false),[ready,setReady]=useState(false),[manual,setManual]=useState(null),[progress,setProgress]=useState(0),[requested,setRequested]=useState(false),[playing,setPlaying]=useState(false),[lite,setLite]=useState(false)
 const index=pick(scene,state)
 const film=({
  home:['canva-ai-suit','canva-ai-spot','canva-ai-bridal'][index%3],
  brautkleid:'canva-ai-bridal',hemden:['canva-ai-iron','canva-ai-folded'][index],
  teppich:'canva-ai-rug',firmen:'canva-ai-business',
  leistungen:['canva-ai-suit','canva-ai-business','canva-ai-bridal','canva-ai-rug','canva-ai-damage','canva-ai-spot'][index%6],
  preise:['canva-ai-folded','canva-ai-suit','canva-ai-bridal','canva-ai-business','canva-ai-spot','canva-ai-business'][index%6],
  schaden:'canva-ai-damage',kontakt:'canva-ai-folded'
 })[scene]||'canva-ai-suit'
 const ai=true,stock=true
 const [failed,setFailed]=useState(false),[once,setOnce]=useState(false)
 // A short dip at the native loop boundary masks the discontinuity without
 // reversing a treatment, interpolating frames, or touching the content.
 useEffect(()=>{
  const v=video.current,layer=dip.current
  if(!v||!layer||!ai||!ready||!playing||!moving||manual!==null){if(layer)layer.style.opacity='0';return}
  let handle=0;let active=true
  const render=()=>{if(!active)return;const d=v.duration,t=v.currentTime;const edge=Number.isFinite(d)&&d>1?Math.max(0,Math.min(1,Math.min(t,d-t)/.26)):1;const smooth=edge*edge*(3-2*edge);layer.style.opacity=String(layer.complete&&layer.naturalWidth>0?1-smooth:0);if(film==='canva-ai-rug'&&Number.isFinite(d)&&d>0)root.current?.style.setProperty('--rug-focus',String(90-77*Math.max(0,Math.min(1,t/d)))+'%');if(v.requestVideoFrameCallback)handle=v.requestVideoFrameCallback(render)}
  render();if(!v.requestVideoFrameCallback)v.addEventListener('timeupdate',render)
  return()=>{active=false;if(v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(handle);v.removeEventListener('timeupdate',render);layer.style.opacity='0'}
 },[ai,film,ready,playing,moving,manual])

 const saving=typeof navigator!=='undefined'&&!!navigator.connection?.saveData
 useEffect(()=>{setLite(preferLightVideo())},[])
 const videoFile=film+(ai&&lite?'-lite':'')
 useEffect(()=>{const n=root.current;if(!n)return;const ob=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:'120px',threshold:.01});ob.observe(n);return()=>ob.disconnect()},[])
 useEffect(()=>{if(visible&&!saving)setRequested(true)},[visible,saving])
 useEffect(()=>{setReady(false);setFailed(false);setManual(null);setOnce(false);setProgress(0);setPlaying(false)},[film])
 useEffect(()=>{
  const v=video.current;if(!v)return
  if(!moving||!visible||manual!==null||document.hidden){v.pause();return}
  v.play().catch(()=>{})
 },[moving,visible,ready,manual,film])
 useEffect(()=>{
  const visibility=()=>{const v=video.current;if(!v)return;if(document.hidden)v.pause();else if(moving&&visible&&manual===null)v.play().catch(()=>{})}
  document.addEventListener('visibilitychange',visibility);return()=>document.removeEventListener('visibilitychange',visibility)
 },[moving,visible,manual])
 const toggle=<div className={`cinema-stage-controls pointer-events-auto absolute z-20 ${control}`}><button type="button" className="cinema-stage-pause" onClick={()=>{if(!playing||!moving||manual!==null){setManual(null);setMotion(true);video.current?.play().catch(()=>setPlaying(false))}else {setMotion(false);video.current?.pause()}}} aria-label={playing&&moving&&manual===null?'Bewegung anhalten':'Bewegung starten'}>{playing&&moving&&manual===null?<Pause size={15} aria-hidden="true"/>:<Play size={15} aria-hidden="true"/>}<span>{playing&&moving&&manual===null?'Bewegung anhalten':'Bewegung starten'}</span></button></div>
 const asset=photos[film]||photos.shirt
 const mediaMoving=ready&&playing&&moving&&manual===null
 const restart=()=>{setRequested(true);setFailed(false);setManual(null);setMotion(true)}
 const poster='/filmstudio/posters/'+film+'.jpg'
 const stockCaption=film==='canva-ai-suit'?'Bürstenpflege':film==='canva-ai-rug'?'Teppichpflege im Detail':film==='canva-ai-bridal'?'Behutsame Pflege feiner Spitze':film==='canva-ai-business'?'Sorgfalt beim Wäschefinish':film==='canva-ai-damage'?'Textilien sorgfältig begutachten':film==='canva-ai-folded'?'Gelegte Hemden':film==='canva-ai-spot'?'Fleckenpflege im Detail':film==='canva-spot'?(progress<.56?'Gezielte Fleckenbehandlung':'Materialprüfung am Anzug'):film==='canva-rug'?(progress<.435?'Teppichwäsche im Detail':progress<.69?'Faser und Wasser':'Materialprüfung am Orientteppich'):film==='canva-bridal'?(progress<.46?'Feine Spitze und Stickerei':'Stofffall und Silhouette'):film==='canva-business'?(progress<.56?'Gelegte Wäsche':'Professionelle Wäschepflege'):ai?(progress<.8?'Bügelfinish im Detail':'Textilpflege im Detail'):(progress<.58?'Sorgfalt beim Bügelfinish':'Gepflegte Textilien')
 return <div ref={root} className={`stage filmstudio on-stage ${className}`} data-scene={scene} data-status={ready?'ready':'fallback'} data-ready={ready} data-moving={mediaMoving} data-shot={index} data-film={ready?'illustrative-ai-film':'fallback'} data-stock={stock} data-ai={ai} data-quality={ai&&lite?'light':'full'}>
 <div className="filmstudio-fallback" aria-hidden="true"><img src={poster} onError={e=>{if(e.currentTarget.getAttribute('src')!==asset)e.currentTarget.src=asset}} alt="" decoding="async" loading={eager?'eager':'lazy'} fetchpriority={eager?'high':'low'}/></div>
 {requested&&!failed&&<video key={film} ref={video} className="filmstudio-video" src={'/filmstudio/video/'+videoFile+'.mp4'} poster={poster} muted playsInline preload="metadata" aria-hidden="true" loop={!once} onEnded={()=>{if(once)setManual(.99)}} onCanPlay={()=>setReady(true)} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onWaiting={()=>setPlaying(false)} onStalled={()=>setPlaying(false)} onEndedCapture={()=>setPlaying(false)} onError={()=>{setFailed(true);setReady(false);setPlaying(false)}} onTimeUpdate={e=>{const v=e.currentTarget;if(v.duration)setProgress(v.currentTime/v.duration)}}/>}
 {requested&&ai&&film!=='canva-ai-folded'&&<img ref={dip} className="filmstudio-video filmstudio-loop-dip" src={'/filmstudio/loop/'+film+'.jpg'} alt="" aria-hidden="true" loading="lazy" decoding="async" fetchpriority="low" style={{opacity:0}}/>}<div className="filmstudio-grade" aria-hidden="true"/>
 <div className="filmstudio-top"><span className="filmstudio-mark"><i/>  {scene==='schaden'?'MATERIALPRÜFUNG':scene==='kontakt'?'TEXTILIEN IM DETAIL':film==='frottier'||film==='linen'||film==='canva-bridal'?'MATERIALDETAIL':mediaMoving?'PFLEGE IN BEWEGUNG':'DETAILANSICHT'}</span><span className="filmstudio-num">0{index+1} / 0{descriptions[scene]?.length||1}</span></div>
 <div className="filmstudio-caption" aria-hidden="true"><span>KI-FILM – KEINE BETRIEBSAUFNAHME</span><strong>{stockCaption}</strong></div>
 <span className="sr-only">Illustrative KI-Filmsequenz, keine Aufnahme unseres Fachbetriebs und kein Vorher-Nachher-Nachweis.</span>
 <div className="filmstudio-playline" aria-hidden="true"><i style={{transform:'scaleX('+progress+')'}}/></div>
 {((saving&&!requested)||failed)&&<button type="button" className="filmstudio-opt-in" onClick={restart}>{failed?'Film erneut laden':'Film ansehen'}</button>}
 {Children.toArray(children).filter(c=>!(c?.type==='div'&&c.props?.['aria-hidden']==='true'))}
 {ready&&(controlLayer===undefined?toggle:controlLayer&&createPortal(toggle,controlLayer))}
 </div>
}
