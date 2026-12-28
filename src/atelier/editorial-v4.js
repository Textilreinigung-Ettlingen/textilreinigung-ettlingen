import { Group, Mesh, MeshPhysicalMaterial, MeshBasicMaterial, PlaneGeometry, TextureLoader, SRGBColorSpace, LinearMipmapLinearFilter, DoubleSide, Color } from 'three'
import { backdrop, fog, lights } from './studio.js'
import { damp } from './engine.js'
const sources = import.meta.glob(['../assets/v4/*.webp','!../assets/v4/fabric-atlas.webp'],{eager:true,query:'?url',import:'default'})
export const artwork = name => sources['../assets/v4/'+name+'.webp']
export async function pictureTexture(name,kit) {
  const t=await new TextureLoader().loadAsync(artwork(name))
  t.colorSpace=SRGBColorSpace; t.anisotropy=kit.anisotropy; t.minFilter=LinearMipmapLinearFilter
  return t
}
// Original commission-style illustrations become shallow sculpted reliefs, not 360-degree scans.
// The alpha distance field rounds silhouettes; individual geometry, shading, shadows and
// spatial movement use WebGL. Keeping camera movement limited preserves textile accuracy.
export async function relief(name,kit,{height=2.2,maxWidth=3.0,depth=.22}={}) {
  const tex=await pictureTexture(name,kit), img=tex.image
  const w=Math.min(180, Math.round(180*img.width/img.height)),h=180
  const c=document.createElement('canvas');c.width=w;c.height=h
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h)
  const data=ctx.getImageData(0,0,w,h).data, distances=new Float32Array(w*h)
  for(let i=0;i<distances.length;i++) distances[i]=data[i*4+3]>128?1000:0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;distances[i]=Math.min(distances[i],x?distances[i-1]+1:0,y?distances[i-w]+1:0,x&&y?distances[i-w-1]+1.414:0)
  }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){
    const i=y*w+x;distances[i]=Math.min(distances[i],x<w-1?distances[i+1]+1:0,y<h-1?distances[i+w]+1:0,x<w-1&&y<h-1?distances[i+w+1]+1.414:0)
  }
  let width=height*img.width/img.height
  if(width>maxWidth){height*=maxWidth/width;width=maxWidth}
  const seg=Math.round(210*kit.tier.res), geo=new PlaneGeometry(width,height,Math.max(32,Math.round(seg*width/height)),seg)
  const pos=geo.attributes.position,uv=geo.attributes.uv
  for(let i=0;i<pos.count;i++){
    const u=uv.getX(i),v=uv.getY(i),fx=u*(w-1),fy=(1-v)*(h-1),x=Math.floor(fx),y=Math.floor(fy),nx=Math.min(w-1,x+1),ny=Math.min(h-1,y+1),rx=fx-x,ry=fy-y
    const d=(distances[y*w+x]*(1-rx)+distances[y*w+nx]*rx)*(1-ry)+(distances[ny*w+x]*(1-rx)+distances[ny*w+nx]*rx)*ry
    const rounded=Math.sin(Math.min(d/(w*.16),1)*Math.PI*.5)
    pos.setZ(i,depth*rounded)

  }
  geo.computeVertexNormals()
  // Light is baked into the commissioned art. A principally unlit front keeps its tonal detail;
  // the low-intensity PBR shading adds real grazing relief without double-lighting fabric.
  const mat=new MeshPhysicalMaterial({color:new Color('#fdfbf4'),map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.84,roughness:.82,metalness:0,envMapIntensity:.12,side:DoubleSide,alphaTest:.6,transparent:false,clearcoat:0,sheen:.12,sheenRoughness:.85})
  const front=new Mesh(geo,mat);front.castShadow=true;front.receiveShadow=false
  const backGeo=geo.clone(), bp=backGeo.attributes.position
  for(let i=0;i<bp.count;i++)bp.setZ(i,-bp.getZ(i)*.45)
  backGeo.computeVertexNormals()
  const back=new Mesh(backGeo,new MeshBasicMaterial({map:tex,color:'#a9a49a',side:DoubleSide,alphaTest:.6}));back.position.z=-.014;back.castShadow=true
  const g=new Group();g.add(front,back);g.userData={width,height,name}
  return g
}
export function setup(kit,{floor=true,particles=true,center=1.1}={}){
  fog(kit.scene,.035)
  backdrop(kit.scene,{position:[0,center,-3.3],scale:[10,7],color:'#3b4142',center:[.53,.61],falloff:1.55,foot:[.28,.6]})
  lights(kit.scene,{key:[-2.8,4,3.8],target:[0,center,0],intensity:7,angle:.65,shadow:kit.tier.shadow,rim:.78})
  if(floor)kit.floor({size:12,color:'#181b1c',strength:.18,blur:4,roughness:.85})
  if(particles)kit.dust({count:100,box:[4.0,2.4,1.3],center:[0,center,.1],size:2.1,opacity:.10})
}
export function displayScene({names,select=()=>0,detail=false,chapter=false,wide=false,particles=true}){
  return {
    exposure:1.38,environment:{warm:.85,cool:.45,top:.88},
    async create(kit){
      const {scene,camera}=kit;setup(kit,{particles})
      const actors=[]
      for(let i=0;i<names.length;i++){
        const name=names[i], g=await relief(name,kit,{height:/suit|bridal|hanging|bag/.test(name)?2.4:1.7,maxWidth:3.0,depth:/business|folded|stain/.test(name)?.31:.25})
        g.position.set(0,g.userData.height*.5+.08,0);scene.add(g);actors.push(g)
        if(!await kit.step(.14+.82*(i+1)/names.length))return null
      }
      let selected=-1, zoom=1, center=1.15
      return {frame(dt,time,{state,pointer,aspect,portrait,calm,progress}){
        const idx=Math.max(0,Math.min(actors.length-1,select(state)))
        const focus=actors[idx], W=focus.userData.width,H=focus.userData.height
        // Fast, continuous spring-like transition. Never position two opaque objects in a text box.
        if(selected!==idx){actors.forEach((g,i)=>{g.visible=i===idx});selected=idx}
        const ch=chapter?state.chapter||0:0
        const baseCenter=H*.5+.08, targetCenter=chapter?(ch===.5?H*.77:ch===1?H*.28:baseCenter):detail?H*.64:baseCenter
        center=damp(center,targetCenter,4.0,dt)
        const fit=Math.max(H,W/Math.max(.5,aspect))*1.04
        const targetZoom=chapter&&ch!==0?.68:detail?.73:1
        zoom=damp(zoom,targetZoom,3.7,dt)
        const fov=portrait?36:36;camera.fov=fov
        const d=fit/(2*Math.tan(fov*Math.PI/360))*zoom+(portrait?.12:.08)
        const orbit=Math.sin(time*.23)*.10+pointer.x*(calm?.018:.075)
        camera.position.set(orbit,center+.04+pointer.y*.035,d)
        camera.lookAt(0,center,0);camera.updateProjectionMatrix()
        focus.rotation.y=Math.sin(time*.31)*.10+pointer.x*(calm?.018:.08)
        focus.rotation.x=Math.sin(time*.19)*.012
        focus.position.y=H*.5+.08+Math.sin(time*.47)*.012
        if(wide)focus.position.x=Math.sin(time*.2)*.025
        // Slight camera approach during scroll; no overlap with UI controls.
        camera.position.z-=Math.min(.07,progress*.07)
      }}
    }
  }
}
