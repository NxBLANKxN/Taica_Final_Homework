import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {Refractor} from 'three/addons/objects/Refractor.js'
import fragmentShader from './water.frag?raw'

export function water(time){
  const geo=new T.PlaneGeometry(19,28)
  const options={textureWidth:768,textureHeight:512}
  const mirror=new Reflector(geo,options),bottom=new Refractor(geo,options)
  const targets=[mirror,bottom]
  const surface=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{time,center:{value:new T.Vector2()},rings:{value:Array.from({length:10},()=>new T.Vector4(0,0,5,0))},reflection:{value:mirror.getRenderTarget().texture},floorMap:{value:bottom.getRenderTarget().texture}},
    vertexShader:`varying vec3 pos;
      varying vec4 clip;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=clip=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,fragmentShader
  }))
  surface.renderOrder=-1
  surface.rotation.x=-Math.PI/2
  surface.position.y=.23
  surface.onBeforeRender=(renderer,scene,camera)=>{
    surface.visible=false
    for(const target of targets){
      target.matrixWorld.copy(surface.matrixWorld)
      target.onBeforeRender(renderer,scene,camera)
    }
    surface.visible=true
  }
  surface.quality=w=>targets.forEach(t=>{
    const rt=t.getRenderTarget()
    rt.samples=w>=1280?4:0
    rt.setSize(w,Math.round(w*.625))
  })
  surface.release=()=>targets.forEach(t=>t.dispose())
  return surface
}

