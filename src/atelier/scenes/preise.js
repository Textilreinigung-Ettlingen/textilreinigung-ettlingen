import { Group, Mesh, MeshPhysicalMaterial, PlaneGeometry, DoubleSide, TorusGeometry } from 'three'
import { pictureTexture,setup } from '../editorial-v4.js'
import { weave } from '../textures.js'
import { brass } from '../studio.js'
import { damp } from '../engine.js'
const fabricKinds=['poplin','twill','satin','terry','ripstop','linen']
export default {exposure:1.05,environment:{warm:.8,cool:.48,top:1},async create(kit){
  setup(kit,{particles:false,floor:false,center:0})
  const cards=[]
  for(let i=0;i<6;i++){
    const tex=await pictureTexture('fabric-'+i,kit),maps=weave(fabricKinds[i],{size:512,repeat:[3,4],anisotropy:kit.anisotropy})
    const geo=new PlaneGeometry(.86,1.30,Math.round(92*kit.tier.res),Math.round(124*kit.tier.res))
    const p=geo.attributes.position,uv=geo.attributes.uv
    for(let j=0;j<p.count;j++){
      const u=uv.getX(j),v=uv.getY(j)
      p.setZ(j,.06*Math.sin(u*Math.PI)+.035*Math.sin(u*11+v*5+i)*Math.pow(1-v,1.7)+.09*(1-v)**3)
    }
    geo.computeVertexNormals()
    const mat=new MeshPhysicalMaterial({map:tex,color:'#fff8e9',emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.12,normalMap:maps.normalMap,roughnessMap:maps.roughnessMap,roughness:i===2?.35:.85,sheen:i===2?.60:.18,sheenRoughness:.64,side:DoubleSide,envMapIntensity:.47})
    const mesh=new Mesh(geo,mat);mesh.position.y=-.58;mesh.castShadow=true;mesh.receiveShadow=true
    const group=new Group();group.add(mesh);kit.scene.add(group);cards.push(group)
    if(!await kit.step(.10+.85*(i+1)/6))return null
  }
  const ring=new Mesh(new TorusGeometry(.070,.015,24,80),brass({color:'#e4b675',roughness:.35}));ring.position.set(0,.04,.22);kit.scene.add(ring)
  const fan=[0,.36,-.36,.70,-.70,1.03],a=cards.map((_,i)=>fan[i]),z=cards.map((_,i)=>-i*.08)
  return {frame(dt,time,{state,pointer,aspect}){
    const select=state.swatch??0
    const fit=Math.max(1.65,2.1/Math.max(.5,aspect)),dist=fit/(2*Math.tan(36*Math.PI/360))
    kit.camera.fov=36;kit.camera.position.set(pointer.x*.10,-.5,dist);kit.camera.lookAt(0,-.55,0);kit.camera.updateProjectionMatrix()
    cards.forEach((g,i)=>{const rank=(i-select+6)%6;a[i]=damp(a[i],fan[rank],3.7,dt);z[i]=damp(z[i],-.08*rank,5,dt);g.rotation.z=a[i]+Math.sin(time*.3+i)*.008;g.rotation.y=.05*Math.sin(time*.2+i*.4);g.position.z=z[i]})
  }}
}}
