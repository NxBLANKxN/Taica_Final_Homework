import * as T from 'three'

// A seamless gradient-noise / inverted Worley pair. Generated once, not per frame.
let field
function weather(){
 if(field)return field
 let seed=6758
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const n=64,grid=Array.from({length:512},()=>[rand(),rand(),rand()])
 const bytes=new Uint8Array(n*n*n*2)
 const cell=(x,y,z)=>grid[(x&7)+((y&7)<<3)+((z&7)<<6)]
 const smooth=t=>t*t*t*(10+t*(6*t-15))
 for(let i=0;i<n*n*n;i++){
  const x=(i%64)/8,y=((i>>6)%64)/8,z=(i>>12)/8
  const a=x|0,b=y|0,c=z|0
  let near=2,f=0
  for(let u=a-1;u<=a+1;u++)for(let v=b-1;v<=b+1;v++)for(let w=c-1;w<=c+1;w++){
   const g=cell(u,v,w),dx=x-u,dy=y-v,dz=z-w
   near=Math.min(near,(dx-g[0])**2+(dy-g[1])**2+(dz-g[2])**2)
   if(u>=a&&v>=b&&w>=c)f+=((g[0]-.5)*dx+(g[1]-.5)*dy+(g[2]-.5)*dz)*
    smooth(1-Math.abs(dx))*smooth(1-Math.abs(dy))*smooth(1-Math.abs(dz))
  }
  bytes[2*i]=T.MathUtils.clamp(128+395*f,0,255)
  bytes[2*i+1]=255*Math.max(0,1-Math.sqrt(near))
 }
 field=new T.Data3DTexture(bytes,n,n,n)
 field.format=T.RGFormat;field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping
 field.magFilter=field.minFilter=T.LinearFilter;field.needsUpdate=true
 return field
}
export function cloudPass(renderer,camera){
 const hdr=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
 const targets=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false}))
 const uniforms={depth:{value:hdr.depthTexture},base:{value:hdr.texture},noiseMap:{value:weather()},time:{value:0},eye:{value:camera.position},
  inverseVP:{value:new T.Matrix4()},cloud:{value:null},history:{value:null},count:{value:24},phase:{value:0},reuse:{value:0},pixel:{value:new T.Vector2()}}
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.PlaneGeometry(2,2)
 function pass(fragmentShader){
  const o=new T.Mesh(quad,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader}))
  o.frustumCulled=false
  return o
 }
 const march=pass(`
 varying vec2 v;
 uniform highp sampler3D noiseMap;
 uniform sampler2D depth,history;
 uniform mat4 inverseVP;
 uniform vec3 eye;
 uniform int count;
 uniform float time,phase,reuse;
 float density(vec3 p){
  vec3 u=p*.012+vec3(.00091*time,0.,0.);
  vec2 a=texture(noiseMap,u).rg;
  float tower=smoothstep(6.,25.,abs(p.x)+max(0.,-p.z-22.)*.58);
  float top=-3.7+tower*9.6+(a.r-.5)*16.+3.*a.g;
  if(p.y>top+1.5||p.y< -14.)return 0.;
  vec2 b=texture(noiseMap,u*3.3).rg;
  float erosion=texture(noiseMap,u*10.6).g;
  float body=smoothstep(-1.2,2.9,top-p.y+3.8*(b.r-.5)+1.85*(erosion-.55));
  return body*smoothstep(-14.,-6.,p.y)*smoothstep(.32,.78,a.r+.27*b.g+.12*erosion);
 }
 void main(){
  vec4 world=inverseVP*vec4(vec3(v,texture2D(depth,v).r)*2.-1.,1.);
  vec3 ray=world.xyz/world.w-eye,d=normalize(ray);
  float end=min(length(ray),76.);
  if(d.y<-.001)end=min(end,(-14.-eye.y)/d.y);
  if(d.y>.001)end=min(end,(19.-eye.y)/d.y);
  float stepLen=end/float(count);
  float jitter=fract(dot(gl_FragCoord.xy,vec2(.75488,.56984))+phase);
  vec3 sun=normalize(vec3(-14.,8.,-26.));
  vec3 sum=vec3(0.);
  float tr=1.;
  for(int k=0;k<40;k++){
   if(k>=count||tr<.014)break;
   float t=(float(k)+jitter)*stepLen;
   vec3 p=eye+d*t;
   float rho=density(p);
   if(rho<.005)continue;
   float shade=exp(-.53*density(p+sun*1.35)-.86*density(p+sun*3.9)-1.24*density(p+sun*8.3));
   float alpha=1.-exp(-rho*stepLen*.38);
   vec3 lighting=vec3(.255,.323,.483)+.32*smoothstep(-5.,7.,p.y)+vec3(2.22,1.64,1.18)*shade*(1.+1.9*pow(max(0.,dot(d,sun)),12.));
   sum+=tr*alpha*mix(lighting,vec3(1.36,1.09,.95),smoothstep(24.,79.,t));
   tr*=1.-alpha;
  }
  gl_FragColor=mix(vec4(sum,tr),texture2D(history,v),reuse);
 }`)
 const combine=pass(`
 varying vec2 v;
 uniform sampler2D cloud,base,depth;
 uniform vec2 pixel;
 void main(){
  float z=texture2D(depth,v).r;
  vec4 vapor=vec4(0.);
  float total=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 uv=v+vec2(float(i),float(j))*pixel;
   float w=1./(1.+abs(z-texture2D(depth,uv).r)*6400.+float(i*i+j*j)*.58);
   vapor+=w*texture2D(cloud,uv);total+=w;
  }
  vapor/=total;
  gl_FragColor=vec4(texture2D(base,v).rgb*vapor.a+vapor.rgb,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`)
 const prev=new T.Matrix4()
 let frame=0,enabled=false
 return {
  resize(level){
   enabled=renderer.extensions.has('EXT_color_buffer_float')
   const {width:w,height:h}=renderer.domElement
   const div=[4,2,1.5][level]
   hdr.setSize(w,h)
   targets.forEach(t=>t.setSize(Math.ceil(w/div),Math.ceil(h/div)))
   uniforms.pixel.value.set(1/targets[0].width,1/targets[0].height)
   uniforms.count.value=[12,24,38][level];frame=0
  },
  draw(scene,dt){
   if(!enabled)return renderer.render(scene,camera)
   renderer.setRenderTarget(hdr);renderer.render(scene,camera)
   const dst=targets[frame%2]
   uniforms.history.value=targets[1-frame%2].texture
   uniforms.inverseVP.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
   uniforms.reuse.value=frame&&prev.equals(uniforms.inverseVP.value)?.76:0
   prev.copy(uniforms.inverseVP.value)
   uniforms.phase.value=(frame++*.618)%1
   uniforms.time.value+=dt
   renderer.setRenderTarget(dst);renderer.render(march,ortho)
   uniforms.cloud.value=dst.texture
   renderer.setRenderTarget(null);renderer.render(combine,ortho)
  },
  dispose(){
   targets.forEach(t=>t.dispose());hdr.dispose();quad.dispose()
   march.material.dispose();combine.material.dispose();uniforms.noiseMap.value.dispose()
  }
 }
}
