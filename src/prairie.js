import * as T from 'three'
import {ground} from './routes.js'
// One tuft has four angled, tapered blades. Tile culling keeps distant pasture cheap.
export function prairie(scene,rnd,wind){
 const lost={value:0}
 const tiles=[],mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=s=>{
  s.uniforms.wind=wind;s.uniforms.lost=lost
  s.vertexShader='attribute vec4 root;attribute vec3 dye;uniform float wind,lost;\n'+s.vertexShader
   .replace('#include <color_vertex>','#include <color_vertex>\nvColor.xyz*=dye;')
   .replace('#include <begin_vertex>',`
    vec3 transformed = position * root.w*mix(1.,4.0,lost*(1.-smoothstep(.12,.66,abs(root.x-.59*sin(root.z*.39))))*step(-6.,root.z)*step(root.z,21.));
    vec2 t=root.xz;
    float spin=dot(t,vec2(12.32,5.34));
    transformed.xz=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*transformed.xz;
    float sway=.11+.24*sin(wind*1.62+t.x*.76+t.y*.91)+.12*sin(wind*2.47+t.y*2.28);
    transformed.x+=sway*position.y*position.y*root.w;
    transformed+=root.xyz;`)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
 }
 const verts=[],colors=[],normals=[]
 for(let i=0;i<4;i++){
  const a=2.4*i,u=Math.sin(a),v=Math.cos(a),h=.74+.26*rnd()
  for(const [w,z,y,t] of [[-.061,.04,0,.27],[.061,.04,0,.34],[.024,.34,h,1.17]]){
   verts.push(w*u+z*v,y,w*v-z*u);colors.push(t,t,t*.9);normals.push(.28*v,1,.28*u)
  }
 }
 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
  const x0=i*8,z0=j*8
  if(Math.hypot(x0+4,z0+4)>48)continue
  const roots=[],dyes=[]
  for(let k=0;k<3600;k++){
   const x=x0+rnd()*8,z=z0+rnd()*8
   if(Math.abs(x)<3.47&&Math.abs(z+12)<3.25)continue
   const path=Math.abs(x-.59*Math.sin(z*.39))
   const trim=z> -9&&z<25?T.MathUtils.smoothstep(path,.27,.94):1
   const tuft=.56+.23*Math.sin(x*1.4+z*.5)+.18*Math.cos(z*1.8)
   const size=(.153+.255*rnd()+.155*tuft)*(.18+.82*trim)
   roots.push(x,ground(1,x,z)-.026,z,size)
   const shade=.54+.44*rnd()
   const dry=Math.max(0,Math.sin(x*.64+z*.37)+Math.sin(z*1.39)*.31-.54)
   dyes.push((.085+.22*tuft+.31*dry)*shade,(.21+.29*tuft+.09*dry)*shade,(.042+.066*tuft+.061*dry)*shade)
  }
  if(!roots.length)continue
  const g=new T.InstancedBufferGeometry()
  for(const [name,a] of [['position',verts],['color',colors],['normal',normals]])g.setAttribute(name,new T.Float32BufferAttribute(a,3))
  g.setAttribute('root',new T.InstancedBufferAttribute(new Float32Array(roots),4))
  g.setAttribute('dye',new T.InstancedBufferAttribute(new Float32Array(dyes),3))
  g.boundingSphere=new T.Sphere(new T.Vector3(x0+4,1.4,z0+4),7.6)
  const o=new T.Mesh(g,mat);o.receiveShadow=true;scene.add(o)
  tiles.push({o,g,x:x0+4,z:z0+4,n:roots.length/4})
 }
 let factor=.82
 return {
  quality(i){factor=[.4,.8,1][i]},
  update(pos){
   lost.value=pos.z< -9&&pos.z> -14.82&&Math.abs(pos.x)<3.15?1:0
   for(const {o,g,x,z,n} of tiles){
    const d=Math.hypot(pos.x-x,pos.z-z)
    o.visible=d<37
    g.instanceCount=Math.round(n*factor*(1-.91*T.MathUtils.smoothstep(d,8,31)))
   }
  }
 }
}
