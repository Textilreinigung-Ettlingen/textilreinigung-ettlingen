import { Group } from 'three'
import { relief,setup } from '../editorial-v4.js'
import { damp } from '../engine.js'
export default {exposure:1.12,environment:{warm:.7,cool:.5,top:.8},async create(kit){
  setup(kit,{particles:false,center:1.05})
  const a=await relief('stain-soot',kit,{height:1.18,maxWidth:1.65,depth:.19}),b=await relief('stain-water',kit,{height:1.18,maxWidth:1.65,depth:.19})
  const group=new Group(); group.add(a,b);kit.scene.add(group);await kit.step(1)
  let spacing=.95
  return {frame(dt,time,{state,pointer,aspect,calm}){
    const both=state.sample!=='russ'&&state.sample!=='wasser', focus=state.sample==='wasser'?b:a
    spacing=damp(spacing,both?.90:0,4,dt)
    a.visible=both||focus===a;b.visible=both||focus===b
    a.position.set(-spacing,a.userData.height/2+.12,0);b.position.set(spacing,b.userData.height/2+.12,0)
    const fit=Math.max(1.7,(both?3.5:2)/Math.max(.55,aspect))
    const d=fit/(2*Math.tan(36*Math.PI/360))
    kit.camera.fov=36;kit.camera.position.set(pointer.x*.10, .95,d);kit.camera.lookAt(0,.78,0);kit.camera.updateProjectionMatrix()
    group.rotation.y=Math.sin(time*.24)*.085+(calm?0:pointer.x*.03)
  }}
}}
