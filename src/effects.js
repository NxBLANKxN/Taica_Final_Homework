import * as T from 'three'
import {radius} from './ball.js'
export function rubber(){
  const mat=new T.MeshPhysicalMaterial({color:0xd91114,roughness:.405,clearcoat:.26,clearcoatRoughness:.29})
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 local;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=position;')
    s.fragmentShader='varying vec3 local;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 unit=normalize(local);
      float seam=abs(unit.y+.13);
      outgoingLight*=1.-.2*exp(-seam*180.);
      float grain=fract(sin(dot(floor(local*1024.),vec3(14.,58.,31.)))*6587.);
      outgoingLight*=.955+.09*grain;
      outgoingLight+=vec3(.12,.009,.006)*(1.-normal.y);
      outgoingLight+=vec3(.115,.077,.058)*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      #include <opaque_fragment>`)
  }
  const mesh=new T.Mesh(new T.SphereGeometry(radius,64,40),mat)
  mesh.rotation.z=.32
  const beads=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshStandardMaterial({color:0xffccc1,roughness:.12,transparent:true,opacity:.42}),65)
  const m=new T.Matrix4()
  for(let i=0;i<65;i++){
    const pos=new T.Vector3().setFromSphericalCoords(radius,Math.acos(i/33-1),i*2.4)
    const r=.001+.002*(.5+.5*Math.sin(i*72.))
    beads.setMatrixAt(i,m.makeScale(r,r*1.4,r).setPosition(pos))
  }
  mesh.add(beads)
  return mesh
}
export function splashes(scene,surface){
  const drops=new T.InstancedMesh(new T.SphereGeometry(.011,6,4),new T.MeshPhysicalMaterial({
    color:0xb6ede8,roughness:.1,transparent:true,opacity:.6
  }),48)
  scene.add(drops)
  drops.frustumCulled=false
  const states=[],m=new T.Matrix4()
  const rings=surface.material.uniforms.rings.value
  let next=0
  function ripple(x,z,power){
    rings[next].set(x,z,0,power)
    next=(next+1)%rings.length
  }
  function splash(x,z,power){
    ripple(x,z,power*1.65)
    for(let i=0;i<10 && states.length<48;i++){
      const angle=i*2.4
      states.push({x,z,y:.235,vy:(.7+Math.random()*1.2)*power,vx:Math.cos(angle),vz:Math.sin(angle)})
    }
  }
  function update(dt,reduced){
    for(const wave of rings)wave.z=Math.min(5,wave.z+dt)
    if(reduced)states.length=0
    for(let i=states.length-1;i>=0;i--){
      const d=states[i]
      d.x+=d.vx*dt
      d.z+=d.vz*dt
      d.vy-=9.81*dt
      d.y+=d.vy*dt
      if(d.y<.23){
        if(i%5===0)ripple(d.x,d.z,.21)
        states.splice(i,1)
      }
    }
    drops.count=states.length
    states.forEach((d,i)=>drops.setMatrixAt(i,m.makeScale(.7,1.3,.7).setPosition(d.x,d.y,d.z)))
    drops.instanceMatrix.needsUpdate=true
  }
  return {splash,ripple,update,reset(){states.length=drops.count=0;rings.forEach(w=>w.w=0)}}
}
