import * as T from 'three'
// Packed, tileable procedural fields. Mipmaps filter surface detail at a distance.
let field
function fields(){
 if(field)return field
 const size=512,bytes=new Uint8Array(size*size*4)
 let state=914
 const rand=()=> (state=state*16807%2147483647)/2147483647
 const grid=Float32Array.from({length:size*size},rand)
 const sm=t=>t*t*(3-2*t)
 function noise(x,y,n){
  const a=x*n,b=y*n,i=Math.floor(a),j=Math.floor(b),u=sm(a-i),v=sm(b-j)
  const at=(x,y)=>grid[(x&(n-1))+size*(y&(n-1))]
  return ((1-u)*at(i,j)+u*at(i+1,j))*(1-v)+((1-u)*at(i,j+1)+u*at(i+1,j+1))*v
 }
 for(let i=0;i<size*size;i++){
  const u=i%size/size,v=Math.floor(i/size)/size
  let sum=0
  for(let n=4,w=.43;n<=256;n*=2,w*=.61)sum+=noise(u,v,n)*w
  bytes[i*4]=Math.min(255,sum*249)
  bytes[i*4+1]=255*(.52*noise(u,v,128)+.25*noise(u,v,256)+.23*rand())
  bytes[i*4+2]=255*(.64*noise(u*.125,v,128)+.36*noise(u*.125,v,256))
  bytes[i*4+3]=255*rand()
 }
 field=new T.DataTexture(bytes,size,size,T.RGBAFormat)
 field.wrapS=field.wrapT=T.RepeatWrapping
 field.minFilter=T.LinearMipMapLinearFilter;field.magFilter=T.LinearFilter
 field.generateMipmaps=true;field.needsUpdate=true
 return field
}
export function finish(color,kind){
 const metal=[0x48565a,0xb08050,0xc7924c,0xe8b55d,0xc28c54].includes(color)
 const material=new T.MeshStandardMaterial({color,roughness:metal?.32:[.78,.39,.37,.46,.89,.77,.86][kind],metalness:metal?.54:0})
 material.customProgramCacheKey=()=> 'patina'+kind+(color===0x455763?'glass':'')
 material.onBeforeCompile=s=>{
  s.uniforms.detailAtlas={value:fields()}
  s.vertexShader='varying vec3 worldP,faceN;varying vec2 panel;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 pt=vec4(transformed,1.);
    vec3 nn=normal;
    #ifdef USE_INSTANCING
     pt=instanceMatrix*pt;
     nn=normalize(mat3(instanceMatrix)*nn);
    #endif
    faceN=normalize(mat3(modelMatrix)*nn);
    worldP=(modelMatrix*pt).xyz;
    panel=uv;
    #include <project_vertex>`)
  s.fragmentShader=`varying vec3 worldP,faceN;varying vec2 panel;
  uniform sampler2D detailAtlas;
  `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 P=worldP;
   vec3 axis=abs(faceN);
   bool flatTop=axis.y>.6;
   vec2 uvM=flatTop?P.xz:(axis.x>.6?P.zy:P.xy);
   vec4 a=texture2D(detailAtlas,uvM*.52);
   vec4 b=texture2D(detailAtlas,uvM*2.38+a.r*.045);
   float relief=0., gloss=.0;
   float nearMask=1.-smoothstep(2.,16.,length(cameraPosition-P));
   float edgeDist=min(min(panel.x,panel.y),min(1.-panel.x,1.-panel.y));
   float edgeAmt=1.-smoothstep(.0,.021,edgeDist);
   #if ${kind} == 3
    // Grain runs along floorboards and up the door stiles.
    vec2 wood=flatTop?uvM:uvM.yx;
    float plank=flatTop?floor((P.z+.001)*5.):floor(wood.y*2.);
    wood.x+=plank*3.172;
    float warp=texture2D(detailAtlas,wood*vec2(.42,1.4)).r;
    wood.y+=.039*warp+.006*sin(wood.x*5.+plank);
    vec4 fibres=texture2D(detailAtlas,wood*vec2(.52,1.87));
    float phase=wood.y*173.+warp*6.+fibres.r*4.;
    float line=pow(.5+.5*sin(phase),6.)*(1.-smoothstep(.6,3.,fwidth(phase)));
    float fibre=fibres.b-.5;
    diffuseColor.rgb*=vec3(.94,.89,.84)+.48*fibre+.30*(warp-.5)-line*.21;
    diffuseColor.rgb+=vec3(.07,.041,.016)*edgeAmt;
    relief=.00075*(fibre-.35*line)+.0016*edgeAmt;
    gloss=-.26*fibre+line*.075;
   #elif ${kind} == 2
    float stone=texture2D(detailAtlas,uvM*vec2(.32,.48)+.17*a.rr).r;
    float distV=abs(stone+.055*(b.r-.5)-.51);
    float vein=(1.-smoothstep(.003,.023+fwidth(stone),distV))*.72;
    diffuseColor.rgb*=vec3(.97,.94,.93)+.25*(a.r-.5)-vec3(.105,.119,.127)*vein;
    relief=.00032*(b.g-.45*vein);
    gloss=.18*vein+.24*(a.r-.5);
   #elif ${kind} == 1
    float chip=smoothstep(.61,.71,b.g);
    float pale=smoothstep(.59,.72,a.g);
    diffuseColor.rgb*=.87+.20*a.r+.33*pale-.41*chip+.13*(b.a-.5);
    gloss=.19*(a.r-.5)+.13*chip;
    relief=.00048*(pale-chip)+.00016*b.a-.0018*edgeAmt;
   #elif ${kind} == 4
    diffuseColor.rgb*=.62+.52*a.r+.34*(b.r-.5)+.33*(a.g-.5);
    if(cameraPosition.z< -9.&&cameraPosition.z> -14.82&&abs(cameraPosition.x)<3.15&&P.z> -7.)diffuseColor.rgb*=vec3(.53,.93,.77);
    relief=.012*a.r+.006*b.g;
   #else
    float spots=smoothstep(.68,.81,b.g);
    diffuseColor.rgb*=.70+.52*a.r+.17*(b.r-.5)+.13*(a.g-.5)-.13*spots;
    float foot=abs(P.y-(P.z< -8.4&&P.z> -15.6&&abs(P.x)<3.7?2.6:0.));
    if(!flatTop)diffuseColor.rgb*=1.-(.36+.15*b.r)*exp(-foot*3.4)-.14*edgeAmt;
    relief=.0017*a.r+.00055*b.g+.00022*b.a;
    gloss=.22*(a.r-.5);
   #endif
   #if ${kind} != 4
    if(!flatTop)diffuseColor.rgb*=.71+.29*smoothstep(.0,.32,P.y);
   #endif
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+gloss,.16,.96);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
   vec3 rx=cross(dy,normal),ry=cross(normal,dx);
   float det=dot(dx,rx);
   vec3 grad=(dFdx(relief)*rx+dFdy(relief)*ry)*sign(det)/max(.00000001,abs(det));
   normal=normalize(normal-grad*nearMask);
  `).replace('#include <opaque_fragment>',`
   #if ${color===0x455763?1:0}
    vec3 windowRay=reflect(normalize(P-cameraPosition),faceN);
    float horizon=smoothstep(-.19,.08,windowRay.y+.07*(a.r-.5));
    outgoingLight=mix(vec3(.027,.049,.034),vec3(.34,.52,.67),horizon)*(.82+.28*a.r);
   #endif
   // Broad room reflections from the tall windows and luminous doorway.
   #if ${kind} == 1 || ${kind} == 3
    if(flatTop&&abs(P.z)<14.&&P.y<1.){
     vec3 ray=reflect(normalize(P-cameraPosition),inverseTransformDirection(normal,viewMatrix));
     float glossAmt=1.-roughnessFactor;
     vec3 hit=P+ray*((-2.-P.x)/min(-.001,ray.x));
     float win=smoothstep(.87,1.34,hit.y)*(1.-smoothstep(3.,3.85,hit.y));
     win*=smoothstep(.0,.24,abs(mod(hit.z+2.,4.)-2.));
     if(P.x<2.&&ray.x<0.)outgoingLight+=vec3(.29,.22,.14)*win*glossAmt;
     vec3 exitHit=P+ray*((10.95-P.x)/max(.001,ray.x));
     if(P.x>2.&&ray.x>0.)outgoingLight+=vec3(.62,.43,.24)*glossAmt*(1.-smoothstep(.48,1.38,abs(exitHit.z)))*(1.-smoothstep(2.8,4.,exitHit.y));
    }
   #endif
   #include <opaque_fragment>`)
 }
 return material
}
