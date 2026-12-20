import * as T from 'three'

import rooms from './roomData.js'

// Gamma-packed irradiance, sampled in scene coordinates independent of mesh UV seams.
export function bakeRoom(id,batches,ball){
 const {size,min,volume,floor}=rooms[id]
 const [w,h,d]=size,origin=new T.Vector3(...min)
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 const tex=new T.Data3DTexture(bytes(volume),w,h,d)
 const ground=new T.DataTexture(bytes(floor),w*2,d*2)
 for(const t of [tex,ground]){
  t.minFilter=t.magFilter=T.LinearFilter
  t.needsUpdate=true
 }
 const update=()=>{
  const p=ball.position
  const x=Math.floor((p.x-min[0])*2),y=Math.floor((p.y-min[1])*2),z=Math.floor((p.z-min[2])*2)
  if(x<0||x>=w||y<0||y>=h||z<0||z>=d){ball.material.emissive.setRGB(0,0,0);return}
  const i=4*(x+w*(y+h*z)),v=tex.image.data[i]/255
  ball.material.emissive.setRGB(v*v*.3,v*v*.008,v*v*.003)
 }
 for(const m of batches.keys()){
  if(!m.isMeshStandardMaterial)continue
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()
  if(!key.startsWith('patina'))continue
  m.customProgramCacheKey=()=>key+'-room'+id
  m.onBeforeCompile=s=>{
   compile(s)
   s.uniforms.bounceMap={value:tex}
   s.uniforms.floorIrradiance={value:ground}
   s.uniforms.roomMin={value:origin}
   s.uniforms.roomScale={value:new T.Vector3(2/w,2/h,2/d)}
   s.fragmentShader='uniform highp sampler3D bounceMap;uniform sampler2D floorIrradiance;uniform vec3 roomMin,roomScale;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    vec3 cell=(worldP+faceN*.34-roomMin)*roomScale;
    vec3 boundary=min(cell,1.-cell);
    float mask=smoothstep(.0,.06,min(boundary.x,min(boundary.y,boundary.z)));
    vec3 bounce=texture(bounceMap,cell).rgb;
    if(faceN.y>.9&&worldP.y-roomMin.y<.15)
     bounce=mix(bounce,texture2D(floorIrradiance,cell.xz).rgb,.65);
    reflectedLight.indirectDiffuse*=mix(1.,.46,mask);
    reflectedLight.indirectDiffuse+=mask*bounce*bounce*diffuseColor.rgb*.86;
   `)
  }
 }
 return {update,dispose(){tex.dispose();ground.dispose()}}
}
