import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {finish} from './detail.js'
export function cottage(scene,library){
 const leaves=[],bronze=new T.MeshStandardMaterial({color:0xb6985d,roughness:.35,metalness:.77})
 const cube=new RoundedBoxGeometry(1,1,1,1,.034),oak=finish(0x875135,3),inset=finish(0x633b2c,3),rim=finish(0xb68858,3)
 for(const m of [oak,inset,rim])library.attach(m,3)
 for(const side of [-1,1]){
  const root=new T.Group()
  function part(x,y,z,w,h,d,m){
   const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;root.add(o)
  }
  part(0,1.56,0,1.11,3.1,.105,oak)
  for(const face of [-1,1]){
   for(let j=0;j<3;j++){
    const y=.56+j*.97
    part(0,y,.06*face,.83,.8,.05,inset)
    part(0,y,.092*face,.71,.68,.042,oak)
    for(const sign of [-1,1]){
     part(.416*sign,y,.091*face,.035,.85,.038,rim)
     part(0,y+.41*sign,.091*face,.86,.035,.038,rim)
    }
   }
   part(-side*.42,1.27,.119*face,.11,.31,.06,bronze)
   const knob=new T.Mesh(new T.SphereGeometry(.071,16,12),bronze)
   knob.position.set(-side*.42,1.28,.19*face);root.add(knob)
  }
  scene.add(root);leaves.push({root,side})
 }
 let amount=0,open=false,manual=false
 function pose(){for(const {root,side} of leaves)root.position.set(side*(.554+amount*1.14),2.6,-8.56)}
 pose()
 const near=p=>Math.abs(p.z+8.56)<2.8&&Math.abs(p.x)<1.72
 return {
  near,blocked:()=>amount<.86,
  toggle(p){
   const dx=-p.x,dz=-8.56-p.z,d=Math.hypot(dx,dz)
   if(d>2||(-Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)<.45*d)return
   if(open&&Math.abs(p.z+8.56)<.58)return '門口有人，請退一步再關門'
   open=!open;manual=true;return open?'木門開啟':'木門關上'
  },
  reset(){amount=0;open=manual=false;pose()},
  step(p,dt){
   if(!near(p)){manual=false;open=false}
   else if(!manual&&Math.abs(p.z+8.56)<1.74)open=true
   if(Math.abs(p.z+8.56)<.46&&Math.abs(p.x)<1.15)open=true
   amount=T.MathUtils.clamp(amount+(open?1:-1)*dt*1.7,0,1)
   pose()
  }
 }
}
