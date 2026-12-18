import * as T from 'three'
import {ceramic} from './ceramic.js'
import {water} from './water.js'
import {advance,createBall} from './ball.js'
import {rubber,splashes} from './effects.js'

import {architecture} from './architecture.js'
function daylight(scene){
  scene.fog=new T.FogExp2(0xffecd1,.012)
  const sky=new T.Mesh(new T.SphereGeometry(85,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
    float hash(vec2 p){return fract(sin(dot(p,vec2(14.37,68.94)))*4375.3);}
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(dir);
      vec2 q=vec2(atan(d.x,-d.z)*5.,d.y*9.)+vec2(4.88,.81);
      float v=0.,w=.57;
      for(int i=0;i<6;i++){v+=noise(q)*w;q=q*2.05+4.;w*=.52;}
      vec3 c=mix(vec3(.51,.81,1.31),vec3(.045,.35,.93),smoothstep(-.14,.36,d.y));
      float opening=smoothstep(.93,.996,-d.z);
      v-=opening*.36*smoothstep(.037,.102,d.y);
      c=mix(c,vec3(.083,.47,.96),opening*.84);
      gl_FragColor=vec4(mix(c,mix(vec3(.68,.74,.87),vec3(2.4,2.1,1.85),smoothstep(.48,.74,v)),smoothstep(.53,.69,v)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }))
  const glass=new T.MeshPhysicalMaterial({color:0xd5eff9,roughness:.15,transparent:true,opacity:.072,depthWrite:false,side:T.DoubleSide})
  glass.forceSinglePass=true
  const pane=new T.BoxGeometry(4.1,.019,32)
  for(const sign of [-1,1]){
    const panel=new T.Mesh(pane,glass)
    panel.rotation.z=-.245*sign
    panel.position.set(2*sign,7.01,0)
    scene.add(panel)
  }
  scene.add(sky,new T.HemisphereLight(0xffeada,0xb7d6cf,.91))
  const sun=new T.DirectionalLight(0xffd5a0,6.6)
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



