import { Group, Mesh, MeshPhysicalMaterial, PlaneGeometry, DoubleSide } from 'three'
import { pictureTexture,setup } from '../editorial-v4.js'
import { weave } from '../textures.js'
import { damp } from '../engine.js'
const length=3.0,width=1.94
export default {
  exposure:1.04,environment:{warm:.8,cool:.45,top:1},
  async create(kit){
    setup(kit,{particles:false,center:.55})
    const t=await pictureTexture('rug-flat',kit)
    const detail=weave('twill',{size:512,repeat:[12,8],anisotropy:kit.anisotropy})
    const mat=new MeshPhysicalMaterial({map:t,color:'#fff5e3',emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.13,normalMap:detail.normalMap,roughnessMap:detail.roughnessMap,roughness:.91,metalness:0,sheen:.35,sheenRoughness:.9,side:DoubleSide,alphaTest:.52,envMapIntensity:.35})
    const geo=new PlaneGeometry(length,width,Math.round(148*kit.tier.res),Math.round(48*kit.tier.res))
    const pos=geo.attributes.position,uv=geo.attributes.uv
    const rug=new Mesh(geo,mat);rug.castShadow=true;rug.receiveShadow=true
    const group=new Group();group.add(rug);kit.scene.add(group)
    let open=.42,last=-1
    await kit.step(1)
    return {frame(dt,time,{state,progress,pointer,aspect}){
      open=damp(open,state.open??Math.max(.40,progress),2.3,dt)
      if(Math.abs(last-open)>.0005){
        const flat=.60+open*(length-.60), radius=.175+.075*(1-open)
        for(let i=0;i<pos.count;i++){
          const s=uv.getX(i)*length,z=(uv.getY(i)-.5)*width
          let x=s-length/2,y=.025
          if(s>flat){const a=(s-flat)/radius; const r=Math.max(.08,radius-a*.007);x=flat-length/2+r*Math.sin(a);y=.025+radius-r*Math.cos(a)}
          pos.setXYZ(i,x,y+Math.sin(z*12+s*5)*.003,z)
        }
        geo.computeVertexNormals();pos.needsUpdate=true;last=open
      }
      group.rotation.y=.28+Math.sin(time*.18)*.045+pointer.x*.025
      const angle=.63+open*.23,dist=Math.max(4.5, (3.4/Math.max(.52,aspect))/(2*Math.tan(36*Math.PI/360)))
      const targetX=-.45*(1-open)
      kit.camera.fov=36;kit.camera.position.set(targetX+.13+pointer.x*.11,Math.sin(angle)*dist,Math.cos(angle)*dist);kit.camera.lookAt(targetX,.10,0);kit.camera.updateProjectionMatrix()
    }}
  }
}
