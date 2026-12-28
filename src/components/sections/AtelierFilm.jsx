import { useEffect, useRef, useState } from 'react'
import { Pause, Play, ChevronLeft, ChevronRight } from 'lucide-react'
import { useMotion, setMotion } from '../../lib/prefs'
import shirt from '../../assets/v6/shirt.webp'
import suit from '../../assets/v6/suit.webp'
import human from '../../assets/v6/human.webp'
import detail from '../../assets/v6/detail.webp'

const chapters = [
  { title: 'Das Herz der Pflege', subtitle: 'Baumwolle. Klarheit. Frische.', src: shirt, focus: .71 },
  { title: 'Die richtige Form', subtitle: 'Wolle und feine Gewebe.', src: suit, focus: .72 },
  { title: 'Für besondere Momente', subtitle: 'Textilien, die Sie begleiten.', src: human, focus: .73 },
  { title: 'Jedes Detail zählt', subtitle: 'Fasern, Nähte und feinste Strukturen.', src: detail, focus: .75 },
]
const PERIOD = 5800
const TRANSITION = 1550
const ease = t => t*t*(3-2*t)
const vs = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUV;
void main(){vUV=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}`
const fs = `#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uA; uniform sampler2D uB;
uniform float uAspect,uMix,uAge,uOldAge,uClock,uFocusA,uFocusB,uMobile,uDepth,uZoomA,uZoomB,uYA,uYB,uEdge,uFitA,uFitB;
uniform vec2 uPointer;
const float photoAR=1672./941.;
vec2 baseUV(vec2 p,float focus,float fit){
  if(fit>.5){if(uAspect>photoAR)p.x=(p.x-.5)*uAspect/photoAR+.5;else p.y=(p.y-.5)*photoAR/uAspect+.5;return p;}
  if(uAspect<photoAR){ float visible=uAspect/photoAR; p.x=p.x*visible+clamp(focus-visible*.5,0.,1.-visible); }
  else { float visible=photoAR/uAspect; p.y=p.y*visible+(1.-visible)*.5; }
  return p;
}
vec4 shot(sampler2D source,vec2 p,float age,float focus,float magnify,float centerY,float fit){
  vec2 q=baseUV(p,focus,fit);
  float phase=1.-exp(-age*.35); float zoom=magnify*(1.+(fit>.5?.012:.105)*phase);
  vec2 center=vec2(focus,centerY);
  q=center+(q-center)/zoom;
  float z=exp(-pow((q.x-focus)*4.7,2.)-pow((q.y-.51)*2.1,2.));
  float detail=exp(-pow((q.x-.82)*3.2,2.));
  // Shallow scene depth: preserved photographic finish, subtle camera travel.
  vec2 dolly=vec2(sin(age*.25)*.023,(cos(age*.29)-1.)*.014);
  q+=(dolly*(.45+.70*z)*uDepth+uPointer*(.003+.012*z))*(fit>.5?.2:1.);
  q.x+=sin(uClock*.68+q.y*2.7)*.0022*z*detail;
  vec3 c=texture(source,clamp(q,vec2(.002),vec2(.998))).rgb;
  float matte=smoothstep(-.012,.025,q.x)*(1.-smoothstep(.985,1.015,q.x));if(fit>.5)matte*=smoothstep(-.012,.025,q.y)*(1.-smoothstep(.985,1.015,q.y));
  c=mix(vec3(.060,.064,.067),c,matte);
  float left=smoothstep(0.,.20,p.x);
  if(uMobile<.5 && uEdge>.5)c=mix(vec3(.062,.066,.070),c,left);
  return vec4(c,1.);
}
void main(){
  vec4 a=shot(uA,vUV,uOldAge,uFocusA,uZoomA,uYA,uFitA);
  vec4 b=shot(uB,vUV,uAge,uFocusB,uZoomB,uYB,uFitB);
  vec3 c=mix(a.rgb,b.rgb,uMix);
  // A low-key moving light, never washes out the fabric's texture.
  float beam=exp(-pow((vUV.x-.70-vUV.y*.10-.08*sin(uClock*.14))*5.2,2.));
  c*=1.+.040*beam*sin(uClock*.39);
  outColor=vec4(c,1.);
}`

export function initFilm(canvas, sources, getState, onReady, shots=chapters, edge=true){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'})
  if(!gl)return ()=>{}
  let alive=true,active=true,raf=0,progr=0,vbo=0,observer
  const shaders=[], textures=[], textureBySource=new Map()
  function compile(kind,source){
    const sh=gl.createShader(kind);shaders.push(sh);gl.shaderSource(sh,source);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh))
    return sh
  }
  try{
    progr=gl.createProgram();gl.attachShader(progr,compile(gl.VERTEX_SHADER,vs));gl.attachShader(progr,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(progr)
    if(!gl.getProgramParameter(progr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(progr))
    gl.useProgram(progr);vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
    const loc=gl.getAttribLocation(progr,'aPos');gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(loc)
    const uniforms={};for(const n of ['uA','uB','uAspect','uMix','uAge','uOldAge','uClock','uFocusA','uFocusB','uMobile','uDepth','uPointer','uZoomA','uZoomB','uYA','uYB','uEdge','uFitA','uFitB'])uniforms[n]=gl.getUniformLocation(progr,n)
    for(let i=0;i<sources.length;i++){const known=textureBySource.get(sources[i]);if(known){textures.push(known);continue}const t=gl.createTexture();textureBySource.set(sources[i],t);textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}
    let start=0,last=0,clock=0,old=0,current=0,age=0,oldAge=0,transition=TRANSITION,px=0,py=0,lastDraw=0,drawCount=0,sampleStart=0,scale=1
    const render=(now)=>{
      if(!alive)return
      const state=getState(),dt=Math.min(50,last?now-last:0);last=now
      if(!active||document.hidden){sampleStart=0;drawCount=0;raf=requestAnimationFrame(render);return}
      if(!start)start=now
      if(state.index!==current){old=current;oldAge=age;current=state.index;age=0;transition=0;lastDraw=0}
      if(state.running){clock+=dt/1000;age+=dt/1000;oldAge+=dt/1000;transition=Math.min(TRANSITION,transition+dt)}
      else if(transition<TRANSITION){transition=TRANSITION}
      if(state.reduced){transition=TRANSITION}
      px+=(state.pointer.x-px)*.045;py+=(state.pointer.y-py)*.045
      const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch){raf=requestAnimationFrame(render);return}
      const dpr=Math.max(.7,Math.min(devicePixelRatio||1,cw<650?1.35:1.55)*scale)
      const w=Math.min(2500,Math.round(cw*dpr)),h=Math.min(1400,Math.round(ch*dpr))
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;lastDraw=0}
      if(!state.running&&lastDraw&&transition===TRANSITION){raf=requestAnimationFrame(render);return}
      if(lastDraw&&now-lastDraw<15){raf=requestAnimationFrame(render);return} lastDraw=now
      gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[old]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[current])
      gl.uniform1i(uniforms.uA,0);gl.uniform1i(uniforms.uB,1);gl.uniform1f(uniforms.uAspect,cw/ch);gl.uniform1f(uniforms.uMix,ease(transition/TRANSITION))
      gl.uniform1f(uniforms.uAge,age);gl.uniform1f(uniforms.uOldAge,oldAge);gl.uniform1f(uniforms.uClock,clock)
      gl.uniform1f(uniforms.uFocusA,shots[old].focus);gl.uniform1f(uniforms.uFocusB,shots[current].focus);gl.uniform1f(uniforms.uMobile,cw<650?1:0);gl.uniform1f(uniforms.uDepth,1);gl.uniform1f(uniforms.uZoomA,shots[old].zoom||1);gl.uniform1f(uniforms.uZoomB,shots[current].zoom||1);gl.uniform1f(uniforms.uYA,shots[old].y||.5);gl.uniform1f(uniforms.uYB,shots[current].y||.5);gl.uniform1f(uniforms.uEdge,edge?1:0);gl.uniform1f(uniforms.uFitA,shots[old].contain?1:0);gl.uniform1f(uniforms.uFitB,shots[current].contain?1:0)
      gl.uniform2f(uniforms.uPointer,px,py)
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
      if(state.running){if(!sampleStart)sampleStart=now;drawCount++;if(now-sampleStart>1800){const fps=drawCount*1000/(now-sampleStart);canvas.dataset.fps=fps.toFixed(1);if(fps<26)scale=Math.max(.65,scale*.86);drawCount=0;sampleStart=now}}else{sampleStart=0;drawCount=0}
      raf=requestAnimationFrame(render)
    }
    const imageCache=new Map();const imgs=sources.map(src=>{if(!imageCache.has(src))imageCache.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src}));return imageCache.get(src)})
    Promise.all(imgs).then(images=>{
      if(!alive)return
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
      const uploaded=new Set();images.forEach((im,i)=>{if(uploaded.has(textures[i]))return;uploaded.add(textures[i]);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)})
      if(gl.getError()!==gl.NO_ERROR)throw new Error('Film textures unavailable')
      render(performance.now());onReady(true)
      if('IntersectionObserver' in window){observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;last=0},{threshold:.01});observer.observe(canvas)}
    }).catch(()=>onReady(false))
  }catch{onReady(false)}
  const lost=e=>{e.preventDefault();alive=false;cancelAnimationFrame(raf);onReady(false)}
  canvas.addEventListener('webglcontextlost',lost)
  return ()=>{alive=false;cancelAnimationFrame(raf);observer?.disconnect();canvas.removeEventListener('webglcontextlost',lost);new Set(textures).forEach(t=>gl.deleteTexture(t));shaders.forEach(s=>gl.deleteShader(s));if(progr)gl.deleteProgram(progr);if(vbo)gl.deleteBuffer(vbo)}
}

export default function AtelierFilm(){
  const moving=useMotion()
  const [chapter,setChapter]=useState(0)
  const [ready,setReady]=useState(false)
  const [visible,setVisible]=useState(true)
  const [stamp,setStamp]=useState(0)
  const stage=useRef(null),canvas=useRef(null)
  const state=useRef({index:0,running:true,pointer:{x:0,y:0},reduced:false})
  state.current.index=chapter;state.current.running=moving&&visible
  useEffect(()=>{
    const node=stage.current;if(!node||!('IntersectionObserver' in window))return undefined
    const io=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.01});io.observe(node);return()=>io.disconnect()
  },[])
  useEffect(()=>{
    const update=()=>{state.current.reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches}
    update()
    // WebGL is an enhancement; normal image-based fallback is always available.
    try{return initFilm(canvas.current,chapters.map(c=>c.src),()=>state.current,setReady)}catch{return undefined}
  },[])
  useEffect(()=>{
    if(!moving||!visible)return undefined
    const timer=setTimeout(()=>{if(!document.hidden)setChapter(c=>(c+1)%chapters.length);setStamp(s=>s+1)},PERIOD)
    return()=>clearTimeout(timer)
  },[moving,visible,chapter,stamp])
  const pick=i=>{setChapter((i+chapters.length)%chapters.length);setStamp(s=>s+1)}
  const move=e=>{const r=stage.current.getBoundingClientRect();state.current.pointer={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1}}
  return (
    <div ref={stage} className="atelier-film" data-ready={ready?'webgl':'fallback'} data-moving={moving} data-chapter={chapter} onPointerMove={move} onPointerLeave={()=>{state.current.pointer={x:0,y:0}}}>
      <div className="atelier-film-pictures" aria-hidden="true">
        {chapters.map((c,i)=><img key={c.src} src={c.src} alt="" draggable="false" decoding="async" fetchpriority={i===0?'high':'low'} data-active={chapter===i} style={{'--focus':c.focus*100+'%'}}/>)}
      </div>
      <canvas ref={canvas} className="atelier-film-canvas" aria-hidden="true"/>
      <div className="atelier-film-vignette" aria-hidden="true"/>
      <div className="atelier-film-details">
        <div className="atelier-film-caption" key={chapter}>
          <div className="atelier-film-kicker"><span>0{chapter+1} / 04</span><i/> MATERIALWELT</div>
          <div className="atelier-film-chapter">{chapters[chapter].title}</div>
          <div className="atelier-film-subtitle">{chapters[chapter].subtitle}</div>
        </div>
        <div className="atelier-film-controls" aria-label="Materialwelt steuern">
          <button type="button" className="atelier-icon" onClick={()=>pick(chapter-1)} aria-label="Vorherige Szene"><ChevronLeft size={17} aria-hidden="true"/></button>
          <div className="atelier-film-dots" aria-label="Szenenauswahl">{chapters.map((c,i)=><button type="button" key={c.src} aria-label={'Szene '+(i+1)+': '+c.title} aria-pressed={i===chapter} onClick={()=>pick(i)}><span key={i===chapter?stamp:0} style={{animationPlayState:moving&&visible?'running':'paused'}}/></button>)}</div>
          <button type="button" className="atelier-icon" onClick={()=>pick(chapter+1)} aria-label="Nächste Szene"><ChevronRight size={17} aria-hidden="true"/></button>
          <button className="atelier-icon atelier-pause" type="button" aria-label={moving?'Bewegung anhalten':'Bewegung fortsetzen'} onClick={()=>setMotion(!moving)}>{moving?<Pause size={15}/>:<Play size={15}/>}</button>
        </div>
      </div>
      <p className="sr-only">Illustrative, künstlerisch gestaltete Materialwelt. Die Reinigung erfolgt im Fachbetrieb.</p>
    </div>
  )
}
