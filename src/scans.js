import * as T from 'three'

// Per-scene cache. Each surface uses metre-scale coordinates, including instances.
const names=['white_plaster_02','terrazzo_tiles','marble_01','wood_table_001',null,'clay_roof_tiles','concrete_wall_001']
export function scans(){
 const sets=new Map()
 function attach(mat,kind){
  if(!names[kind]||typeof document==='undefined')return mat
  if(!sets.has(kind)){
   const loader=new T.TextureLoader()
   const set=['Diffuse','nor_gl','arm'].map(channel=>{
    const file=names[kind]+'_'+channel+'.jpg'
    const tex=loader.load(import.meta.env.BASE_URL+'assets/scans/'+file,undefined,undefined,()=>console.warn('Missing scan',file))
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=3
    return tex
   })
   sets.set(kind,set)
  }
  const [albedo,normal,arm]=sets.get(kind)
  const compile=mat.onBeforeCompile
  mat.onBeforeCompile=s=>{
   compile(s)
   Object.assign(s.uniforms,{scanColor:{value:albedo},scanN:{value:normal},scanArm:{value:arm}})
   s.fragmentShader='uniform sampler2D scanColor,scanN,scanArm;\n'+s.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
     vec2 st=${kind===3?'(flatTop?uvM:uvM.yx)*vec2(.53,.73)':kind===5?'vec2(P.z,abs(P.x)*1.166)*.45':'uvM*'+[.43,.41,.34,.6,1,.46,.31][kind]};
     vec3 dye=texture2D(scanColor,st).rgb;
     vec2 finishRG=texture2D(scanArm,st).rg;
     vec2 grainN=texture2D(scanN,st).xy*2.-1.;
     float brightness=dot(dye,vec3(.3,.55,.15));
     float tone=clamp(1.+(brightness-${[.73,.6,.72,.5,.5,.48,.56][kind]})*1.55,.37,1.32);
     diffuseColor.rgb*=tone*mix(vec3(1.),dye/max(.2,brightness),.48)*mix(.48,1.,finishRG.r);
     gloss+=.39*(finishRG.g-.48);
     #include <roughnessmap_fragment>`)
    .replace('normal=normalize(normal-grad*nearMask);',`

     vec3 U=rx*dFdx(st.x)+ry*dFdy(st.x);
     vec3 V=rx*dFdx(st.y)+ry*dFdy(st.y);
     vec3 bump=(U*grainN.x+V*grainN.y)*sign(det)*inversesqrt(max(1.e-18,max(dot(U,U),dot(V,V))));
     normal=normalize(normal-grad*nearMask*.58+bump*${kind===0?'.42':'.66'});`)
  }
  return mat
 }
 return {attach,dispose(){for(const set of sets.values())set.forEach(t=>t.dispose());sets.clear()}}
}
