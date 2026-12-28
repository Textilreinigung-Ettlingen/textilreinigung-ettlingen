
import { Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three'
import { fog, lights } from './studio.js'
import { damp } from './engine.js'
import { relief, pictureTexture } from './editorial-v4.js'

// Two authored spatial layers with real WebGL camera movement. Only the garment
// front is interpreted as a relief; this is intentionally not a full 360-degree scan.
export function charcoalAtelier({ detail=false }={}) {
  return {
    exposure:1.13,environment:{warm:.44,cool:1.05,top:1.05},
    async create(kit){
      const {scene,camera}=kit
      fog(scene,.012)
      lights(scene,{key:[2.8,4,4.0],target:[0,1.3,0],intensity:9,angle:.65,shadow:0,rim:.62})
      const backgroundTexture=await pictureTexture('studio-v5',kit)
      const sceneWall=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:backgroundTexture,color:'#d0d0d0',fog:false,depthWrite:false}))
      sceneWall.position.set(0,1.6,-2.5)
      sceneWall.renderOrder=-10;scene.add(sceneWall)
      if(!await kit.step(.26))return null
      const suit=await relief('suit-v5',kit,{height:2.55,maxWidth:2.4,depth:.12})
      scene.add(suit)
      const H=suit.userData.height,W=suit.userData.width
      suit.position.set(.13,H/2+.05,.06)
      if(!await kit.step(.72))return null
      const dir=new Vector3()
      let view=1,center=H*.65
      return {frame(dt,time,{pointer,aspect,calm,progress}){
        const narrow=aspect<1.10
        const base= Math.max(H*.88,W/Math.max(.5,aspect)*1.13)
        const target=detail?.76:1
        view=damp(view,target,4.3,dt)
        center=damp(center,detail?H*.70:H*.61,4.0,dt)
        const fov=36;camera.fov=fov
        const distance=base*view/(2*Math.tan(fov*Math.PI/360))
        const px=pointer.x*(calm?.015:.085)
        const py=pointer.y*(calm?.01:.045)
        const pan=Math.sin(time*.28)*.10+px
        camera.position.set(pan,center+py,distance)
        camera.lookAt(narrow?0.04:-.08,center,0)
        camera.updateProjectionMatrix()
        camera.getWorldDirection(dir)
        const backDistance=distance+2.55
        const frameH=2*Math.tan(fov*Math.PI/360)*backDistance
        const frameW=frameH*aspect
        const bgAspect=backgroundTexture.image.width/backgroundTexture.image.height
        const planeH=Math.max(frameH*1.04,frameW/bgAspect*1.04)
        sceneWall.scale.set(planeH*bgAspect,planeH,1)
        sceneWall.position.set(-planeH*.12,center+planeH*.07,-2.5)
        suit.position.x=narrow?.02:.08
        suit.position.y=H*.5+.05+Math.sin(time*.43)*.012
        suit.rotation.y=Math.sin(time*.29)*.085+px*.8
        suit.rotation.x=Math.sin(time*.22)*.012
        camera.position.z-=Math.min(.07,progress*.07)
      }}
    }
  }
}
