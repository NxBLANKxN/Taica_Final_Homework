import * as T from 'three'
export {finish} from './surfaces.js'
export function meadow(scene,rnd,ground){
 const count=2900
 const petals=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),count)
 let x=0,z=0
 for(let i=0;i<count;i++){
  if(i%35===0){x=(rnd()>.5?-1:1)*(2+rnd()*15);z=rnd()*31-12}
  const a=x+rnd()*2-1,b=z+rnd()*2-1,y=ground(1,a,b)
  const size=absent(a,b)?0:.017+rnd()*.032
  petals.setMatrixAt(i,new T.Matrix4().makeScale(size,.45*size,size).setPosition(a,y+.31+rnd()*.18,b))
  petals.setColorAt(i,new T.Color(i%4===0?0xffb833:0xfffbe7))
 }
 function absent(x,z){return Math.abs(x)<3.6&&z< -8.5}
 petals.receiveShadow=true;scene.add(petals)
}
export function drift(scene,rnd,clock,id){
 const points=[]
 for(let i=0;i<(id===0?680:id===2?950:1450);i++){
  const y=id===0?rnd()*5.5+.65:rnd()*(id===2?3.6:10)
  points.push(id===0?(rnd()-.5)*4.2+(6-y)*.67:(rnd()-.5)*(id===2?3.9:37),y,rnd()*31-15.5)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const mat=new T.ShaderMaterial({uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float clock;varying float brightness;
 void main(){vec3 p=position;
 float seed=p.x*12.1+p.y*3.;
 p.x+=sin(seed+clock*.54)*.35;p.y+=sin(clock*.75+seed)*.18;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(21./max(.2,-mv.z),1.,5.);
 brightness=(.33+.29*sin(seed+clock*1.4))*smoothstep(.25,1.5,-mv.z)*(1.-smoothstep(7.,18.,-mv.z));
 }`,fragmentShader:`varying float brightness;
 void main(){gl_FragColor=vec4(1.,.88,.58,brightness*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));}`})
 scene.add(new T.Points(geo,mat))
}
export function school(scene,box){
 const brass=0xc28c54,trim=0x623c29
 for(let z=-12;z<=12;z+=4){
  box(-1.87,.12,z,.09,.24,4,trim)
  for(let j=0;j<6;j++)box(-1.9,.55,z-1.7+j*.62,.04,.82,.023,0x365855)
  if(z){
   box(1.816,.125,z,.072,.25,4,trim)
   for(let j=0;j<6;j++)box(1.846,.62,z-1.7+j*.62,.032,.86,.02,0x3d6359)
   box(1.72,3.08,z,.07,.29,.62,trim)
   box(1.68,3.08,z,.02,.21,.55,brass)
  }
  for(let j=0;j<2;j++){
   box(j*.17-.085,3.66,z+1.45,.045,.036,1.56,0xffe8ba)
   box(-1.57+j*.15,3.48,z,.064,.063,4,0x705945)
  }
 }
 for(const sign of [-1,1]){
  for(let j=0;j<4;j++){
   const x=3.55+j*2.0
   box(x,3.87,2.65*sign,1.46,.1,.37,trim)
   box(x,3.79,2.65*sign,1.34,.06,.285,0xffebbd)
  }
 }
 for(let i=0;i<5;i++)box(5.6+i*.22,1.166,-5.52,.14,.027,.023,0xffedcf)
}
