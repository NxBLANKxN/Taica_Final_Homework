import * as T from 'three'

import light from './light.glsl?raw'
function caustics(random){
  const size=512,bytes=new Uint8Array(size*size)
  const grid=Array.from({length:81},()=>[random()*.8+.1,random()*.8+.1])
  for(let i=0;i<bytes.length;i++){
    const u=(i%size)*9/size,v=Math.floor(i/size)*9/size
    let best=9,second=9
    for(let x=Math.floor(u)-1;x<=Math.floor(u)+1;x++)for(let y=Math.floor(v)-1;y<=Math.floor(v)+1;y++){
      const [a,b]=grid[((x+9)%9)*9+(y+9)%9]
      const d=(x+a-u)**2+(y+b-v)**2
      if(d<best){second=best;best=d}else if(d<second)second=d
    }
    bytes[i]=255*Math.exp(-12*(Math.sqrt(second)-Math.sqrt(best)))
  }
  const tex=new T.DataTexture(bytes,size,size,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.generateMipmaps=true
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
import irradiance from './irradiance.glsl?raw'
export async function ceramic(time){
  const base=import.meta.env.BASE_URL+'assets/ceramic/'
  const loader=new T.TextureLoader()
  const [map,normalMap,roughnessMap,data]=await Promise.all([
    ...['diff','nor_gl','arm'].map(name=>loader.loadAsync(base+name+'.jpg')),
    fetch(base+'irradiance.bin').then(r=>r.arrayBuffer())
  ])
  if(data.byteLength!==44*14*64*6*4)throw Error('incomplete irradiance volume')
  const probes=new T.Data3DTexture(new Uint8Array(data),44,14,64*6)
  probes.format=T.RGBAFormat
  probes.minFilter=probes.magFilter=T.LinearFilter
  probes.needsUpdate=true
  let seed=79
  const focus=caustics(()=>{seed=seed*16807%2147483647;return seed/2147483647})
  const textures=[map,normalMap,roughnessMap]
  for(const tex of textures){
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=6
    tex.repeat.setScalar(2)
  }
  textures.push(probes,focus)
  function material(color,kind='tile'){
    const glaze=kind==='deck'?.42:kind==='plaster'?0:1
    const mat=new T.MeshStandardMaterial({color,map,normalMap,normalScale:new T.Vector2(.78,.78),roughnessMap})
    mat.onBeforeCompile=s=>{
      s.uniforms.glaze={value:glaze}
      s.uniforms.probes={value:probes}
      s.uniforms.clockTime=time
      s.uniforms.focus={value:focus}
      s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n wp=(modelMatrix*vec4(position,1.)).xyz;')
      s.fragmentShader=irradiance+'\nuniform float clockTime; uniform sampler2D focus;\n'+s.fragmentShader
        .replace('#include <map_fragment>',`
          vec3 scan=texture2D(map,vMapUv).rgb;
          float value=dot(scan,vec3(.38,.48,.14));
          float chalk=mix(.87,clamp(.84+(value-.48)*1.86,.26,1.),min(1.,glaze+.55));
          // A second scale breaks up the half-metre repeat of the original scan.
          float mineral=texture2D(map,vMapUv*.143+vec2(.23,.17)).g-.55;
          float batch=fract(sin(dot(floor(vMapUv*5.),vec2(41.2,7.39)))*4923.74);
          float tint=(batch-.5)*.081;
          vec2 cell=abs(fract(vMapUv*5.)-.5);
          float grout=smoothstep(.471,.499,max(cell.x,cell.y))*(1.-smoothstep(.15,.45,length(fwidth(vMapUv*5.))));
          diffuseColor.rgb*=1.-.13*grout*glaze;
          diffuseColor.rgb*=chalk*(vec3(1.)+vec3(.4,.32,.24)*mineral+vec3(tint,tint*.83,tint*.57));
        `)
        .replace('#include <roughnessmap_fragment>',`
          vec2 arm=texture2D(roughnessMap,vRoughnessMapUv).rg;
          float wet=exp(-abs(wp.y-.29)*7.);
          float roughnessFactor=clamp(.34+.78*arm.g-.35*glaze-.14*wet+.15*mineral+.24*grout,.15,.95);
          diffuseColor.rgb*=mix(.27,1.,arm.r)*(1.-.15*wet);
        `)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          vec3 wn=normalize(nonPerturbedNormal*mat3(viewMatrix));
          reflectedLight.indirectDiffuse=diffuseColor.rgb*(indirect(wp,wn)*vec3(.86,1.02,1.17)+vec3(.033,.055,.078));
        `)
        .replace('#include <opaque_fragment>',`
        
        ${light}
        #include <opaque_fragment>`)
    }
    return mat
  }
  return {material,textures}
}


