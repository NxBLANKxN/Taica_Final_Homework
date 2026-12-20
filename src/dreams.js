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
    vec3 sun=normalize(vec3(-.56,.24,-1.));
    float dist=length(d-sun);
    float t=max(d.y,0.);
    vec2 uv=d.xz/(.14+abs(d.y))*1.45+vec2(time*.008,3.);
    float v=fb(uv);
    vec3 horizon=${id===3?'vec3(2.3,1.03,.71)':id===2?'vec3(3.,1.45,.55)':'vec3(2.,2.1,1.95)'};
    vec3 high=${id===3?'vec3(.13,.12,.47)':id===2?'vec3(.56,.22,.25)':'vec3(.023,.18,.52)'};
    vec3 c=mix(horizon,high,1.-exp(-t*7.4));
    vec3 clouds=mix(vec3(.58,.53,.63),vec3(3.5,2.84,2.33),smoothstep(.36,.76,v));
    c=mix(c,clouds,smoothstep(.49,.68,v)*smoothstep(.01,.17,t));
    c+=vec3(1.,.62,.28)*(.096/(dist+.02)+7.*(1.-smoothstep(.085,.089,dist)));
    if(d.y<0.)c=mix(horizon,mix(vec3(.45,.35,.62),vec3(3.,1.98,1.53),smoothstep(.26,.73,v)),smoothstep(.0,.18,-d.y));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
 }))
 scene.add(sky);return sky
}
export function createDream(id){
 const scene=new T.Scene(),clock={value:0},obstacles=[],cube=new T.BoxGeometry(),mats=new Map()
 let seed=3189,loop=false,door,nearDoor=false
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const sky=heavens(scene,id,clock)
 drift(scene,rnd,clock,id)
 scene.fog=new T.FogExp2([0,0xfff4da,0xffd89a,0xffcfba][id],[0,.027,.033,.033][id])
 const sun=new T.DirectionalLight(id===2?0xffb561:0xffdfa3,id===2?6.7:4.3)
 sun.position.set(...(id===2?[-22,9,-10]:[-16,13,-13]))
 sun.castShadow=true
 const span=id===2?18:30
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.2,far:72})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012;sun.shadow.bias=-.00012
 scene.add(sun,new T.HemisphereLight(id===2?0xffe9d9:0xfff4ff,id===1?0x7f8d52:0xc69484,id===2?.72:1.45))
 const mat=color=>{
  if(typeof color==='object')return color
  if(!mats.has(color))mats.set(color,finish(color,id===3?2:[0x865038,0xb87940,0xbb8358,0xc18b5e,0xb37b50,0xc68d61,0xb48259,0xb88254,0x58321d,0xb87848].includes(color)?3:[0xd9c9ad,0xcdbda6].includes(color)?1:0))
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
  box(x,y+1.64,z,side?.045:2.04,3.28,side?2.04:.045,glow)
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
  house=cottage(scene)
  meadow(scene,rnd,ground)
  const y=2.6
  // Recessed fascia, clapboard and a pair of short weathered fences.
  for(const side of [-1,1]){
   for(let row=0;row<24;row++)
    box(2.25*side,y+.11+row*.16,-8.86,2.27,.013,.028,0xd5c4ac)
   box(2.23*side,y+.99,-8.68,1.45,.10,.38,white)
   for(const z of [-8.49,-15.51])
    box(1.84*side,y+4.83,z,4.42,.29,.17,0xc72c24,-side*.54)
   box(3.688*side,y+3.707,-12,.14,.266,7.07,0xb5211c)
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
  box(0,y+3.15,-8.73,2.52,.16,.84,white)
  box(0,y+4.54,-8.92,.75,.76,.18,0x48565a)
  box(0,y+4.54,-8.79,.84,.06,.12,white)
  box(0,y+4.54,-8.79,.065,.84,.12,white)
  box(0,y-.14,-12,7,.32,6.4,white)
  for(let s of [-1,1]){
   box(3.3*s,y+1.89,-12,.25,3.8,6.2,white)
   box(2.25*s,y+1.89,-9,2.28,3.8,.26,white)
   box(2.25*s,y+1.89,-15,2.28,3.8,.26,white)
   box(1.81*s,y+4.85,-12,4.35,.22,7,0xb7251d,-s*.54)
   box(1.13*s,y+1.54,-8.81,.13,3.12,.15,0xe1d7bc)
   for(let i=0;i<2;i++){
    const xx=2.23*s,zz=-8.84+i*6.05*-1
    box(xx,y+1.93,zz,1.19,1.78,.12,0x455763)
    for(const a of [-1,0,1]){
     box(xx+a*.59,y+1.93,zz+.085,.065,1.83,.1,white)
     box(xx,y+1.93+a*.87,zz+.09,1.24,.065,.09,white)
    }
   }
  }
  box(0,y+3.45,-9,2.3,.7,.26,white)
  box(0,y+3.5,-15,2.3,.6,.26,white)
  for(const z of [-9,-15]){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-3.45,0,0,3.45,0,0,0,2.1,0],3));g.computeVertexNormals()
   mesh(g,new T.MeshStandardMaterial({color:white,side:T.DoubleSide}),0,y+3.78,z)
  }
  box(-2.26,y+5.2,-13,.68,2.48,.74,0xe5d5bd)
  for(let i=0;i<10;i++)box(0,y+.04,-9.5-i*.54,6.4,.05,.53,i%2?0xbe8e63:0xc49871)
  box(0,y+5.985,-12,.195,.125,7.13,0xa41e19)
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
     box(1.68,1.16,z+.45,.095,.21,.055,0xe8b55d)
    }else{
     box(1.84,2.14,z,.09,1.35,2.68,metal)
     for(let k=-2;k<=2;k++)box(1.77,2.14,z+k*.65,.09,1.41,.045,wood)
    }
   }
   box(0,3.78,z+1.45,.44,.16,1.8,metal)
   box(0,3.69,z+1.45,.35,.035,1.69,glow)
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
   const x=3.78+i*2.42,z=side*1.59+j*1.38*side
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
  buildExit(box,plaster,jade,wood,glow)
  const fill=new T.PointLight(0xffdfad,19,10);fill.position.set(9.96,2.22,0);scene.add(fill)
  const bounce=new T.PointLight(0xffe2bb,12,10);bounce.position.set(3,2.8,0);scene.add(bounce)
  school(scene,box)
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
   box(0,.16*j+.06,4.8-j*.4,4,.2,.42,marble)
   box(0,.16*j+.117,4.997-j*.4,4.01,.028,.04,0xe39c72)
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
  // Layered soft cloud sprites use an in-memory radial density texture.
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),f=ctx.createRadialGradient(64,64,0,64,64,64)
  f.addColorStop(0,'#ffffffff');f.addColorStop(.5,'#ffffff99');f.addColorStop(1,'#ffffff00')
  ctx.fillStyle=f;ctx.fillRect(0,0,128,128)
  // Vary optical density along the cloud edge before projecting layers in 3D.
  const pixels=ctx.getImageData(0,0,128,128)
  const lattice=Array.from({length:65536},rnd)
  function sample(x,y){
   const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,k=X+Y*256
   return (lattice[k]*(1-u)+lattice[k+1]*u)*(1-v)+(lattice[k+256]*(1-u)+lattice[k+257]*u)*v
  }
  for(let i=0;i<16384;i++){
   const x=i%128,y=Math.floor(i/128)
   const noise=sample(x/23,y/23)*.58+sample(x/10,y/10)*.25+sample(x/4,y/4)*.12+sample(x/2,y/2)*.05
   const a=Math.hypot(x-64,y-64)/64,j=i*4
   pixels.data[j+3]=255*min(1,max(0,(.76+noise*.55-a*1.19)*2.45))*max(0,1-a*a)
   pixels.data[j]=255;pixels.data[j+1]=min(255,240+noise*39-y*.46);pixels.data[j+2]=min(255,234+noise*32-y*.28)
  }
  ctx.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(c)
  const vapor=[0xfff0d0,0xffccbf,0xfff8eb].map(color=>new T.SpriteMaterial({color,map,transparent:true,opacity:.74,depthWrite:false}))
  for(let j=0;j<47;j++){
   const x=rnd()*96-48,z=rnd()*92-46,y=-5+rnd()*6+(abs(x)>8?4:0)
   for(let i=0;i<5;i++){
    const o=new T.Sprite(vapor[i%3]);const cx=x+rnd()*10,cz=z+rnd()*6
    const shelf=Math.min(y,Math.abs(cx)<12?-5.9:cz> -24?-.6:3)
    o.position.set(cx,shelf+rnd()*1.6,cz)
    o.scale.set(10+rnd()*10,5+rnd()*6,1);o.userData.cloud=o.position.x;scene.add(o)
   }
  }
 }
 for(const [m,list] of batches){
  const o=new T.InstancedMesh(cube,m,list.length);list.forEach((a,i)=>o.setMatrixAt(i,a))
  o.castShadow=m!==glow;o.receiveShadow=true;scene.add(o)
 }
 return {
  scene,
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
   if(ev.loop){loop=true;door.visible=false}
   if(id===2&&loop){
    const close=p.x<1.76&&abs(p.z)<.84
    ev.door=close&&!nearDoor
    nearDoor=close
   }
   return ev
  },
  update(dt,camera,reduced){
   grass?.update(camera.position)
   sky.position.copy(camera.position);clock.value+=dt*(reduced?.1:1)
   if(id===3)for(const o of scene.children)if(o.isSprite)o.position.x=o.userData.cloud+sin(clock.value*.056+o.position.z*.025)*2
  },
  reset(){house?.reset();loop=nearDoor=atDoor=false;if(door)door.visible=true},
  quality(level){sun.shadow.intensity=[.72,.88,.96][level];grass?.quality(level)},
  dispose(){
   const resources=new Set()
   scene.traverse(o=>{
    for(const r of [o.geometry,o.material,o.material?.map,o.shadow,o.isInstancedMesh?o:null])if(r)resources.add(r)
   })
   resources.forEach(r=>r.dispose())
  }
 }
}
