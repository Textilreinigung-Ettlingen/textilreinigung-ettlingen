import {useEffect,useRef,useState} from 'react'
import {useMotion,preferLightVideo} from '../../lib/prefs'
const type={folded:'canva-ai-folded',iron:'canva-ai-iron','bridal-detail':'canva-ai-bridal',suit:'canva-ai-suit',macro:'canva-ai-spot',linen:'canva-ai-business',rug:'canva-ai-rug'}
export default function MiniCare({kind}){
 const ref=useRef(null),vid=useRef(null),[seen,setSeen]=useState(false),[visible,setVisible]=useState(false),[ready,setReady]=useState(false),[lite,setLite]=useState(false),moving=useMotion()
 const film=type[kind]||'canva-ai-spot'
 useEffect(()=>{setLite(preferLightVideo())},[])
 const videoFile=film+(lite&&film.startsWith('canva-ai-')?'-lite':'')
 useEffect(()=>{const n=ref.current;if(!n)return;const o=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!navigator.connection?.saveData)setSeen(true);setVisible(e.isIntersecting)},{threshold:.40});o.observe(n);return()=>o.disconnect()},[])
 useEffect(()=>{const sync=()=>{const v=vid.current;if(!v)return;if(visible&&moving&&!document.hidden)v.play().catch(()=>{});else v.pause()};sync();document.addEventListener('visibilitychange',sync);return()=>document.removeEventListener('visibilitychange',sync)},[visible,moving,ready])
 return <div ref={ref} className="mini-care mini-film" data-ready={ready} data-ai={film.startsWith('canva-ai-')} aria-hidden="true">{seen&&<video ref={vid} src={'/filmstudio/video/'+videoFile+'.mp4'} muted playsInline loop preload="metadata" onCanPlay={()=>setReady(true)} onError={()=>setReady(false)} poster={'/filmstudio/posters/'+film+'.jpg'}/>}</div>
}
