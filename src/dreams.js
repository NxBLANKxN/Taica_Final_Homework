import {threshold} from './threshold.js'
import {scans} from './scans.js'
import {farmhouse,campus} from './buildings.js'
import {bakeRoom} from './bounce.js'
import {thread} from './thread.js'
import {furnish} from "./interior.js"
import {buildEntrance,buildExit} from './classroom.js'
import {prairie} from './prairie.js'
import {cottage} from './cottage.js'
import {support,skyFloor} from './motion.js'
import {finish,meadow,school,drift} from './detail.js'
import * as T from 'three'
import {ground,walk} from './routes.js'
const {sin,cos,PI,abs,min,max}=Math
// A procedural sky dome, lit cloud banks and a second cloud layer below the steps.
function heavens(scene,id,time){
 const sky=new T.Mesh(new T.SphereGeometry(84,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{time},
  vertexShader:`varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;uniform float time;
  float h(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
  float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(h(a),h(a+vec2(1,0)),b.x),mix(h(a+vec2(0,1)),h(a+1.),b.x),b.y);}
  float fb(vec2 p){float a=.53,v=0.;for(int i=0;i<6;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.;a*=.51;}return v;}
  void main(){
    vec3 d=normalize(dir);
    vec3 sun=normalize(${id===3?'vec3(-.53,.27,-1.)':id===2?'vec3(-1.,.41,-.45)':'vec3(-1.,.55,.44)'});
    float dist=length(d-sun);
    float t=max(d.y,0.);
    vec2 uv=d.xz/(.14+abs(d.y))*1.45+vec2(time*.008,3.);
    float v=fb(uv);
    vec3 horizon=${id===3?'vec3(1.86,1.36,1.18)':id===2?'vec3(3.,1.45,.55)':'vec3(1.48,1.74,1.93)'};
    vec3 high=${id===3?'vec3(.076,.23,.49)':id===2?'vec3(.56,.22,.25)':'vec3(.034,.21,.44)'};
    vec3 c=mix(horizon,high,1.-exp(-t*7.4));
    vec3 clouds=mix(vec3(.38,.45,.58),vec3(3.3,2.7,2.2),smoothstep(.39,.72,v+.13*(v-fb(uv+.078))));
    c=mix(c,clouds,smoothstep(.53,.82,v)*smoothstep(.01,.24,t)*.69);
    c+=vec3(1.,.62,.28)*(.062/(dist+.018)+9.*(1.-smoothstep(.011,.014,dist)));
    if(d.y<0.)c=mix(horizon,mix(vec3(.45,.35,.62),vec3(3.,1.98,1.53),smoothstep(.26,.73,v)),smoothstep(.0,.18,-d.y));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=8;scene.add(sky);return sky
}
export function createDream(id){
 const scene=new T.Scene(),clock={value:0},obstacles=[],cube=new T.BoxGeometry(),mats=new Map()
 let seed=3189,loop=false,door,nearDoor=false
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const sky=heavens(scene,id,clock)
 if(id!==3)drift(scene,rnd,clock,id)
 const clue=thread(scene,id)
 scene.fog=new T.FogExp2([0,0xf7ebdb,0xc9c4c2,0xf6d7cc][id],[0,.018,.016,.024][id])
 const sun=new T.DirectionalLight(id===2?0xffc48a:0xffe0b1,id===2?5.25:4.1)
 sun.position.set(...(id===2?[-22,9,-10]:id===3?[-14,8,-26]:[-16,9,7]))
 sun.castShadow=true
 const span=id===2?18:id===1?20:30
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.2,far:72})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012;sun.shadow.bias=-.00012
 scene.add(sun,new T.HemisphereLight(id===2?0xc4ddff:0xbad9ff,id===1?0xa7976b:0xe6bb9d,id===2?.96:1.58))
 const library=scans()
 const mat=color=>{
  if(typeof color==='object')return color
  if(!mats.has(color)){
   const kind=color===0x905140?5:color===0xb8b1a3?6:id===3&&color===0xffeee4?2:[0x865038,0xb87940,0xbb8358,0xc18b5e,0xb37b50,0xc68d61,0xb48259,0xb88254,0x58321d,0xb87848].includes(color)?3:[0xd9c9ad,0xcdbda6].includes(color)?1:0
   const m=finish(color,kind)
   const use=kind||[white,0xffefd3,0xd8b79c,0x629286].includes(color)
   mats.set(color,use?library.attach(m,kind):m)
   if(use)m.customProgramCacheKey=()=> 'patina'+kind+'scan'
  }
  return mats.get(color)
 }
 function mesh(geometry,color,x,y,z){
  const o=new T.Mesh(geometry,mat(color));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o
 }
 // Batch repeated walls, frames, desks and treads by material.
 const batches=new Map()
 function box(x,y,z,w,h,d,color,angle=0){
  const m=mat(color)
  if(!batches.has(m))batches.set(m,[])
  const a=new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
  batches.get(m).push(a)
 }
 const white=0xfff4df,wood=0x865038,metal=0x48565a
 const glow=new T.MeshBasicMaterial({color:new T.Color(4,3.5,2.7)})
 function gate(x,y,z,side=false){
  for(const s of [-1,1]){
   box(x+(side?0:s*1.15),y+1.72,z+(side?s*1.15:0),side?.32:.2,3.44,side?.2:.32,white)
   box(x+(side?0:s*1.03),y+1.64,z+(side?s*1.03:0),side?.35:.04,3.28,side?.04:.35,0xb08050)
  }
  box(x,y+3.39,z,side?.32:2.5,.23,side?2.5:.32,white)
  scene.add(threshold(x,y+1.64,z,2.09,3.3))
 }
 let grass,house,atDoor=false
 if(id===1){
  const land=new T.PlaneGeometry(140,140,280,280).rotateX(-PI/2),p=land.attributes.position,colors=[]
  const noise=(x,z)=>.5+.23*sin(.62*x+sin(z))+.19*cos(z*.98)+.07*sin(x*4+z*1.3)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   p.setY(i,ground(1,x,z))
   const c=new T.Color(0x44682b).lerp(new T.Color(0xb2bc59),noise(x,z))
   c.lerp(new T.Color(0xb8aa67),max(0,1-abs(x-.68*sin(z*.39)))*.65)
   colors.push(c.r,c.g,c.b)
  }
  land.computeVertexNormals();land.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const turf=finish(0xffffff,4)
  turf.vertexColors=true;turf.roughness=.94
  mesh(land,turf,0,0,0).castShadow=false
  grass=prairie(scene,rnd,clock)
  house=cottage(scene,library)
  meadow(scene,rnd,ground)
  const y=2.6
  // Recessed fascia, clapboard and a pair of short weathered fences.
  for(const side of [-1,1]){
   for(let i=0;i<8;i++){
    const x=(3.85+i*1.51)*side,z=-6.05+i*.18,base=ground(1,x,z)
    box(x,base+.49,z,.11,1.06,.12,0xe5d9c6)
    if(i<7){
     const delta=ground(1,x+1.51*side,z+.18)-base
     for(const level of [.34,.83])box(x+.755*side,base+level+delta*.5,z+.09,1.56,.093,.081,0xffefd7,Math.atan2(delta,1.51)*side)
     obstacles.push([Math.min(x,x+1.51*side)-.14,Math.max(x,x+1.51*side)+.14,z-.20,z+.38,.91])
    }
   }
  }
  farmhouse(scene,box,mesh,y)
  furnish(scene,box,mesh,obstacles,y)
  gate(0,y,-14.94)
 }
 if(id===2){
  const jade=0x629286,plaster=0xffefd3
  // Terrazzo floor and wainscoting
  box(0,-.1,0,4.2,.18,30,metal)
  for(let i=0;i<5;i++)for(let j=0;j<37;j++)
   box(-1.6+i*.8,-.036,-14.4+j*.8,.796,.072,.796,(i+j)%2?0xd9c9ad:0xcdbda6)
  box(0,4,0,4.45,.18,30,plaster)
  for(let j=-3;j<=3;j++){
   const z=j*4
   box(-2,1.95,z,.25,4,.28,plaster)
   box(0,3.71,z,4,.46,.2,plaster)
   box(-2,.48,z,.16,.96,4,jade)
   box(-2,.99,z,.43,.08,4,wood)
   for(const k of [-1,0,1])box(-2,2.29,z+k*1.29,.12,2.59,.07,metal)
   for(const k of [1.05,2.9,3.55])box(-2,k,z,.13,.08,4,metal)
   box(-2,3.76,z,.25,.47,4,plaster)
   if(j!==0){
    box(2,1.96,z,.19,4,4,plaster)
    box(1.89,.54,z,.06,1.08,4,jade)
    box(1.85,1.11,z,.11,.08,4,wood)
    if(j%2!==0){
     box(1.81,1.42,z,.13,2.83,1.36,wood)
     box(1.73,1.92,z,.055,1.14,1,0x34454a)

    }else{
     box(1.84,2.14,z,.09,1.35,2.68,metal)
     for(let k=-2;k<=2;k++)box(1.77,2.14,z+k*.65,.09,1.41,.045,wood)
    }
   }
   box(0,3.78,z+1.45,.44,.16,1.8,metal)
   if(j===1){
    const lamp=mesh(cube,glow,0,3.69,z+1.45)
    lamp.scale.set(.35,.035,1.69)
    lamp.name='lamp';lamp.castShadow=false
   }else box(0,3.69,z+1.45,.35,.035,1.69,glow)
  }
  for(const s of [-1,1]){
   box(6.5,2,s*6,9,4,.2,plaster)
   box(6.5,.56,s*5.86,9,1.12,.1,jade)

   box(0,2,14*s,4.1,4,.2,plaster)
   if(s<0)gate(0,0,13.84*s)
  }
  buildEntrance(box,plaster,jade,wood)
  door=mesh(cube,wood,2,1.53,0);door.scale.set(.16,3.06,2.18)
  door.castShadow=false
  // Continuous subfloor under joints. Stagger board ends for a real scale.
  box(6.5,-.081,0,9,.12,12,0x412c24)
  for(let j=0;j<60;j++){
   let x=2
   for(let k=0;x<10.995;k++){
    const end=min(11,x+(k?2.12+.71*rnd():.69+(j%4)*.54))
    box((x+end)/2,-.025,-5.9+j*.2,end-x-.003,.05,.198,[0xb37b50,0xc68d61,0xb48259,0xb88254][(j+k*3)%4])
    x=end
   }
  }
  box(6.5,4,0,9,.2,12,plaster)
  box(6.5,2,-5.81,6,1.79,.17,wood);box(6.5,2,-5.69,5.8,1.6,.1,0x21483d)
  box(6.5,1.1,-5.58,6,.07,.24,wood)
  const contact=new T.ShaderMaterial({transparent:true,depthWrite:false,
   vertexShader:'varying vec2 st;void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 st;void main(){float alpha=exp(-3.8*dot(st,st));gl_FragColor=vec4(.08,.032,.012,.43*alpha);}'})
  const shadows=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-PI/2),contact,180)
  let count=0
  function shade(x,z,w,d){
   shadows.setMatrixAt(count++,new T.Matrix4().makeScale(w,1,d).setPosition(x,.004,z))
  }
  scene.add(shadows)
  for(const side of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const x=3.78+i*2.42+.13*(rnd()-.5),z=side*1.59+j*1.38*side+.09*(rnd()-.5)
   if((i+3*j+(side>0?1:0))%4===1){
    box(x-.17,.865,z,.33,.038,.235,0x334e53)
    box(x-.17,.887,z,.315,.009,.22,0xede3c8)
    box(x+.19,.854,z+.07,.16,.014,.013,0xc28c54)
   }
   shade(x,z,2.7,1.27);shade(x,z+.59,1.26,1.06)
   for(let a of [-1,1])for(let b of [-1,1]){
    shade(x+.49*a,z+.19*b,.33,.32)
    shade(x+.22*a,z+(b>0?.72:.38),.24,.24)
   }
   box(x,.8,z,1.26,.09,.61,0xb87940)
   box(x,.54,z,.99,.24,.49,wood)
   box(x,.74,z,1.22,.035,.58,0x58321d)
   box(x,.591,z+.251,.91,.09,.022,0x432d20)
   box(x,.445,z+.263,1.02,.04,.035,0xb67c48)
   box(x,.45,z+.54,.54,.08,.47,0xb87848)
   box(x,.83,z+.76,.54,.24,.065,wood)
   for(let k of [-1,1]){
    for(const sign of [-1,1]){
     box(x+.49*k,.38,z+.19*sign,.043,.76,.043,metal)
     box(x+.49*k,.03,z+.19*sign,.056,.06,.056,0x312a24)
    }
    box(x+.49*k,.17,z,.04,.04,.38,metal)
    box(x+.22*k,.41,z+.72,.04,.82,.042,metal)
    box(x+.22*k,.23,z+.38,.04,.45,.042,metal)
   }
   obstacles.push([x-.76,x+.76,z-.43,z+.43,.845],[x-.39,x+.39,z+.43,z+.89,.95])
  }
  buildExit(box,plaster,jade,wood,null)
  scene.add(threshold(11,1.61,0,2.17,3.24,true))
  const fill=new T.PointLight(0xffdfad,19,10);fill.position.set(9.96,2.22,0);scene.add(fill)
  const bounce=new T.PointLight(0xffe2bb,12,10);bounce.position.set(3,2.8,0);scene.add(bounce)
  school(scene,box)
  campus(scene,box,mesh,rnd)
 }
 if(id===3){
  const marble=0xffeee4
  for(const side of [-1,1]){
   for(let j=0;j<5;j++){
    const z=4.7-j*3.2,y=j*1.28
    box(2.03*side,y+.13,z,.26,.37,.6,0xcf9475)
    box(2.03*side,y+.36,z,.19,.09,.5,glow)
   }
   for(let j=0;j<3;j++){
    box(side*(1.39+j*.29),8.24+j*.22,-14.6-j*.24,.08,3.68+j*.44,.08,0xb68055)
    box(0,10.08+j*.44,-14.6-j*.24,2.86+j*.58,.08,.09,0xb68055)
   }
  }
  for(let j=0;j<40;j++){
   box(0,.16*j-.035,4.8-j*.4,3.97,.355,.41,marble)
   box(0,.16*j+.132,4.8-j*.4,4,.055,.431,marble)
   for(const s of [-1,1])box(s*1.81,.16*j-.232,4.8-j*.4,.19,.25,.409,0xdbc5a9)
   box(0,.16*j+.117,5.014-j*.4,4.01,.016,.043,0xb08050)
  }
  box(0,-.21,8.5,7.4,.42,7,marble)
  box(0,6.19,-14,7.4,.42,6,marble)
  gate(0,6.4,-14.47)
  for(let s of [-1,1]){
   obstacles.push([s*1.15-.32,s*1.15+.32,-14.88,-14.06])
   for(let i=0;i<7;i++){
    const x=s*(9+rnd()*16),z=-30+i*8,y=rnd()*12-7
    for(let j=0;j<18;j++)box(x,y+j*.18,z-j*.44,2.6,.22,.45,marble)
    box(x,y+3.08,z-8.55,3.4,.21,2.45,marble)
    for(const k of [-1,1])box(x+k,y+4.75,z-8.55,.19,3.3,.21,marble)
    box(x,y+6.39,z-8.55,2.19,.2,.21,marble)
   }
  }
 }
 const baked=id!==3?bakeRoom(id,batches,scene.getObjectByName("thread")):null
 for(const [m,list] of batches){
  const o=new T.InstancedMesh(cube,m,list.length);list.forEach((a,i)=>o.setMatrixAt(i,a))
  o.castShadow=m!==glow&&!m.isShaderMaterial&&!m.transparent;o.receiveShadow=true;scene.add(o)
 }
 return {
  scene,sun,
  floor(p){
   if(id===3)return skyFloor(p.x,p.z)
   return ground(id,p.x,p.z)+support(obstacles,p.x,p.z)
  },
  toggle(p){return house?.toggle(p)},
  move(p,...args){
   house?.step(p,args[2])
   const ev=walk(id,p,...args,loop,obstacles,house?.blocked())
   if(house){
    const near=house.near(p)
    if(near&&!atDoor)ev.house=true
    atDoor=near
   }
   if(ev.loop){
    ev.firstLoop=!loop
    loop=true;door.visible=false
    scene.getObjectByName('lamp').visible=false
    scene.getObjectByName('opened').visible=true
    sun.color.setHex(0xffad76)
   }
   clue.update(args[2],p,loop,clock.value)
   if(id===2&&loop){
    const close=p.x<1.76&&abs(p.z)<.84
    ev.door=close&&!nearDoor
    nearDoor=close
   }
   return ev
  },
  update(dt,camera,reduced){
   if(id===2&&!loop&&!reduced)for(const fan of scene.getObjectByName('fans').children)fan.rotation.y+=dt*.54
   baked?.update()
   grass?.update(camera.position)
   sky.position.copy(camera.position);clock.value+=dt*(reduced?.1:1)

  },
  get looped(){return loop},
  reset(){clue.reset();if(id===2)sun.color.setHex(0xffc48a);house?.reset();loop=nearDoor=atDoor=false;if(door){door.visible=true;scene.getObjectByName('lamp').visible=true;scene.getObjectByName('opened').visible=false}},
  quality(level){sun.shadow.intensity=[.72,.88,.96][level];grass?.quality(level)},
  dispose(){
   library.dispose()
   baked?.dispose()
   const resources=new Set()
   scene.traverse(o=>{
    for(const r of [o.geometry,o.material,o.material?.map,o.shadow,o.isInstancedMesh?o:null])if(r)resources.add(r)
   })
   resources.forEach(r=>r.dispose())
  }
 }
}
