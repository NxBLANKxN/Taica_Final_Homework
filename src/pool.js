import * as T from 'three'
import {drift} from './detail.js'
import {ceramic} from './ceramic.js'
import {water} from './water.js'
import {advance,createBall} from './ball.js'
import {rubber,splashes} from './effects.js'

import {architecture} from './architecture.js'
function daylight(scene){
  scene.fog=new T.FogExp2(0xfff2d8,.014)
  const sky=new T.Mesh(new T.SphereGeometry(85,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
    // A featureless luminous sky also fills the reflected view through the roof.
    void main(){
      vec3 d=normalize(dir);
      float height=smoothstep(-.18,.92,d.y);
      float glow=pow(max(dot(d,normalize(vec3(-.67,1.,.42))),0.),6.);
      vec3 mist=mix(vec3(3.8,3.66,3.40),vec3(2.85,2.83,2.78),height);
      gl_FragColor=vec4(mist+glow*vec3(1.2,.92,.55),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }))
  const glass=new T.MeshPhysicalMaterial({color:0xfff6df,roughness:.15,transparent:true,opacity:.072,depthWrite:false,side:T.DoubleSide})
  glass.forceSinglePass=true
  const pane=new T.BoxGeometry(4.1,.019,32)
  for(const sign of [-1,1]){
    const panel=new T.Mesh(pane,glass)
    panel.rotation.z=-.245*sign
    panel.position.set(2*sign,7.01,0)
    scene.add(panel)
  }
  scene.add(sky,new T.HemisphereLight(0xffdfa7,0xb7d6cf,.91))
  const sun=new T.DirectionalLight(0xffbf65,7.4)
  sun.position.set(-13.4,20,8.4)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-20,right:20,top:21,bottom:-21,near:.2,far:60})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.013
  sun.shadow.bias=-.00015
  scene.add(sun)
  return sun
}

export async function load(){
  const scene=new T.Scene(),time={value:0}
  const {material,textures}=await ceramic(time)
  architecture(scene,material)
  const sun=daylight(scene)
  let seed=177
  drift(scene,()=> (seed=seed*16807%2147483647)/2147483647,time,0)
  const surface=water(time)
  const orb=rubber()
  orb.receiveShadow=true
  scene.add(surface,orb)
  const fx=splashes(scene,surface)
  let b=createBall(),wake=0
  return {
    scene,sun,splash:fx.splash,
    enter(){
      b=createBall()
      orb.rotation.set(0,0,.32)
      fx.reset()
      wake=0
    },
    update(dt,p,prev,reduced){
      time.value+=dt*(reduced?.18:1)
      const hit=advance(b,p,prev,dt,time.value)
      orb.position.set(b.x,b.y,b.z)
      orb.rotation.x+=b.spinX*dt
      orb.rotation.z+=b.spinZ*dt
      surface.material.uniforms.center.value.set(b.x,b.z)
      wake-=dt
      if(hit)fx.splash(b.x,b.z,Math.min(1.4,.62+hit*.18))
      if(wake<=0&&Math.hypot(b.vx,b.vz)>.25){
        fx.ripple(b.x,b.z,.55)
        wake=.19
      }
      fx.update(dt,reduced)
      return hit?b:null
    },
    quality(level){
      surface.quality([320,576,1280][level])
      sun.shadow.intensity=[.75,.94,1][level]
    },
    leave(){scene.visible=false},
    dispose(){
      surface.release()
      textures.forEach(t=>t.dispose())
      sun.shadow.dispose()
      scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.dispose()})
    }
  }
}



