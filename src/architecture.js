import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function architecture(scene,material){
  const ivory=material(0xfff0db),rose=material(0xffa5a1),mint=material(0x80c3bb)
  const deck=material(0xf0dfca,'deck'),soffit=material(0xf7eedf,'plaster')
  const bronze=new T.MeshStandardMaterial({color:0x735e49,roughness:.55,metalness:.28})
  const trim=new T.MeshStandardMaterial({color:0xfff9e9,roughness:.3})
  const batches=new Map()
  function add(g,m){
    if(!batches.has(m)) batches.set(m,[])
    batches.get(m).push(g)
  }
  function box(x,y,z,w,h,d,m=ivory,angle=0){
    const rounded=m===rose||m===trim||h===.32
    const g=rounded?new RoundedBoxGeometry(w,h,d,2,.013):new T.BoxGeometry(w,h,d).toNonIndexed()
    const {position:p,normal:n,uv}=g.attributes
    for(let i=0;i<p.count;i++){
      uv.setXY(i,Math.abs(n.getX(i))>.7?p.getZ(i)+z:p.getX(i)+x,Math.abs(n.getY(i))>.7?p.getZ(i)+z:p.getY(i)+y)
    }
    add(g.rotateZ(angle).translate(x,y,z),m)
  }
  box(0,-.15,0,22,.3,32,mint)
  box(0,.16,15,19,.32,2,deck)
  box(0,.16,-15,19,.32,2,deck)
  box(0,3.4,16.2,22,.4+6.4,.4)
  for(const sign of [-1,1]){
    box(sign*10.25,.16,0,1.5,.32,32,deck)
    box(sign*9.82,.322,0,.09,.006,28,bronze)
    for(let j=0;j<3;j++)box(sign*(9.788+j*.032),.327,0,.013,.005,28,trim)
    box(sign*10.97,.396,0,.065,.157,32)
    for(let j=-12;j<=12;j+=4)box(sign*10.33,.321,j,1.3,.003,.009,bronze)
    box(sign*11.2,.55,0,.4,1.1,32)
    box(sign*11.2,5.75,0,.4,2.1,32)
    for(let z=-16;z<=16;z+=4){
      box(sign*11.2,2.9,z,.4,3.6,1.6)
      box(sign*10.84,3.17,z,.32,5.69,.76)
      box(sign*11.15,2.9,z+2,.12,3.6,.065,trim)
    }
    box(sign*10.93,1.11,0,.19,.085,32)
    box(sign*9.56,.318,0,.14,.034,28)
    box(sign*11.12,4,0,.12,.065,32,trim)
    box(sign*7.5,6.25,0,7,.5,32,soffit)
    box(sign*4.06,5.96,0,.14,.12,32)
    box(sign*3.98,6.32,0,.075,.37,32,trim)
    box(sign*2,7.05,0,.074,.086,32,trim)
    for(let z=-14;z<=14;z+=4){
      box(sign*11.05,1.21,z,.19,.14,2.4,trim)
      box(sign*11.05,4.64,z,.19,.12,2.4,trim)
      for(const dz of [-1.15,1.15])box(sign*11.05,2.94,z+dz,.16,3.4,.1,trim)
    }
    box(sign*4,6.53,0,.15,.16,32,trim)
    for(let z=-16;z<=16;z+=2)
      box(sign*2,7,z,4.13,.135,.105,trim,sign*-.245)
    box(sign*6.1,3.4,-16,9.8,6.8,.8)
    box(sign*1.27,3.95,-15.55,.14,3.1,.16,trim)
    box(sign*9.35,3,2,3.3,6,1.2)
    box(sign*2.7,3,2,.8,6,1.2)
    for(const k of [2.3,3.1,7.7])for(const z of [1.4,2.6])
      box(sign*k,1.25,z,.032,2.5,.032,trim)
  }
  box(0,7.5,0,.16,.16,32,trim)
  box(0,5.5,-15.55,2.68,.14,.16,trim)
  box(0,6.15,-16,2.4,1.3,.8)
  for(let i=0;i<15;i++){
    const h=(i+1)*.16
    box(0,h/2,-9-(i+.5)/3,6,h,1/3,rose)
    box(0,h-.013,-9-i/3,6.01,.026,.034,ivory)
  }
  box(0,1.36,-15.3,6,2.08,2.6,rose)
  for(const x of [-5.4,0,5.4]){
    const shape=new T.Shape()
    shape.moveTo(-2.3,2.5)
    shape.absarc(0,2.5,2.3,Math.PI,0,true)
    shape.lineTo(2.3,6)
    shape.lineTo(-2.3,6)
    shape.closePath()
    const arch=new T.ExtrudeGeometry(shape,{depth:1.2,bevelEnabled:false,curveSegments:56})
    const {position:p,normal:n,uv}=arch.attributes
    for(let i=0;i<p.count;i++){
      if(Math.abs(n.getZ(i))<.1){
        uv.setXY(i,2.3*Math.atan2(p.getX(i),p.getY(i)-2.5),p.getZ(i)+1.4)
      }else uv.setXY(i,p.getX(i)+x,p.getY(i))
    }
    for(const z of [1.4,2.6]){
      const lip=new T.TorusGeometry(2.3,.018,8,92,Math.PI).toNonIndexed()
      add(lip.translate(x,2.5,z),trim)
    }
    add(arch.translate(x,0,1.4),ivory)
  }
  for(const [m,parts] of batches){
    const mesh=new T.Mesh(mergeGeometries(parts),m)
    mesh.castShadow=mesh.receiveShadow=true
    // Opaque tiles need no albedo in the shared shadow depth pass. Otherwise
    // its cached uniform can re-upload a retired scan in the next scene.
    mesh.onBeforeShadow=(_renderer,_object,_camera,_sun,_geometry,depth)=>{depth.map=null}
    scene.add(mesh)
    parts.forEach(g=>g.dispose())
  }
}


